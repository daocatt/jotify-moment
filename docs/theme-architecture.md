# 主题底层架构 (Theme Architecture v2)

> 本文档定义 Jotify Moment 主题系统的目录结构、Token 契约、配置 Schema、
> 构建流程与运行时解析规则。**新增主题必须严格遵循本文档。**

---

## 1. 目录结构

```
src/
├── styles/
│   └── tokens.css              # Layer 0 原始刻度 + Layer 1 主题契约默认值
├── themes/
│   ├── default/
│   │   ├── theme-config.json   # 主题元数据 + 能力声明
│   │   └── theme.css           # 主题 Token 覆盖
│   ├── wechat-classic/
│   │   ├── theme-config.json
│   │   └── theme.css
│   └── feather/                # 「羽」— 默认主题
│       ├── theme-config.json
│       └── theme.css
├── lib/
│   ├── theme-registry.gen.ts   # 自动生成：主题注册表
│   ├── theme-css.gen.ts        # 自动生成：CSS 导入清单
│   └── theme-resolver.ts       # 运行时解析 + 默认值合并
└── app/
    └── globals.css             # Layer 2/3 映射 + 组件类
scripts/
└── scan-themes.js              # 主题扫描器（predev / prebuild 自动执行）
```

---

## 2. 主题配置 Schema (`theme-config.json`)

```jsonc
{
  "id": "feather",                  // 必填，唯一，kebab-case，与目录名一致
  "name": "羽",                     // 必填，展示名
  "author": "jotify",               // 必填
  "version": "1.0.0",               // 必填，semver
  "description": "极简羽化主题",     // 可选，主题选择器副标题
  "default": true,                  // 可选，标记为默认主题（全局唯一）
  "features": {
    "supportedModes": ["light", "dark", "system"],  // 必填，支持的模式
    "showCoverImage": true,         // 必填，是否展示封面大图
    "showBio": true,                // 必填，是否展示简介
    "layout": {                     // 可选，结构能力声明（供 UI 展示/校验）
      "frame": "flat",              // "card" | "flat"   外框形态
      "dividers": "subtle",         // "subtle" | "strong" | "none"  分割线强度
      "postStyle": "flat"           // "card" | "flat"   动态条目形态
    }
  }
}
```

### 2.1 字段约束

| 字段 | 约束 |
| :--- | :--- |
| `id` | `^[a-z][a-z0-9-]*$`，必须与目录名一致 |
| `version` | `^\d+\.\d+\.\d+$` |
| `default` | 全仓库最多一个为 `true`；若无，则回退到 `id === "default"` |
| `features.supportedModes` | 非空数组，元素 ∈ `light` / `dark` / `system` |
| `features.layout.frame` | `card` / `flat` |
| `features.layout.dividers` | `subtle` / `strong` / `none` |
| `features.layout.postStyle` | `card` / `flat` |

扫描器对不合法配置会 **跳过并告警**，不会中断构建。

---

## 3. Token 契约 (`--theme-*`)

主题 CSS 必须定义 `[data-theme="<id>"]` 选择器下的以下变量。
**未定义的变量会回退到 `src/styles/tokens.css` 中的基线默认值**，因此主题可以只覆盖差异部分。

### 3.1 完整契约

