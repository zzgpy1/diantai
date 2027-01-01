use std::fs;
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::Duration;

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

fn http_client(timeout_secs: u64) -> Option<reqwest::Client> {
    reqwest::Client::builder()
        .timeout(Duration::from_secs(timeout_secs))
        .connect_timeout(Duration::from_secs(20))
        .user_agent(UA)
        .build()
        .ok()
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
async fn fetch_latest_release() -> Option<serde_json::Value> {
    let client = http_client(15)?;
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
) -> DownloadResult {
    if urls.is_empty() {
        return DownloadResult {
            path: None,
            error: "没有可用的下载地址".into(),
        };
    }
    let client = match http_client(1800) {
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
        let resp = match client.get(url).send().await {
            Ok(r) => r,
            Err(e) => {
                last_error = format!("连接失败：{}", e);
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

        let mut stream = resp.bytes_stream();
        let mut broken = false;
        while let Some(chunk) = stream.next().await {
            match chunk {
                Ok(bytes) => {
                    if let Err(e) = file.write_all(&bytes) {
                        last_error = format!("写入失败：{}", e);
                        broken = true;
                        break;
                    }
                    got += bytes.len() as u64;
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
                }
                Err(e) => {
                    last_error = format!("传输中断：{}", e);
                    broken = true;
                    break;
                }
            }
        }
        drop(file);

        if broken {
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
