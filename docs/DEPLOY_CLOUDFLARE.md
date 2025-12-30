# 部署文档（Cloudflare 低成本方案）

本项目推荐 **Cloudflare Workers + D1 + R2 + Pages**：

- **成本**：个人/小流量几乎可 0 成本起步
- **运维**：无需自建服务器
- **架构**：后端（Workers）/ 数据（D1）/ 文件（R2）/ 前端（Pages）独立

## 1. 准备 Cloudflare 资源

### 1）创建 D1 数据库

在 `backend/` 目录执行（需要已登录 Cloudflare）：

```bash
corepack pnpm --filter backend exec wrangler login
corepack pnpm --filter backend exec wrangler d1 create wishlist_db
```

将输出的 `database_id` 填回 `backend/wrangler.toml` 的 `d1_databases.database_id`。

然后推送表结构到远端：

```bash
corepack pnpm --filter backend run db:push:remote
```

### 2）创建 R2 Bucket

```bash
corepack pnpm --filter backend exec wrangler r2 bucket create wishlist-images
```

确保 `backend/wrangler.toml` 中 `bucket_name = "wishlist-images"` 一致。

## 2. 配置后端环境变量

建议在 Cloudflare Dashboard（或 `wrangler secret put`）里设置：

- `JWT_SECRET`：强随机字符串
- `FRONTEND_URL`：你的 Pages 线上地址（例如 `https://xxx.pages.dev`）
- `GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET`（如需 Google 登录）
- `WECHAT_APP_ID / WECHAT_APP_SECRET`（如需微信登录）

示例（交互式输入）：

```bash
cd backend
wrangler secret put JWT_SECRET
wrangler secret put GOOGLE_CLIENT_SECRET
wrangler secret put WECHAT_APP_SECRET
```

## 3. 部署后端（Workers）

```bash
corepack pnpm --filter backend run deploy
```

部署完成后你会得到 Workers 域名，例如：

- `https://wishlist-backend.<your-subdomain>.workers.dev`

## 4. 部署前端（Pages）

### 方案 A：Cloudflare Pages 连接 Git（推荐）

在 Pages 新建项目，选择仓库后配置：

- **Root directory**：`frontend`
- **Build command**：`corepack pnpm install --frozen-lockfile && corepack pnpm --filter frontend run build`
- **Build output directory**：`dist`

并在 Pages 的环境变量中配置（生产环境）：

- `VITE_API_BASE_URL`：填你的 Workers 域名（例如 `https://wishlist-backend.<your-subdomain>.workers.dev`）

### 方案 B：本地构建后上传

```bash
corepack pnpm --filter frontend run build
```

然后将 `frontend/dist` 上传到 Pages（不推荐，自动化较弱）。

## 5. OAuth 回调地址配置

### Google

在 Google Cloud Console 配置 OAuth Client：

- Authorized redirect URI：`https://<你的Workers域名>/api/auth/oauth/google/callback`

### 微信（网站应用）

微信开放平台网站应用配置回调：

- 回调地址：`https://<你的Workers域名>/api/auth/oauth/wechat/callback`

## 6. 常见问题

### 1）前端请求跨域

生产环境建议使用：

- 前端：`VITE_API_BASE_URL` 指向 Workers 域名（同源问题由浏览器处理）
- 后端：`cors` 建议只允许你的 Pages 域名（当前代码开发期放开所有 origin）

### 2）图片无法显示

图片 URL 形如：`/api/upload/images/<key>`（key 内含 `%2F`），后端会从 R2 读取并返回。


