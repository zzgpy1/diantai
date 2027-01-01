<div align="center">

<img src="https://raw.githubusercontent.com/zzgpy1/diantai/main/public/apple-touch-icon.png" width="112" alt="全球电台" />

<h1>全球电台</h1>

<p><strong>一套代码，三端可用 · 国内外 15000+ 个电台，逐条实测，点开即播</strong></p>

<p>网页（含 Docker 自建） · Windows 桌面 · 安卓 App</p>

<p>
  <a href="https://diantai.19860519.de5.net"><img src="https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E8%AF%95%E5%90%AC-diantai.19860519.de5.net-2ea44f?style=flat-square" alt="在线试听"></a>
  <a href="https://github.com/zzgpy1/diantai/releases/latest"><img src="https://img.shields.io/github/v/release/zzgpy1/diantai?style=flat-square&label=release" alt="release"></a>
  <a href="https://hub.docker.com/r/zzgpy/diantai"><img src="https://img.shields.io/docker/pulls/zzgpy/diantai?style=flat-square&label=docker%20pulls" alt="docker pulls"></a>
  <a href="https://github.com/zzgpy1/diantai/commits/main"><img src="https://img.shields.io/github/last-commit/zzgpy1/diantai?style=flat-square" alt="last commit"></a>
  <img src="https://img.shields.io/badge/platform-Web%20%7C%20Windows%20%7C%20Android-4f8cff?style=flat-square" alt="platform">
</p>

<sub>
<a href="#功能特性">功能特性</a> ·
<a href="#快速开始">快速开始</a> ·
<a href="#docker-部署">Docker 部署</a> ·
<a href="#电台清单怎么来的">清单规则</a> ·
<a href="#技术栈">技术栈</a> ·
<a href="#发版">发版</a>
</sub>

</div>

---

## 快速入口

