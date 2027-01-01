use std::fs;
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::{Duration, Instant};

use futures_util::StreamExt;
use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager};

const REPO: &str = "zzgpy1/diantai";
const UA: &str = "diantai-desktop-updater";
/// CREATE_NO_WINDOW：拉起外部程序时不弹任何控制台窗口
#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

fn api_urls() -> Vec<String> {
    vec![
        format!("https://api.github.com/repos/{}/releases/latest", REPO),
        format!(
            "https://gh-proxy.com/https://api.github.com/repos/{}/releases/latest",
            REPO
        ),
        format!(
            "https://ghproxy.net/https://api.github.com/repos/{}/releases/latest",
            REPO
        ),
    ]
}

fn http_client(timeout_secs: u64, proxy: Option<&str>) -> Option<reqwest::Client> {
    let mut builder = reqwest::Client::builder()
        .timeout(Duration::from_secs(timeout_secs))
        .connect_timeout(Duration::from_secs(12))
        .user_agent(UA);
    // 用户在本机/局域网挂了代理时，下载走代理比公共中转快得多
    if let Some(raw) = proxy {
        let p = raw.trim();
        if !p.is_empty() {
            if let Ok(px) = reqwest::Proxy::all(p) {
                builder = builder.proxy(px);
            }
        }
    }
    builder.build().ok()
}

/// 校验是不是 Windows PE（文件头 "MZ"），半截包绝不能拿去执行
fn looks_like_exe(path: &Path) -> bool {
    match fs::File::open(path) {
        Ok(mut f) => {
            let mut head = [0u8; 2];
            f.read_exact(&mut head).is_ok() && head == [0x4d, 0x5a]
        }
        Err(_) => false,
    }
}

fn sanitize_name(name: &str) -> String {
    let cleaned: String = name
        .chars()
        .map(|c| {
            if c.is_ascii_alphanumeric() || c == '.' || c == '-' || c == '_' {
                c
            } else {
                '_'
            }
        })
        .collect();
    if cleaned.trim_matches('_').is_empty() {
        "diantai-setup.exe".to_string()
    } else {
        cleaned
    }
}

#[derive(Serialize)]
pub struct DownloadResult {
    path: Option<String>,
    error: String,
}

#[tauri::command]
async fn get_version(app: AppHandle) -> String {
    app.package_info().version.to_string()
}

#[tauri::command]
async fn fetch_latest_release(proxy: Option<String>) -> Option<serde_json::Value> {
    let client = http_client(15, proxy.as_deref())?;
    for url in api_urls() {
        if let Ok(resp) = client
            .get(&url)
            .header("Accept", "application/vnd.github.v3+json")
            .send()
            .await
        {
            if resp.status().is_success() {
                if let Ok(json) = resp.json::<serde_json::Value>().await {
                    if json.get("tag_name").is_some() {
                        return Some(json);
                    }
                }
            }
        }
    }
    None
}

