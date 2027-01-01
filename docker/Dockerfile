# 全球电台 · 静态前端镜像
#
# 构建方式：先本地/CI 跑好 `npm run build`（产物在 dist/），再把 dist 直接打进 nginx。
# 容器内不再执行 npm install —— 一是省掉构建期的外网依赖，
# 二是没有 RUN 指令，arm64 主机也能交叉构建 amd64，两个架构秒出。
#
# 镜像站不可用时可指向宿主机已缓存的基础镜像：
#   docker build --build-arg BASE=local/nginx-arm64:1.27.4 ...
ARG BASE=nginx:1.27.4-alpine
FROM ${BASE}

COPY dist /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