| 在线试听 | Windows 桌面端 | 安卓 App | Docker 镜像 |
| :---: | :---: | :---: | :---: |
| [diantai.19860519.de5.net](https://diantai.19860519.de5.net) | [下载安装包](https://github.com/zzgpy1/diantai/releases/latest) | [下载 APK](https://github.com/zzgpy1/diantai/releases/latest) | [zzgpy/diantai](https://hub.docker.com/r/zzgpy/diantai) |

网页版、Windows 客户端、安卓 App 共用同一份电台清单与同一套界面，换端不用重新熟悉。

## 功能特性

| 特性 | 说明 |
| --- | --- |
| **15000+ 个电台，202 个国家和地区** | 国内（央广、各省市台、地方台、音乐台）加境外主流电台，全部是直连直播流（HLS `.m3u8`、MP3/AAC 直播流），逐条首包实测，通不过的不进清单 |
| **「全球」按国家铺开** | 点顶部的「全球」直接按国家分组展示，不用先挑一个国家才看得到台；每组先给几个代表台，往下滑自动续，想全看就点「查看全部」进该国全量列表 |
| **首屏只出精选** | 首页只内置几百个精选台，其余按国家切成小分片，点进某个国家才去拉那一份——启动快，也不会一次塞满网络 |
| **无响应自动收纳** | 巡检发现某台连不上就自动收起，恢复后自己回到列表并给一条轻提示。国内外一视同仁；收起的台不会被删除，「已自动隐藏」里随时能看，也能一键重新检测；判死的台每 30 分钟自动复查一次 |
| **巡检有熔断** | 一轮检测里连续多条全死、或整体隐藏比例超过 15%，判定为本机网络异常，这一轮结果直接作废——宁可不隐藏，也不误杀 |
| **播放抗卡顿** | HLS 缓冲加大到 30~90 秒区间，起播先等一次足够缓冲再出声；断流会自己重连，不会一直转圈 |
| **应用内更新** | 桌面端和安卓端都能在 App 里检查、下载、安装新版本。下载走镜像通道，不用挂代理，也不用自己去 Release 页翻资产 |
| **搜索与筛选** | 按台名、标签、国家、省份、城市检索；国内外各自按 http / https 分流，不会互相干扰 |
| **收听体验** | 收藏、播放历史、睡眠定时器、随机听一个 |
| **深浅两套主题** | 手机与桌面同一套视觉口径 |

## 快速开始

```bash
npm install          # 安装依赖
npm run dev          # 本地开发（默认 5173）
npm run build        # 构建网页版，产物在 dist/
npm run preview      # 预览构建结果
```

## 三端构建

| 端 | 命令 | 产物 |
| --- | --- | --- |
| 网页版 | `npm run build` | `dist/` |
| Windows 桌面端 | `npm run electron:build:win` | `dist-electron/` 下的 `Setup.x.y.z.exe` |
| 安卓 App | `npm run build:android` | APK（需本地有 Android SDK 与 JDK） |

## Docker 部署

> [!WARNING]
> 旧的镜像库 `zzgpy/global-radio` 已删除，请改用新库 **`zzgpy/diantai`**。之前拉过旧镜像的，换成下面的新名字即可。

网页版镜像同时发布了 `linux/amd64` 与 `linux/arm64`，x86 服务器、群晖 / 威联通 / 飞牛这类 ARM 或 x86 NAS 都能直接跑。

**方式一：docker run**

```bash
docker pull zzgpy/diantai:latest
docker run -d \
  --name diantai \
  --restart unless-stopped \
  -p 8080:80 \
  zzgpy/diantai:latest
```

启动后浏览器打开 `http://<主机IP>:8080`，界面与在线版一致。

**方式二：docker compose（推荐）**

在任意目录新建 `docker-compose.yml`：

```yaml
services:
  diantai:
    image: zzgpy/diantai:latest
    container_name: diantai
    restart: unless-stopped
    ports:
      - "8080:80"          # 左边改成你想用的端口，比如 80:80
    environment:
      - TZ=Asia/Shanghai
```

```bash
docker compose up -d                          # 启动
docker compose logs -f                        # 看日志
docker compose pull && docker compose up -d   # 升级到最新
docker compose down                           # 停止并移除容器
```

**方式三：本地自己构建镜像**

```bash
npm run docker:build
docker run -d -p 8080:80 --name diantai diantai:latest
```

**几点注意**

- 端口只映射容器内的 `80`，把冒号左边的 `8080` 改成你想要的外部端口
- 这是纯静态前端，不写数据库、不存东西；容器删掉重建不影响任何数据（收藏和播放记录存在浏览器本地）
- 境外台是直连源地址播放，不走服务器中转，所以能不能听主要看你的网络出口；听不了不代表台坏了，换条网络再试
- 想上 HTTPS / 反代，直接把 Nginx Proxy Manager、Caddy 挂到它的 `8080` 端口即可，容器本身只提供 HTTP

## 电台清单怎么来的

国内清单写在 `src/config/localStations.ts`，一行一个台：

```
台名,直播地址
台名,直播地址,tags
```

境外清单走另一条流水线：拉全量源 → 逐条跑首包探测 → 只收能通的 → 按国家 + 音乐标签分层，最后导出成 `public/data/g/<国家码>.json` 小分片，首页只带一份精选（`src/config/globalStations.ts`）。

- 第三列 `tags` 可省略，省略时按台名自动推断（音乐 / 新闻 / 交通 / 文艺 / 经济 / 体育 / 故事 / 生活 / 乡村 / 教育 / 民族）
- 只收**实测能出声**的地址：HLS 要能取到 `#EXTM3U` 且末位分片可下载；MP3 / AAC 直连流要能持续收到音频数据
- 带 `auth_key` / `ttl` / `sign` 这类会过期的地址一律不收，收了第二天就是死链
- http 与 https 源分开判定、各自匹配，不会因为一条 http 源就把整批 https 源判死
- 同一个台只保留一条源，不挂备用地址——多源会在客户端抢带宽，反而更卡

## 技术栈

| 层 | 技术 |
| --- | --- |
| 视图 | Vue 3 · TypeScript · Pinia · Tailwind CSS |
| 播放 | hls.js（HLS）· 原生 `<audio>`（MP3 / AAC 直连流） |
| 桌面端 | Electron（主进程内下载更新包） |
| 移动端 | Capacitor + Filesystem / FileOpener（应用内下载安装 APK） |
| 构建发版 | Vite · GitHub Actions |

## 应用内更新是怎么走的

- 版本信息从 GitHub Release 读，直连不通时自动换镜像
- 安装包下载同样先走镜像通道（`gh-proxy.com` 等），逐个试，通一个就下，全程不用挂代理
- 桌面端把 exe 下到临时目录后直接拉起安装程序；安卓端下到应用私有目录后交给系统安装器
- 找不到可用通道时才退回到「用浏览器打开下载页」

## 发版

打 tag（如 `v2.1.2`）后自动触发一轮发布：

1. 构建网页版并发布到 GitHub Pages
2. 打包 Windows 安装包与安卓 APK，上传到 Releases
3. 构建 `linux/amd64` + `linux/arm64` 双架构镜像，推送到 Docker Hub 的 `zzgpy/diantai`

## 说明

本项目只聚合公开的电台直播地址，节目版权归各电台所有，仅供个人收听与学习使用。地址失效属于常态，境外台受网络出口影响较大，遇到听不了的台欢迎提 Issue 反馈。
