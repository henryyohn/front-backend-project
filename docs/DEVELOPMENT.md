# 开发文档（本地开发）

## 技术栈

- 前端：Vite + React + TypeScript + TailwindCSS（PC/H5 响应式）
- 后端：Hono on Cloudflare Workers
- 数据库：Cloudflare D1（本地使用 wrangler 的 local D1）
- 文件：Cloudflare R2（本地使用 wrangler 的 local R2）
- 包管理：pnpm（推荐通过 corepack 使用）

## 环境要求

- Node.js：建议 18+（本项目在 Node 24 可用）
- pnpm：10+（本仓库根 `package.json` 已声明 `packageManager`）

启用 corepack：

```bash
corepack enable
```

## 安装依赖

在仓库根目录：

```bash
corepack pnpm install
```

## 后端（Workers）本地开发

### 1）初始化本地 D1 表结构

```bash
corepack pnpm --filter backend run db:push:local
```

### 2）配置本地变量（可选）

复制 `backend/dev.vars.example` 为 `backend/.dev.vars`，填入你的密钥（OAuth 可先留空）。

### 3）启动后端

```bash
corepack pnpm --filter backend run dev
```

默认监听：`http://localhost:8787`

## 前端本地开发

```bash
corepack pnpm --filter frontend run dev
```

默认监听：`http://localhost:5173`

前端开发期通过 Vite 代理访问后端：`/api/* -> http://localhost:8787`

## 一键启动（推荐）

根目录：

```bash
corepack pnpm run dev
```

## 功能联调（MVP）

### 用户名密码

- 注册：`POST /api/auth/register`
- 登录：`POST /api/auth/login`
- 当前用户：`GET /api/auth/me`（Bearer token）

### OAuth（Google / 微信）

- Google：`GET /api/auth/oauth/google/start` → 回调 `/api/auth/oauth/google/callback`
- 微信：`GET /api/auth/oauth/wechat/start` → 回调 `/api/auth/oauth/wechat/callback`

回调成功后后端会跳转到前端：`/oauth/callback?token=...`

### 愿望清单

- 列表：`GET /api/wishes`
- 创建：`POST /api/wishes`
- 详情：`GET /api/wishes/:id`
- 修改：`PATCH /api/wishes/:id`

### 图片上传

- 上传：`POST /api/upload`（multipart/form-data，字段名 `file`）
- 读取：`GET /api/upload/images/<key>`（无鉴权，便于 `<img>` 直接加载）


