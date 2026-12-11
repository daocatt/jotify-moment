# 更新日志

本项目遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

版本号的**唯一来源**是 `package.json` 的 `version` 字段：

| 位置 | 读取方式 |
| :--- | :--- |
| 主应用 | `src/lib/version.ts` → `import { version } from "../../package.json"` |
| MCP Server | `packages/mcp-server/src/index.ts` → 运行时读取自身 `package.json` |

因此「关于」弹窗、后台控制台、MCP `initialize` 握手返回的版本号都会自动同步，无需手动改常量。

发布时只需：

1. 修改 `package.json`（以及 `packages/mcp-server/package.json`）的 `version`
2. 在下方新增对应条目
3. 提交并打 tag：`git tag v0.0.2 && git push --tags`

---

## [0.0.2] - 2026-02

### 新增

- **语音播放器**（`src/components/ui/audio-player.tsx`）：
  - 音阶波形：优先用 Web Audio 解码真实峰值（按 URL 缓存），失败时回退到确定性伪波形
  - 可拖拽进度：点击跳转、按住拖动连续定位，支持键盘 ← → / Shift + ← →
  - 统一 UI：`rounded-lg` + `border-border` + `bg-muted/40`，已播放部分使用强调色
  - 替换了原先的 pill 样式播放器与编辑器里的静态「语音消息」占位行
- **设计体系（JDS）**：建立四层 Token 架构（原始刻度 → 主题契约 → 语义层 → Tailwind utility），
  统一圆角（上限 12px）、阴影、颜色、排版与间距规范。见 `docs/design-system.md`。
- **主题架构 v2**：`theme-config.json` 新增 `description` / `default` / `features.layout`，
  扫描器自动生成 `DEFAULT_THEME_ID` 与 `ThemeLayout` 类型。见 `docs/theme-architecture.md`。
- **新主题「羽」（`feather`）**：无外框、细分隔线、小圆角、适中阴影，并设为默认主题。
- **设计系统总览页**：`/design` 与静态入口 `design.html`，覆盖全部 token 与组件示例，
  支持 `?theme=<id>&mode=<light|dark>` 参数，用于逐项核对设计细节。
- **结构语义类**：`.app-frame`、`.app-divide-y`、`.app-hover`、`.app-surface` 等，
  由主题变量驱动，组件不再写死边框与分割线。

### 变更

- 右上角菜单收紧为单个图标菜单（⋯）：切换主题、关于、登录、注册、我的、个人设置、控制台、登出
  全部收进下拉菜单；「发布」作为主操作保留为独立按钮。
- 全站 UI 提升：后台控制台、设置页、认证页、时间线、动态条目、弹窗、表单控件全部对齐新规范。
- 关于弹窗文案改为「极简个人日志」。
- 后台控制台标题栏新增版本号徽标。
- 版本号改为单一来源：`src/lib/version.ts` 直接读取 `package.json`，
  `packages/mcp-server` 同样从自身 `package.json` 读取（此前 `src/index.ts` 里硬编码了 `0.2.0`，与 `package.json` 的 `0.1.0` 不一致）。
- `npm run dev` 现在会加载 `.env` 并忽略 `dist/`、`.next/` 变更，避免无谓重启。

### 安全

- `/design` 与 `design.html` 仅限开发环境：
  - 生产构建不产出 `design.html`
  - 生产服务对 `/design` 返回 404
  - 客户端与服务端路由在生产构建中被 tree-shake（`__DESIGN_GALLERY__` define）

### 开发体验

- `npm run dev` 现在会先执行 `build:dev`（`vite build --mode development`），
  使 `/design` 在本地可用；生产 `npm run build` 仍会将其完全剔除。
- 开发模式下服务端不再缓存 HTML 模板与 SSR bundle，重新构建后无需重启即可生效。

---

## [0.0.1] - 初始版本

- 时间线动态、图片/视频、评论、点赞、置顶、标签
- 好友圈、个人主页、自定义域名
- 后台管理、用户与权限、发帖审核
- 主题系统（`default` / `wechat-classic`）
- OAuth2 授权登录、MCP Server
