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
    // 和下载一样：中转走直连、GitHub 官方 API 才走代理，别让中转白白多绕一层代理
    let proxy_url = proxy
        .as_deref()
        .map(str::trim)
        .filter(|p| !p.is_empty());
    let direct = http_client(15, None)?;
    let proxied = proxy_url.and_then(|p| http_client(15, Some(p)));
    for url in api_urls() {
        let is_gh = url.contains("github.com") || url.contains("githubusercontent.com");
        let client = if is_gh {
            proxied.as_ref().unwrap_or(&direct)
        } else {
            &direct
        };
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
    // 两条 client 分开：直连一条、带代理一条。
    // 公共中转（gh-proxy / ghproxy）本身国内就能直连，再套一层代理等于多绕一圈、反而更慢；
    // 只有 GitHub 官方域名在有代理时才该走代理。以前所有通道共用一条 client，
    // 填了代理后连中转也被塞进代理，这就是「填了代理还是慢」的根因。
    let proxy_url = proxy
        .as_deref()
        .map(str::trim)
        .filter(|p| !p.is_empty());
    let direct = match http_client(900, None) {
        Some(c) => c,
        None => {
            return DownloadResult {
                path: None,
                error: "网络客户端初始化失败".into(),
            }
        }
    };
    let proxied = proxy_url.and_then(|p| http_client(900, Some(p)));
    let pick_client = |url: &str| -> reqwest::Client {
        let is_gh = url.contains("github.com") || url.contains("githubusercontent.com");
        if is_gh {
            proxied.clone().unwrap_or_else(|| direct.clone())
        } else {
            direct.clone()
        }
    };

    // 并发探针：每条通道各试拉 512KB 并计时，按实测速度排序，正式下载先走最快的那条。
    // 这样既不用按固定顺序白等直连通道，也不用一条条试错。
    let mut probed: Vec<(usize, f64)> = {
        let mut tasks = Vec::new();
        for (i, url) in urls.iter().enumerate() {
            let client = pick_client(url);
            let target = url.clone();
            tasks.push(async move {
                let started = Instant::now();
                let attempt = tokio::time::timeout(Duration::from_secs(8), async move {
                    let resp = client
                        .get(&target)
                        .header("Range", "bytes=0-524287")
                        .header("Accept-Encoding", "identity")
                        .send()
                        .await
                        .ok()?;
                    if !resp.status().is_success() {
                        return None;
                    }
                    let mut stream = resp.bytes_stream();
                    let mut n: u64 = 0;
                    while let Ok(Some(Ok(chunk))) =
                        tokio::time::timeout(Duration::from_secs(4), stream.next()).await
                    {
                        n += chunk.len() as u64;
                        if n >= 512 * 1024 {
                            break;
                        }
                    }
                    if n == 0 {
                        None
                    } else {
                        Some(n)
                    }
                })
                .await
                .ok()
                .flatten();
                match attempt {
                    Some(n) => (i, n as f64 / started.elapsed().as_secs_f64().max(0.05)),
                    None => (i, 0.0),
                }
            });
        }
        futures_util::future::join_all(tasks).await
    };
    probed.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap_or(std::cmp::Ordering::Equal));
    let order: Vec<usize> = probed.iter().map(|(i, _)| *i).collect();

    let dest: PathBuf = std::env::temp_dir().join(sanitize_name(&file_name));
    let _ = fs::remove_file(&dest);

    let mut last_error = String::from("所有下载通道均失败");

    for idx in order {
        let url = &urls[idx];
        let client = pick_client(url);
        // 探针已经挑过一轮，正式下载这边首包给 8 秒够了，卡住就直接换下一条
        let resp = match tokio::time::timeout(Duration::from_secs(8), client.get(url).send()).await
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
        let mut last_rate_check = Instant::now();
        let mut rate_base = (0u64, Instant::now());
        loop {
            // 单次读取 8 秒没数据＝这条连接已经僵了
            let next = tokio::time::timeout(Duration::from_secs(8), stream.next()).await;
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
            // 3 秒还不到 60KB，说明这条通道被限速了，别在这耗着，换下一条
            if !speed_checked && total > 1024 * 1024 && started.elapsed() >= Duration::from_secs(3)
            {
                speed_checked = true;
                if got < 60 * 1024 {
                    last_error = format!("通道太慢（3 秒只收到 {} KB）", got / 1024);
                    slow = true;
                    break;
                }
            }
            // 起步之后持续低于 30KB/s 也算慢（有的通道前 3 秒快、随后被掐带宽）
            if total > 8 * 1024 * 1024 && last_rate_check.elapsed() >= Duration::from_secs(10) {
                let (base_bytes, base_at) = rate_base;
                let secs = base_at.elapsed().as_secs_f64().max(0.05);
                let rate = (got.saturating_sub(base_bytes)) as f64 / secs;
                if rate < 30.0 * 1024.0 {
                    last_error = format!("通道速度掉到 {:.0} KB/s", rate / 1024.0);
                    slow = true;
                    break;
                }
                rate_base = (got, Instant::now());
                last_rate_check = Instant::now();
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
