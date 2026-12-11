# UI 提升实施计划 (UI Uplift Plan)

> 目标：以 [Mintlify](https://www.mintlify.design/) 设计语言为参照，分三阶段提升 Jotify Moment 的整体 UI。
>
> - **阶段一**：全站 UI 提升（含后台、设置、认证页、所有组件）
> - **阶段二**：基于新设计体系开发 `feather` / 「羽」主题
> - **阶段三**：将 `feather` 设为默认主题
>
> 规则来源：`docs/design-system.md`
> 架构来源：`docs/theme-architecture.md`
>
> **逐项核对入口**：`/design`（开发环境）或 `design.html`（静态构建产物）。
> 该页面列出全部设计 token 与组件示例，支持 `?theme=<id>&mode=<light|dark>` 参数，
> 用于逐条比对本文档的验收项。

---

## 阶段一：设计体系与全站 UI 提升

### 1.1 Token 基础设施

- [x] **T-01** 新建 `src/styles/tokens.css`
  - Layer 0 原始刻度：`--j-radius-*`、`--j-shadow-*`、`--j-space-*`、`--j-gray-*`
  - Layer 1 主题契约默认值（light / dark 两套基线）
- [x] **T-02** 重写 `src/app/globals.css` 的 `@theme inline`
  - `--radius-*` → `var(--theme-radius-*)`
  - `--shadow-*` → `var(--theme-shadow-*)`
- [x] **T-03** 重写 `:root` / `.dark` 语义层，改为引用 `--theme-*`（单一映射块，模式无关）
- [x] **T-04** 重写 `[data-theme]` 映射块，补齐 `--secondary` / `--accent` / `--ring` / `--popover`
- [x] **T-05** 新增结构组件类：`.app-frame`、`.app-divide-y`、`.app-hover`、`.app-surface`、`.app-surface-subtle`、`.app-hairline`、`.app-divider`
- [x] **T-06** 移除 `globals.css` 中硬编码的 `[data-slot="dialog-content"]` / `button[data-slot="button"]` 阴影覆盖

### 1.2 主题架构升级

- [x] **A-01** `scripts/scan-themes.js`
  - 支持 `description`、`default`、`features.layout`
  - 校验 `id` 格式、`version` semver、`layout` 枚举
  - 生成 `ThemeLayout` / `ThemeMode` 类型、`DEFAULT_THEME_ID`
  - `DEFAULT_THEME_CONFIG` 由 `default: true` 决定，回退 `id === "default"`
- [x] **A-02** `src/lib/theme-resolver.ts` 使用 `DEFAULT_THEME_ID`，新增 `describeThemeLayout()`
- [x] **A-03** `src/themes/default/theme.css` 升级为 v2 完整契约
- [x] **A-04** `src/themes/wechat-classic/theme.css` 升级为 v2 完整契约（直角、无阴影、强分割线）
- [x] **A-05** 主题选择器（settings）展示 `description`、`layout` 标签、结构缩略图与「默认」徽标

### 1.3 UI 基础组件

- [x] **C-01** `button.tsx`：圆角 `rounded-md`，阴影 `shadow-2xs`
- [x] **C-02** `input.tsx` / `textarea.tsx`：`rounded-md`、`shadow-xs`、聚焦环用 accent
- [x] **C-03** `dialog.tsx`：`rounded-xl`、`shadow-lg`、footer `bg-muted/40`
- [x] **C-04** `dropdown-menu.tsx`：`rounded-lg`、`shadow-md`、`border-border`
- [x] **C-05** `select.tsx`：与 input 对齐
- [x] **C-06** `switch.tsx`：选中色改为 `--theme-color-accent`
- [x] **C-07** `tabs.tsx`：`rounded-md` 轨道
- [x] **C-08** `tooltip.tsx`：`rounded-md`、`shadow-md`、`text-[11px]`、浅色气泡
- [x] **C-09** `avatar.tsx`：`rounded-[var(--theme-radius-avatar)]`
- [x] **C-10** `calendar.tsx`：已使用 `--radius-md`（无需改动）
- [x] **C-11** `confirm-dialog.tsx` / `sonner.tsx`：对齐新规范

### 1.4 时间线主界面

- [x] **L-01** `timeline-shell.tsx` 主列改用 `.app-frame`
- [x] **L-02** 动态列表改用 `.app-divide-y`
- [x] **L-03** 吸顶栏：`bg-background/85 backdrop-blur-md` + `border-b border-border-subtle`
- [x] **L-04** 头部（无封面模式）：`border-b border-border-subtle`
- [x] **L-05** 空状态：`rounded-lg` 图标容器
- [x] **L-06** 搜索下拉：`rounded-lg`、`shadow-md`
- [x] **L-07** 编辑器容器：`border-b border-border-subtle`
- [x] **L-08** 页脚：`text-muted-foreground/60`

### 1.5 动态条目

- [x] **P-01** `moment-post.tsx` 行容器：`p-4`、`.app-hover`、去掉 `border-b`
- [x] **P-02** 作者名链接：`var(--theme-color-link)`
- [x] **P-03** 徽标（置顶/待审核）：`rounded-xs`、11px
- [x] **P-04** 编辑态卡片：`rounded-lg`、`shadow-xs`
- [x] **P-05** 操作按钮组：`rounded-md` 图标按钮
- [x] **P-06** 评论区：`bg-muted/40`、`rounded-lg`、`border-border-subtle`
- [x] **P-07** 媒体网格：`rounded-md`

### 1.6 设置页

- [x] **S-01** 侧边导航：`rounded-md`、选中态 `bg-muted` + `text-foreground`
- [x] **S-02** 内容卡片：`rounded-lg`、`border-border`、`shadow-xs`、`p-5`
- [x] **S-03** 表单标签：T5（12px / 500）
- [x] **S-04** 内嵌区块：`rounded-lg`、`bg-muted/40`
- [x] **S-05** 主题选择器：结构缩略图 + `description` + layout 标签 + 默认徽标
- [x] **S-06** API 密钥列表：`rounded-lg`、`bg-muted/30`

### 1.7 后台控制台

- [x] **D-01** 外层容器：`rounded-xl`、`border-border`、`shadow-xs`
- [x] **D-02** Tabs：使用统一 `TabsList` / `TabsTrigger`，移除失效的 `data-[state=active]` 内联样式
- [x] **D-03** 设置分组：`rounded-lg`、`border-border`、`bg-muted/20`
- [x] **D-04** 分组内分隔：`border-t border-border-subtle`
- [x] **D-05** 表格 / 列表：divider 色、hover 背景
- [x] **D-06** 状态徽标：`rounded-xs`、11px

### 1.8 认证 / 其他页面

- [x] **X-01** `auth-page-client.tsx`：`rounded-xl`、`shadow-lg`、输入/按钮 `rounded-md`
- [x] **X-02** `reset-password-client.tsx`：`rounded-xl`、`shadow-lg`
- [x] **X-03** `guest-profile-client.tsx`：`rounded-xl`、`shadow-lg`
- [x] **X-04** `friends-client.tsx`：`.app-divide-y`
- [x] **X-05** `pinned-client.tsx` / `tag-client.tsx` / `user-home-client.tsx`：`.app-frame` 对齐
- [x] **X-06** `mo-client.tsx`：`.app-frame` + `.app-divide-y`
- [x] **X-07** `init/page.tsx`：`rounded-xl`、`shadow-xs`
- [x] **X-08** `portfolio-drawer.tsx` / `moment-detail-*.tsx`：`rounded-xl`、`shadow-lg`
- [x] **X-09** `image-carousel.tsx` / `lightbox.tsx`：`rounded-xl`
- [x] **X-10** `post-editor.tsx` / `product-*.tsx`：`rounded-lg`、`shadow-xs`

### 1.9 全局清理

- [x] **G-01** 清除 `bg-white dark:bg-zinc-900` → `bg-card`
- [x] **G-02** 清除 `text-zinc-*` / `border-zinc-*` / `bg-zinc-*` → 语义 token
- [x] **G-03** 清除 `rounded-2xl` / `rounded-3xl`（仅 `/design` 的圆角刻度示例保留）
- [x] **G-04** 清除 `text-[9px]` / `text-[10px]`
- [x] **G-05** 清除手写 `shadow-[...]` 长阴影
- [x] **G-06** `npm run typecheck` 通过
- [x] **G-07** `npm run lint` 通过
- [x] **G-08** `npm run build` 通过

### 1.10 设计系统预览页（新增）

- [x] **V-01** 新增 `/design` 路由（`src/app/design/design-client.tsx`）
- [x] **V-02** 新增独立静态入口 `design.html` + `src/design-entry.tsx`（无需数据库）
- [x] **V-03** 覆盖：设计基础 / 颜色 / 圆角 / 阴影 / 间距 / 排版 / 按钮 / 表单控件 / 反馈与浮层 / 导航 / 数据展示 / 时间线模式 / 卡片与分组 / 页面骨架 / 富文本
- [x] **V-04** 支持 `?theme=<id>&mode=<light|dark>` 确定性截图参数
- [x] **V-05** 顶部主题切换器 + 明暗切换，实时反映 token 变化

---

## 阶段二：`feather` / 「羽」主题

- [x] **F-01** `src/themes/feather/theme-config.json`
  - `id: "feather"`、`name: "羽"`、`default: true`
  - `features.layout: { frame: "flat", dividers: "subtle", postStyle: "flat" }`
- [x] **F-02** `src/themes/feather/theme.css`
  - 无外框：`--theme-frame-border-width: 0px`、`--theme-frame-radius: 0px`、`--theme-frame-shadow: none`
  - 细分隔线：`--theme-divider-color: #f0f0f0`（比 `--theme-border-color: #e8e8e8` 更浅）
  - 小圆角：`--theme-radius-md: 6px`、`--theme-radius-lg: 8px`
  - 适中阴影：`--theme-shadow-*` 使用 17,17,17 基色
  - 强调色：`#0d9373` / dark `#34d399`
  - 完整 dark 覆盖
- [x] **F-03** 时间线在 feather 下：无边框、无阴影、细线分割
- [x] **F-04** 头部在 feather 下：极简（无封面时紧凑标题 + 头像）
- [x] **F-05** 动态条目在 feather 下：无卡片、无边框、hover 极浅
- [x] **F-06** 移动端 / 桌面端均无破版
- [x] **F-07** light / dark 均无破版

---

## 阶段三：`feather` 设为默认

- [x] **D-01** `feather.default = true`，`default` 主题不再标记默认
- [x] **D-02** `npm run themes:scan` → `DEFAULT_THEME_ID === "feather"`
- [x] **D-03** `theme-resolver.ts` 未知 id 回退到 `feather`
- [x] **D-04** `layout.tsx` 首屏内联脚本回退到 `feather`
- [ ] **D-05** 数据库 `global_theme` 默认值迁移（如需，见下方说明）
- [x] **D-06** 更新 `docs/theme-architecture.md` 第 9 节主题清单
- [ ] **D-07** 更新 `README.md` 主题说明

> **D-05 说明**：`sysSettings.global_theme` 为空时运行时已回退到 `DEFAULT_THEME_ID`（feather），
> 因此无需强制迁移。若线上已显式写入 `"default"`，可在后台「全局默认主题」中改为「羽」。

---

## 验收清单（回溯用）

| 检查项 | 命令 / 方式 | 期望 | 状态 |
| :--- | :--- | :--- | :--- |
| 大圆角残留 | `grep -rn "rounded-2xl\|rounded-3xl" src --include=*.tsx` | 仅 `design-client.tsx` 刻度示例 | ✅ |
| 硬编码白色 | `grep -rn "bg-white" src --include=*.tsx` | 仅 `switch.tsx` 滑块 + 封面图白字 | ✅ |
| 硬编码 zinc | `grep -rn "text-zinc-\|border-zinc-\|bg-zinc-" src --include=*.tsx` | 仅 `settings-client.tsx` 密钥暗色展示框 | ✅ |
| 过小字号 | `grep -rn "text-\[9px\]\|text-\[10px\]" src` | 0 | ✅ |
| 手写长阴影 | `grep -rn "shadow-\[0_" src --include=*.tsx` | 仅 `switch.tsx` 滑块 | ✅ |
| 主题注册 | `npm run themes:scan` | `[default, feather, wechat-classic] (default: feather)` | ✅ |
| 默认主题 | 检查 `theme-registry.gen.ts` | `DEFAULT_THEME_ID = "feather"` | ✅ |
| 类型检查 | `npm run typecheck` | 通过 | ✅ |
| 构建 | `npm run build` | 通过 | ✅ |
| 视觉回归 | `/design?theme=<id>&mode=<mode>` | 3 主题 × 2 模式无破版 | ✅ |

---

## 变更记录

| 日期 | 阶段 | 说明 |
| :--- | :--- | :--- |
| 2026-02 | 规划 | 建立设计体系文档、主题架构文档、本实施计划 |
| 2026-02 | 阶段一 | Token 分层落地、主题架构 v2、UI 基础组件与全站页面提升 |
| 2026-02 | 阶段二 | 新增 `feather` / 「羽」主题（无外框 + 细分隔线 + 小圆角） |
| 2026-02 | 阶段三 | `feather` 设为默认主题 |
| 2026-02 | 工具 | 新增 `/design` 设计系统预览页与 `design.html` 静态入口 |