#[tauri::command]
async fn download_update(
    app: AppHandle,
    urls: Vec<String>,
    file_name: String,
    proxy: Option<String>,
) -> DownloadResult {
    if urls.is_empty() {
        return DownloadResult {
            path: None,
            error: "没有可用的下载地址".into(),
        };
    }
    let client = match http_client(1800, proxy.as_deref()) {
        Some(c) => c,
        None => {
            return DownloadResult {
                path: None,
                error: "网络客户端初始化失败".into(),
            }
        }
    };
    let dest: PathBuf = std::env::temp_dir().join(sanitize_name(&file_name));
    let _ = fs::remove_file(&dest);

    let mut last_error = String::from("所有下载通道均失败");

    for url in urls.iter() {
        // 卡在握手/首字节是 GitHub 直连在国内最常见的表现，12 秒拿不到响应就换下一个通道
        let resp = match tokio::time::timeout(Duration::from_secs(12), client.get(url).send()).await
        {
            Ok(Ok(r)) => r,
            Ok(Err(e)) => {
                last_error = format!("连接失败：{}", e);
                continue;
            }
            Err(_) => {
                last_error = "连接超时".into();
                continue;
            }
        };
        if !resp.status().is_success() {
            last_error = format!("通道返回 HTTP {}", resp.status().as_u16());
            continue;
        }

        let total = resp.content_length().unwrap_or(0);
        let mut got: u64 = 0;
        let mut file = match fs::File::create(&dest) {
            Ok(f) => f,
            Err(e) => {
                last_error = format!("无法写入临时文件：{}", e);
                continue;
            }
        };

        let started = Instant::now();
        let mut stream = resp.bytes_stream();
        let mut broken = false;
        let mut slow = false;
        let mut speed_checked = false;
        loop {
            // 单次读取 10 秒没数据＝这条连接已经僵了
            let next = tokio::time::timeout(Duration::from_secs(10), stream.next()).await;
            let chunk = match next {
                Ok(Some(Ok(bytes))) => bytes,
                Ok(Some(Err(e))) => {
                    last_error = format!("传输中断：{}", e);
                    broken = true;
                    break;
                }
                Ok(None) => break,
                Err(_) => {
                    last_error = "接收数据超时".into();
                    broken = true;
                    break;
                }
            };
            if let Err(e) = file.write_all(&chunk) {
                last_error = format!("写入失败：{}", e);
                broken = true;
                break;
            }
            got += chunk.len() as u64;
            let percent = if total > 0 {
                (got.min(total) * 100 / total) as u32
            } else {
                0
            };
            let _ = app.emit(
                "update-progress",
                serde_json::json!({
                    "percent": percent,
                    "received": got,
                    "total": if total > 0 { total } else { got }
                }),
            );
            // 前 6 秒还不到 40KB，说明这条通道被限速了，别在这耗着，换下一个
            if !speed_checked && started.elapsed() >= Duration::from_secs(6) {
                speed_checked = true;
                if got < 40 * 1024 && total > 1024 * 1024 {
                    last_error = format!("通道太慢（6 秒只收到 {} KB）", got / 1024);
                    slow = true;
                    break;
                }
            }
        }
        drop(file);

        if slow || broken {
            let _ = fs::remove_file(&dest);
            continue;
        }

        // 严格校验：有总长必须一字不差收齐，且必须是有效 PE 文件
        let size = fs::metadata(&dest).map(|m| m.len()).unwrap_or(0);
        let size_ok = if total > 0 {
            size.abs_diff(total) <= 1024
        } else {
            size >= 8 * 1024 * 1024
        };
        if !size_ok || !looks_like_exe(&dest) {
            last_error = format!("安装包不完整（收到 {} 字节 / 应为 {}）", size, total);
            let _ = fs::remove_file(&dest);
            continue;
        }

        let _ = app.emit(
            "update-progress",
            serde_json::json!({
                "percent": 100,
                "received": size,
                "total": if total > 0 { total } else { size }
            }),
        );
        return DownloadResult {
            path: Some(dest.to_string_lossy().to_string()),
            error: String::new(),
        };
    }

    DownloadResult {
        path: None,
        error: last_error,
    }
}

/// 拉起刚下好的安装包并退出自己。
/// 关键：不能自己先启动安装包再晚点退出（NSIS 会检测到应用仍在运行并报错），
/// 也不能用 cmd /c start（detached 会新建控制台，黑框一闪）。
/// 写个临时 VBS，让 wscript.exe 睡 2.5 秒再拉起安装包，全程无窗口。
#[tauri::command]
fn install_downloaded(app: AppHandle, file_path: String) -> bool {
    let target = PathBuf::from(&file_path);
    if !target.exists() || !looks_like_exe(&target) {
        return false;
    }
    let vbs = std::env::temp_dir().join("diantai-run-setup.vbs");
    let escaped = file_path.replace('"', "\"\"");
    let body = format!(
        "Set sh = CreateObject(\"WScript.Shell\")\r\nWScript.Sleep 2500\r\nsh.Run \"\"\"{}\"\"\", 1, False\r\n",
        escaped
    );
    let mut bytes: Vec<u8> = vec![0xff, 0xfe]; // UTF-16LE BOM，中文路径才不乱码
    for unit in body.encode_utf16() {
        bytes.extend_from_slice(&unit.to_le_bytes());
    }
    if fs::write(&vbs, bytes).is_err() {
        return false;
    }

    #[cfg(windows)]
    let spawned = {
        use std::os::windows::process::CommandExt;
        Command::new("wscript.exe")
            .arg(vbs.to_string_lossy().to_string())
            .creation_flags(CREATE_NO_WINDOW)
            .spawn()
            .is_ok()
    };
    #[cfg(not(windows))]
    let spawned = false;

    if !spawned {
        return false;
    }

    let handle = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(Duration::from_millis(600));
        handle.exit(0);
    });
    true
}

#[tauri::command]
fn open_external(url: String) -> bool {
    if url.trim().is_empty() {
        return false;
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        return Command::new("cmd")
            .args(["/c", "start", "", url.as_str()])
            .creation_flags(CREATE_NO_WINDOW)
            .spawn()
            .is_ok();
    }
    #[cfg(not(windows))]
    {
        false
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            get_version,
            fetch_latest_release,
            download_update,
            install_downloaded,
            open_external
        ])
        .run(tauri::generate_context!())
        .expect("启动失败");
}