```css
[data-theme="<id>"] {
  /* ── 排版 ─────────────────────────────── */
  --theme-font-sans: <font-stack>;
  --theme-line-height: 1.65;
  --theme-font-size-base: 15px;

  /* ── 表面 ─────────────────────────────── */
  --theme-bg-app: #fafafa;
  --theme-bg-card: #ffffff;
  --theme-bg-elevated: #ffffff;
  --theme-bg-subtle: #f6f6f6;
  --theme-bg-hover: rgba(17, 17, 17, 0.025);

  /* ── 边框与分割线 ─────────────────────── */
  --theme-border-color: #e8e8e8;
  --theme-border-subtle: #efefef;
  --theme-divider-color: #f0f0f0;
  --theme-divider-width: 1px;

  /* ── 文字 ─────────────────────────────── */
  --theme-text-primary: #111111;
  --theme-text-secondary: #6b7280;
  --theme-text-tertiary: #9ca3af;

  /* ── 强调色 ───────────────────────────── */
  --theme-color-primary: #111111;
  --theme-color-primary-foreground: #ffffff;
  --theme-color-accent: #0d9373;
  --theme-color-accent-subtle: rgba(13, 147, 115, 0.08);
  --theme-color-link: #0d9373;

  /* ── 圆角 ─────────────────────────────── */
  --theme-radius-xs: 3px;
  --theme-radius-sm: 4px;
  --theme-radius-md: 6px;
  --theme-radius-lg: 8px;
  --theme-radius-xl: 10px;
  --theme-radius-2xl: 12px;
  --theme-radius-card: 8px;
  --theme-radius-avatar: 9999px;

  /* ── 阴影 ─────────────────────────────── */
  --theme-shadow-2xs: 0 1px 1px rgba(17, 17, 17, 0.03);
  --theme-shadow-xs: 0 1px 2px rgba(17, 17, 17, 0.04);
  --theme-shadow-sm: 0 1px 3px rgba(17, 17, 17, 0.06), 0 1px 2px rgba(17, 17, 17, 0.03);
  --theme-shadow-md: 0 4px 12px rgba(17, 17, 17, 0.07), 0 1px 3px rgba(17, 17, 17, 0.04);
  --theme-shadow-lg: 0 12px 32px rgba(17, 17, 17, 0.10), 0 4px 10px rgba(17, 17, 17, 0.04);
  --theme-shadow-xl: 0 24px 56px rgba(17, 17, 17, 0.14), 0 8px 20px rgba(17, 17, 17, 0.05);
  --theme-card-shadow: var(--theme-shadow-xs);

  /* ── 布局 ─────────────────────────────── */
  --theme-card-padding: 16px;
  --theme-content-max-width: 36rem;
  --theme-frame-border-width: 1px;   /* 0 = 无外框（feather） */
  --theme-frame-radius: var(--theme-radius-xl);
  --theme-frame-shadow: var(--theme-shadow-sm);
}
```

### 3.2 暗色覆盖

```css
[data-theme="<id>"].dark { /* 覆盖需要变化的变量 */ }
```

- `.dark` 类由 `ThemeProvider` 挂在 `<html>` 上，`data-theme` 也挂在 `<html>` 上，
  因此 `[data-theme="x"].dark` 选择器可直接命中。
- 若主题只支持 `light`，`supportedModes` 声明后运行时会被强制切到 light。

### 3.3 契约稳定性

- **新增** 变量：向后兼容，需同步更新 `tokens.css` 默认值 + 本文档。
- **重命名/删除** 变量：属于 breaking change，必须同步更新所有主题与 `globals.css` 映射。

---

## 4. 映射层 (`globals.css`)

```
--theme-*  ──►  --background / --card / --border / --primary / --ring ...  (Layer 2)
           ──►  --radius-* / --shadow-*  (Tailwind @theme inline, Layer 3)
```

关键映射：

| Layer 2 | 来源 |
| :--- | :--- |
| `--background` | `--theme-bg-app` |
| `--foreground` | `--theme-text-primary` |
| `--card` | `--theme-bg-card` |
| `--popover` | `--theme-bg-elevated` |
| `--muted` | `--theme-bg-subtle` |
| `--muted-foreground` | `--theme-text-secondary` |
| `--border` / `--input` | `--theme-border-color` |
| `--primary` | `--theme-color-primary` |
| `--primary-foreground` | `--theme-color-primary-foreground` |
| `--ring` | `--theme-color-accent` |
| `--radius-*` | `--theme-radius-*` |
| `--shadow-*` | `--theme-shadow-*` |

### 4.1 结构组件类

为让主题能控制「外框 / 分割线」这类结构，`globals.css` 提供以下语义类：

