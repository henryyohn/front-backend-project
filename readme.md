# Wishlist（愿望清单）- React + Hono（pnpm Workspace）

## 功能目标（MVP）

- **认证**：用户名/密码注册登录；Google / 微信 OAuth 登录（需配置密钥）
- **愿望清单**：列表 / 创建 / 修改 / 详情
- **上传**：支持图片/文件上传（R2），并可通过 URL 读取
- **前端**：PC + H5 响应式（TailwindCSS）
- **部署**：Cloudflare Workers + D1 + R2 + Pages（低成本）

## 目录结构

- `frontend/`：前端工程（Vite）
- `backend/`：后端工程（Hono on Workers）
- `pnpm-workspace.yaml`：pnpm 工作区声明
- `docs/`：开发/部署文档

## 环境要求

- Node.js：建议 **18+**（本项目在 Node 24 下已验证可用）
- pnpm：建议 **10+**

本项目根 `package.json` 已声明 `packageManager: pnpm@10.25.0`，推荐直接用 corepack 运行，避免本机全局 pnpm 版本不一致导致的问题：

```bash
corepack enable
```

## 初始化安装

在根目录执行：

```bash
corepack pnpm install
```

## 开发启动

在根目录执行：

```bash
corepack pnpm run dev
```

启动后：

- **前端**：`http://localhost:5173`
- **后端**：`http://localhost:8787`
- **示例接口**：`GET http://localhost:8787/api/hello`

### 前端如何访问后端

前端已配置 Vite 代理（见 `frontend/vite.config.ts`）：请求 `/api/*` 会自动转发到后端 `http://localhost:8787`。

## 常用命令

- **仅启动前端**：

```bash
corepack pnpm run dev:frontend
```

- **仅启动后端**：

```bash
corepack pnpm run dev:backend
```

- **构建**：

```bash
corepack pnpm run build
```

## 文档

- 开发文档：`docs/DEVELOPMENT.md`
- 部署文档（Cloudflare）：`docs/DEPLOY_CLOUDFLARE.md`

## 配置说明

### 后端端口

后端默认端口是 **8787**，可通过环境变量覆盖：

```bash
PORT=9000 corepack pnpm run dev:backend
```

### CORS

后端对 `/api/*` 开启了 CORS（开发期放开所有 origin），生产环境建议改为白名单。

## 常见问题（FAQ）

### 1）`pnpm install` 报 `Value of "this" must be of type URLSearchParams`

通常是 **Node 24 + 旧版 pnpm（例如 8.x）** 的组合导致。解决方案：

- 推荐：使用 `corepack pnpm install`（本项目已固定 `pnpm@10.25.0`）
- 或者升级你的全局 pnpm 到 10+

### 2）安装时提示 `Ignored build scripts: esbuild...`

pnpm 10 默认会对安装脚本做额外保护。本项目已在根 `package.json` 配置 `pnpm.onlyBuiltDependencies` 并允许 `esbuild` 构建脚本；如果你手动改过配置，可重新执行：

```bash
corepack pnpm install --force
```


