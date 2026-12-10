# 安全补丁：Node.js 2026-12-09 安全版本（24.22.3 → 24.24.0）

> 状态：**代码已打补丁并验证 typecheck / build / 启动，未构建镜像、未部署**。

## 1. 公告

- 公告：<https://nodejs.org/en/blog/vulnerability/december-2026-security-releases>
- 发布日期：2026-12-09（`nodejs.org/dist/index.json` 中标记日期为 2026-12-07，`security: true`）
- 修复版本：**22.24.0 / 24.24.0 / 26.15.0**
- 漏洞数量：**17 个**（4 high / 12 medium / 1 low）
- 附带依赖更新：llhttp、openssl、undici、zstd

## 2. 版本选型

本项目原本已经钉在 `24.22.3`（2026-11-11 安全版本），本次只是**同一条 24.x 线上的补丁号推进**：
`24.22.3` → `24.24.0`。不涉及大版本迁移，也不改变 LTS 线（24.x = Active LTS Krypton，EOL 2028-04）。

## 3. 影响判定

服务端是 Hono + `@hono/node-server`，用 `postgres`（postgres.js）+ `drizzle-orm`。
`src/` 内**没有直接 import 任何 `node:*` 内置模块**（全部经由依赖间接使用）。

| CVE | 严重度 | 本项目的情况 |
| :--- | :--- | :--- |
| CVE-2026-143941 HTTP/2 `respondWithFD()` 在途读 use-after-free | high | **不受影响**：只用 `node:http`（`@hono/node-server`），未启用 `http2` 模块 |
| CVE-2026-143942 TLS 重协商换证书后 `authorized` 仍为 true | high | 不适用：容器内不监听 TLS（HTTPS 由前置反代终结），未启用 mTLS |
| CVE-2026-143943 带括号 IPv6 字面量（`[::1]`）跳过 IP SAN 匹配 | high | 不适用：服务端无出网 HTTPS 调用，无 `checkServerIdentity` 路径 |
| CVE-2026-143948 crypto 解析带 `Proc-Type`/`DEK-Info` 的 PEM 公钥时同步读 stdin/TTY | high | **不受影响**：`src/` 内无 `createPublicKey` / `publicEncrypt` / `publicDecrypt` / `createVerify` / `encapsulate` |
| CVE-2026-143884 / 143936 HTTP/2 会话挂起与 `maxSessionMemory` 绕过 | medium | 不适用：未启用 `http2` |
| CVE-2026-144275 `ERR_PROXY_INVALID_CONFIG` 泄露代理凭据 | medium | 不适用：未使用 `NODE_USE_ENV_PROXY` |
| CVE-2026-143937 / 143938 / 143940 / 143947 PSK / SNI / CRL / session cache | medium | 不适用：未启用 mTLS、`addContext()`、`crl`、TLS-PSK、外部 session cache |
| CVE-2026-143946 Permission Model 下 `fs.readFile`/`writeFile` 的 Buffer 路径 TOCTOU | medium | 不适用：容器内不用 `--permission` |
| CVE-2026-144276 / 144277 TLS 会话复用跳过 `checkServerIdentity` / 主机名校验 | medium | 不适用：未自建 `https.Agent`，无出网 HTTPS 调用 |
| CVE-2026-143949 `net.Server` 的 `blockList` 在 Worker 转移时被丢弃 | medium | 不适用：未使用 `blockList` 选项 |
| CVE-2026-144283 `secureConnection` 中 `socket.destroy()` 后仍执行请求处理器 | medium | 不适用：容器内不监听 TLS |
| CVE-2026-123873 `v8.setHeapSnapshotNearHeapLimit()` 写出 `--allow-fs-write` 之外 | low | 不适用：不用 Permission Model，也未调用该 API |

**应用层零命中**，但 24.22.3 落后两个补丁号，按策略升级。

## 4. 改动清单

| 文件 | 改动 |
| :--- | :--- |
| `Dockerfile` | 两处 `node:24.22.3-alpine`（builder / runner）→ `node:24.24.0-alpine`；文件头注释里的「当前：24.22.3（2026-11-11 安全版本，24.x 线修 16 个漏洞，7 个 high）」同步改为本次公告信息 |
| `.github/workflows/deploy.yml` | `node-version: "24.22.3"` → `"24.24.0"`，注释同步（CI 与镜像必须同一补丁号） |
| `package.json` | `engines.node` `>=24.22.3` → `>=24.24.0` |
| `package-lock.json` | `npm install` 同步 |
| `.nvmrc`（新增） | `24.24.0`，本地开发与 CI 对齐 |
| `docs/security_fix_2026-12-09_node.md`（新增） | 本文件 |

### 未改动

- 业务代码零改动：`src/`、`scripts/` 全部未动。
- `@types/node` 已经是 `^24.19.2`，无需调整。
- `Dockerfile` 里 esbuild 的 `--target=node24` 已经是 24.x，无需调整。
- `docker-compose.yml` / `.env.prod` 未动。
- 其余依赖版本未动（`next` / `react` 已在 `20b216c` 升到修复 CVE-2026-126187 的版本）。

## 5. 验证结果

本地在 **Node v24.24.0** 下执行：

| 检查 | 结果 |
| :--- | :--- |
| `npx tsc --noEmit` | ✅ 通过 |
| `npm run build`（`vite build` + `vite build --ssr` + `build-server.mjs`） | ✅ 通过，8.37s + 1.04s |
| `src/db/migrate.ts`（临时库 `jotify_smoke`） | ✅ `Migrations complete!` |
| 服务启动（`node dist/server.mjs`） | ✅ 正常启动 |
| `GET /api/version` | ✅ 200 |
| `GET /` | ✅ 302 → `/init`（空库首次启动的正常行为），跟随跳转后 200 |

> 冒烟用的临时数据库 `jotify_smoke` 已在验证后删除，未触碰本地 `jotify_moment` 库。

官方发布核对：

- `https://nodejs.org/dist/index.json` 中 `v24.24.0`（2026-12-07，`security: true`，LTS Krypton）存在；
- Docker Hub `library/node:24.24.0-alpine` 标签存在（HTTP 200）。

## 6. 部署方需要做的事

1. 重新 build 并重启：

   ```bash
   docker compose build --no-cache
   docker compose up -d
   ```

   > ⚠️ **必须重新 build**。`docker compose up -d` 在镜像没变时会复用旧镜像，补丁不会自己进来。

2. 核对线上版本：

   ```bash
   docker compose exec <app 服务名> node -v      # 期望 v24.24.0
   ```

3. CI 侧：`.github/workflows/deploy.yml` 的 `node-version` 已同步为 `24.24.0`，
   下次 push 触发的流水线会自动用新版本。

4. 冒烟：首页时间线、发帖、图片上传、登录注册、主题切换、Telegram 推送。

## 7. 回滚

把 `Dockerfile` 两处 `FROM` 改回 `node:24.22.3-alpine`、`deploy.yml` 的
`node-version` 改回 `"24.22.3"`、`package.json` 的 `engines.node` 改回 `>=24.22.3`
并重新 build 即可。本次不涉及数据库结构、持久化数据与业务代码，回滚无数据风险。