| 类名 | 作用 |
| :--- | :--- |
| `.app-frame` | 主内容列外框：`border-width: var(--theme-frame-border-width)`、`border-radius: var(--theme-frame-radius)`、`box-shadow: var(--theme-frame-shadow)` |
| `.app-divide-y` | 子项之间插入 `var(--theme-divider-width) solid var(--theme-divider-color)` |
| `.app-hover` | 行 hover 背景 `var(--theme-bg-hover)` |
| `.app-surface` | `background: var(--theme-bg-card)` |
| `.app-surface-subtle` | `background: var(--theme-bg-subtle)` |

**规则**：时间线主列必须使用 `.app-frame`，动态列表必须使用 `.app-divide-y`，
不得在组件里写死 `border-x border-border` / `divide-border/60`。

---

## 5. 构建流程

```
npm run dev / build
  └─ predev / prebuild: node scripts/scan-themes.js
       ├─ 扫描 src/themes/*/theme-config.json
       ├─ 校验 schema（id / version / features / layout）
       ├─ 生成 src/lib/theme-registry.gen.ts
       │    ├─ ThemeConfig / ThemeFeatures / ThemeLayout 类型
       │    ├─ BUILTIN_THEMES
       │    ├─ DEFAULT_THEME_ID / DEFAULT_THEME_CONFIG
       │    ├─ THEME_LIST / VALID_THEME_IDS
       │    └─ THEME_CSS_IMPORTS
       └─ 生成 src/lib/theme-css.gen.ts（CSS 副作用导入）
```

`src/app/layout.tsx` 通过 `import "@/lib/theme-css.gen"` 引入全部主题 CSS。

---

## 6. 运行时解析

```ts
// src/lib/theme-resolver.ts
resolveThemeConfig(themeId) // 未知 id → DEFAULT_THEME_ID
```

优先级（`timeline-shell.tsx`）：

```
profileUser.theme  >  sysSettings.global_theme  >  localStorage["active-theme"]  >  DEFAULT_THEME_ID
```

- 解析结果写入 `<html data-theme="...">` 与 `localStorage["active-theme"]`。
- `layout.tsx` 内联脚本在首屏前读取 `localStorage` 设置 `data-theme`，避免闪烁。
- `supportedModes` 不含当前模式时，强制切到第一个支持的模式，并记录原偏好
  （`theme-pref-before-forced`），切回支持模式时恢复。

---

## 7. 主题作用域 (Theme Scoping)

后台（`/admin`）、设置（`/settings`）、认证页（`/login` 等）属于 **应用外壳**，
不应被用户主题影响。约定：

- 这些页面不读取 `profileUser.theme`，始终使用 `DEFAULT_THEME_ID`。
- 若未来需要隔离，可在容器上加 `data-theme-scope="app"`，由 `globals.css`
  重置为基线 token。

---

## 8. 新增主题 Checklist

- [ ] 创建 `src/themes/<id>/theme-config.json`（含 `id` / `name` / `author` / `version` / `features`）
- [ ] 创建 `src/themes/<id>/theme.css`，定义 `[data-theme="<id>"]` 与 `.dark` 覆盖
- [ ] 运行 `npm run themes:scan`，确认 `theme-registry.gen.ts` 已包含新主题
- [ ] 在 `/settings` 与 `/admin` 的主题选择器中确认可见
- [ ] 切换 light / dark 验证无破版
- [ ] 验证 `.app-frame` / `.app-divide-y` 表现符合 `features.layout` 声明
- [ ] 更新本文档第 9 节「主题清单」

---

## 9. 主题清单

| id | 名称 | 默认 | 模式 | 外框 | 分割线 | 说明 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `feather` | 羽 | ✅ | light / dark / system | flat（无边框） | subtle | 极简羽化，细线分割，小圆角 |
| `default` | 默认主题 | | light / dark / system | card | subtle | 经典卡片式时间线 |
| `wechat-classic` | 微信经典 | | light | card | strong | 微信朋友圈复刻，直角、无阴影 |
