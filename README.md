# 国内电台

跨平台网络电台播放器，一套代码出三个端：网页（含 Docker 自建）、Windows 桌面、安卓 App。
收录 **1123 个国内电台**，每条直播地址都经过逐条拉流实测，点开即播。

## 特性

- **1123 个国内电台**：央广、各省市台、地方台、音乐台、伴音频道，全部是直连直播流（HLS `.m3u8` 与 64k MP3 直播流）
- **台标**：677 个蜻蜓源的台用频道官方封面做台标（逐条校验可访问），其余台用按分类配色的首字色块兜底，图挂了也会自动退回色块，不会出现空白
- **无响应自动收纳**：后台巡检到某台连不上，就从列表里自动收起；它恢复了会自己回到列表，并给一条轻提示。被收起的台不会被删除，展开「已自动隐藏」随时能看，也能一键「重新检测这些台」立刻重试（判死的台每 30 分钟自动复查一次）
- **巡检有熔断**：一轮检测里连续多条全死、或整体隐藏比例超过 15%，判定为本机网络异常，这一轮结果直接作废，宁可不隐藏也不误杀
- **搜索、分类、省份筛选**：支持按台名、标签、省份、城市（含地级市与县级台）检索
- **收藏 / 播放历史 / 睡眠定时器 / 随机听一个**
- **深浅两套主题**，手机与桌面同一套视觉口径
- **三端一致**：网页版、Windows 客户端、安卓 App 共用同一份清单与同一套界面

## 快速开始

```bash
npm install          # 安装依赖
npm run dev          # 本地开发（默认 5173）
npm run build        # 构建网页版，产物在 dist/
npm run preview      # 预览构建结果
```

### Windows 桌面端

```bash
npm run electron:build:win
```

产物在 `release/` 下，安装包形如 `china-radio-setup-x.y.z.exe`。

### 安卓 App

```bash
npm run build:android   # 需要本地有 Android SDK 与 JDK
```

### Docker 部署

> ⚠️ 旧的镜像库 `zzgpy/global-radio` 已删除，请改用新库 **`zzgpy/diantai`**。之前拉过旧镜像的，换成下面的新名字即可。

网页版镜像同时发布了 `linux/amd64` 与 `linux/arm64`，x86 服务器、群晖/威联通/飞牛这类 ARM 或 x86 NAS 都能直接跑。

**方式一：docker run**

```bash
docker pull zzgpy/diantai:latest
docker run -d \
  --name diantai \
  --restart unless-stopped \
  -p 8080:80 \
  zzgpy/diantai:latest
```

启动后浏览器打开 `http://<主机IP>:8080`，界面与 GitHub Pages 网页版一致。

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

然后：

```bash
docker compose up -d        # 启动
docker compose logs -f      # 看日志
docker compose pull && docker compose up -d   # 升级到最新
docker compose down         # 停止并移除容器
```

**方式三：本地自己构建镜像**

```bash
npm run docker:build
docker run -d -p 8080:80 --name diantai china-radio:latest
```

**几点注意**

- 端口只映射容器内的 `80`，把冒号左边的 `8080` 改成你想要的外部端口
- 这是纯静态前端，不写数据库、不存东西，容器删掉重建不影响任何数据（收藏和播放记录存在浏览器本地）
- 拉取慢的话可以给 Docker 配国内镜像加速，或用 `docker pull` 走代理
- 想用 HTTPS / 反代，直接把 Nginx Proxy Manager、Caddy 挂到它的 `8080` 端口上即可，容器本身只提供 HTTP

## 电台清单怎么来的

清单写在 `src/config/localStations.ts`，格式一行一个台：

```
台名,直播地址
台名,直播地址,tags
```

- 第三列 `tags` 可省略，省略时按台名自动推断（音乐 / 新闻 / 交通 / 文艺 / 经济 / 体育 / 故事 / 生活 / 乡村 / 教育 / 民族）
- 只收**实测能出声**的地址：HLS 要能取到 `#EXTM3U` 且末位分片可下载；MP3 直连流要能持续收到音频数据
- 带 `auth_key` / `ttl` / `sign` 这类会过期的地址一律不收，收了第二天就是死链
- 同一个台只保留一条源，不挂备用地址——多源会在客户端抢带宽，反而更卡

## 技术栈

Vue 3 + TypeScript + Pinia + Tailwind CSS，播放层用 hls.js 处理 HLS、原生 `<audio>` 处理 MP3 直连流，
桌面端 Electron，移动端 Capacitor，构建与发版走 GitHub Actions。

## 发版

打 tag（如 `v2.0.20`）后自动触发：构建网页版并发布到 GitHub Pages，打包 Windows 安装包与安卓 APK 上传到 Releases，同时构建 `linux/amd64` + `linux/arm64` 双架构镜像推送到 Docker Hub 的 `zzgpy/diantai`。
