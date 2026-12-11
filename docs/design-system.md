# Jotify Design System (JDS)

> 设计语言基线：以 [Mintlify](https://www.mintlify.design/) 的「克制、留白、细线、小圆角」为参照，
> 建立一套可被主题覆盖的分层 Token 体系。
>
> 本文档是 **UI 提升第一阶段** 的规则来源。任何 UI 改动都必须能在此找到依据。
>
> **可视化对照**：`/design`（开发环境）或 `design.html`（静态构建产物）。
> 该页面按本文档章节顺序列出全部 token 与组件示例，支持 `?theme=<id>&mode=<light|dark>`，
> 修改 UI 后请先在此页逐条核对，再提交。

---

## 0. 设计原则 (Principles)

| # | 原则 | 落地方式 |
| :-- | :--- | :--- |
| P1 | **内容优先** | 去掉装饰性外框，用留白与细线划分层级，让内容成为唯一焦点 |
| P2 | **小圆角** | 全局圆角上限 12px；卡片 8px、控件 6px、徽标 4px |
| P3 | **适中阴影** | 静止态几乎无阴影（≤ 2px 模糊），浮层才使用中等阴影 |
| P4 | **细线分割** | 结构边界用 1px hairline；列表项之间用更浅的 divider 色 |
| P5 | **单一强调色** | 品牌绿 `#0d9373` 只用于链接、焦点环、选中态；主按钮用近黑 |
| P6 | **克制动效** | 150–250ms，`cubic-bezier(0.22,1,0.36,1)`，尊重 `prefers-reduced-motion` |
| P7 | **主题可覆盖** | 所有视觉值来自 `--theme-*` 变量，组件内不写死颜色/圆角/阴影 |

---

## 1. Token 分层架构 (Token Layers)

```
┌─────────────────────────────────────────────────────────────┐
│ Layer 0  Primitive      --j-*        原始刻度，永不被主题覆盖  │
├─────────────────────────────────────────────────────────────┤
│ Layer 1  Theme Contract --theme-*    主题契约，主题可整体覆盖  │
├─────────────────────────────────────────────────────────────┤
│ Layer 2  Semantic       --background / --card / --border ... │
│                        （shadcn 兼容层，由 Layer 1 映射而来） │
├─────────────────────────────────────────────────────────────┤
│ Layer 3  Utility        rounded-* / shadow-* / bg-card ...   │
│                        （Tailwind @theme inline 映射）        │
└─────────────────────────────────────────────────────────────┘
```

**规则**：组件只允许使用 Layer 2/3。Layer 1 只在 `src/themes/*/theme.css` 与
`src/styles/tokens.css` 中出现。Layer 0 只在 `tokens.css` 中出现。

---

## 2. 圆角 (Radius)

统一「小圆角」。**禁止** 在组件中出现 `rounded-2xl` / `rounded-3xl` / `rounded-[20px]` 等大圆角。

| Token | 值 | Tailwind | 用途 |
| :--- | :--- | :--- | :--- |
| `--theme-radius-xs` | 3px | `rounded-xs` | 徽标、角标、kbd |
| `--theme-radius-sm` | 4px | `rounded-sm` | 小 chip、tag、头像方图 |
| `--theme-radius-md` | 6px | `rounded-md` | **按钮、输入框、下拉项（默认控件圆角）** |
| `--theme-radius-lg` | 8px | `rounded-lg` | 卡片、面板、内嵌区块 |
| `--theme-radius-xl` | 10px | `rounded-xl` | 弹窗、抽屉、大容器 |
| `--theme-radius-2xl` | 12px | `rounded-2xl` | **上限**，仅用于全屏级浮层 |
| `--theme-radius-card` | 8px | `rounded-[var(--theme-radius-card)]` | 主题卡片 |
| `--theme-radius-avatar` | 9999px | `rounded-[var(--theme-radius-avatar)]` | 头像（主题可改为方形） |

> `rounded-full` 不受限制（用于头像、开关、胶囊）。

---

## 3. 阴影 (Shadow)

「适中阴影」：静止态极轻，浮层中等。**禁止** 手写 `shadow-[0_20px_60px_...]`。

| Token | 值（light） | Tailwind | 用途 |
| :--- | :--- | :--- | :--- |
| `--theme-shadow-2xs` | `0 1px 1px rgba(17,17,17,.03)` | `shadow-2xs` | 按钮静止态 |
| `--theme-shadow-xs` | `0 1px 2px rgba(17,17,17,.04)` | `shadow-xs` | 输入框、卡片静止态 |
| `--theme-shadow-sm` | `0 1px 3px rgba(17,17,17,.06), 0 1px 2px rgba(17,17,17,.03)` | `shadow-sm` | 卡片悬浮、吸顶栏 |
| `--theme-shadow-md` | `0 4px 12px rgba(17,17,17,.07), 0 1px 3px rgba(17,17,17,.04)` | `shadow-md` | 下拉菜单、Popover |
| `--theme-shadow-lg` | `0 12px 32px rgba(17,17,17,.10), 0 4px 10px rgba(17,17,17,.04)` | `shadow-lg` | 弹窗、抽屉 |
| `--theme-shadow-xl` | `0 24px 56px rgba(17,17,17,.14), 0 8px 20px rgba(17,17,17,.05)` | `shadow-xl` | 全屏级浮层 |

Dark mode 阴影加深并提高不透明度（见 `tokens.css`）。

---

## 4. 颜色 (Color)

### 4.1 中性色阶

| 语义 | Light | Dark | 用途 |
| :--- | :--- | :--- | :--- |
| `--theme-bg-app` | `#fafafa` | `#0a0a0a` | 页面底色（列外区域） |
| `--theme-bg-card` | `#ffffff` | `#101010` | 主内容面 |
| `--theme-bg-elevated` | `#ffffff` | `#161616` | 弹窗 / 下拉 / Popover |
| `--theme-bg-subtle` | `#f6f6f6` | `#1a1a1a` | 内嵌块、代码、chip |
| `--theme-bg-hover` | `rgba(17,17,17,.025)` | `rgba(255,255,255,.04)` | 行 hover |
| `--theme-border-color` | `#e8e8e8` | `#262626` | 结构边框（输入框、卡片） |
| `--theme-border-subtle` | `#efefef` | `#1f1f1f` | 次级边框 |
| `--theme-divider-color` | `#f0f0f0` | `#1c1c1c` | **列表分割线（比边框更浅）** |
| `--theme-text-primary` | `#111111` | `#f5f5f5` | 正文 |
| `--theme-text-secondary` | `#6b7280` | `#a1a1a1` | 辅助文字、时间戳 |
| `--theme-text-tertiary` | `#9ca3af` | `#737373` | 占位符、极弱提示 |

### 4.2 强调色

| 语义 | Light | Dark | 用途 |
| :--- | :--- | :--- | :--- |
| `--theme-color-primary` | `#111111` | `#f5f5f5` | 主按钮底色 |
| `--theme-color-primary-foreground` | `#ffffff` | `#101010` | 主按钮文字 |
| `--theme-color-accent` | `#0d9373` | `#34d399` | 焦点环、选中态、品牌强调 |
| `--theme-color-accent-subtle` | `rgba(13,147,115,.08)` | `rgba(52,211,153,.12)` | 强调色浅底 |
| `--theme-color-link` | `#0d9373` | `#34d399` | 正文链接、昵称 |

### 4.3 语义色（固定，不随主题变化）

`--destructive` / `--success` / `--warning` / `--info` 使用固定色阶，
仅通过 `*-subtle` 背景 + `*-foreground` 文字组合使用，禁止直接大面积铺色。

---

## 5. 排版 (Typography)

沿用 `docs/typography_guidelines.md` 的六级梯度，补充以下约束：

| 级别 | 字号 | 行高 | 字重 | 字距 |
| :--- | :--- | :--- | :--- | :--- |
| T1 Display | 20–24px | 1.25 | 700 | `-0.02em` |
| T2 Heading | 16–18px | 1.35 | 600 | `-0.015em` |
| T3 Body | 15px | 1.65 | 400 | `0` |
| T4 Secondary | 13–14px | 1.55 | 400 | `0` |
| T5 Meta | 12px | 1.5 | 400/500 | `0` |
| T6 Micro | 11px | 1.4 | 500 | `0.01em` |

- 正文基准字号由 `--theme-font-size-base` 控制（默认 15px）。
- 行高由 `--theme-line-height` 控制（默认 1.65）。
- 标题统一 `letter-spacing: -0.015em ~ -0.02em`，正文 `0`。
- **硬性下限 11px**，禁止 `text-[9px]` / `text-[10px]`。

---

## 6. 间距 (Spacing)

4px 基准网格。常用刻度：

| Token | 值 | 用途 |
| :--- | :--- | :--- |
| `--j-space-1` | 4px | 图标与文字间隙 |
| `--j-space-2` | 8px | 紧凑内边距 |
| `--j-space-3` | 12px | 控件内边距 |
| `--j-space-4` | 16px | **卡片内边距（默认）** |
| `--j-space-5` | 20px | 区块间距 |
| `--j-space-6` | 24px | 面板内边距 |
| `--j-space-8` | 32px | 页面级留白 |

- 卡片内边距由 `--theme-card-padding` 控制（默认 16px）。
- 内容列宽由 `--theme-content-max-width` 控制（默认 36rem / `max-w-xl`）。

---

## 7. 动效 (Motion)

沿用 `globals.css` 中已有的 `--duration-*` / `--ease-*` token：

| 场景 | 时长 | 缓动 |
| :--- | :--- | :--- |
| hover / 颜色变化 | `--duration-quick` (150ms) | `--ease-out` |
| 展开 / 收起 | `--duration-fast` (250ms) | `--ease-smooth-out` |
| 弹窗 / 抽屉 | `--duration-fast` (250ms) | `--ease-smooth-out` |
| 骨架淡出 | `--duration-slow` (400ms) | `--ease-in-out` |

**禁止** 新增硬编码 `duration-300` / `ease-in-out` 字面量，除非该值已存在于 token 中。

---

## 8. 组件规范 (Component Rules)

### 8.1 按钮

- 圆角 `rounded-md`（6px），高度 `h-8`（默认）/ `h-7`（sm）/ `h-9`（lg）。
- 主按钮：`bg-primary text-primary-foreground`，静止态 `shadow-2xs`。
- 次按钮：`border-border bg-background hover:bg-muted`。
- 幽灵按钮：无边框，`hover:bg-muted`。
- 图标按钮：正方形，`size-8` / `size-7` / `size-6`。
- 焦点：`focus-visible:ring-2 ring-ring/25`。

### 8.2 输入框

- 圆角 `rounded-md`，高度 `h-8`，`border-input`。
- 静止态 `shadow-xs`，聚焦 `ring-2 ring-ring/25` + `border-ring`。
- 占位符 `text-muted-foreground`。

### 8.3 卡片 / 面板

- 圆角 `rounded-lg`（8px），`border border-border`，`bg-card`。
- 静止态 `shadow-xs` 或 `shadow-none`（由主题决定）。
- 内边距 `p-4`（默认）/ `p-5`（设置页）/ `p-6`（控制台）。

### 8.4 列表 / 时间线

- **不使用** 每项独立卡片 + 外框。
- 项之间使用 `1px solid var(--theme-divider-color)`。
- 项 hover 使用 `var(--theme-bg-hover)`。
- 项内边距 `p-4`。

### 8.5 弹窗 / 抽屉

- 圆角 `rounded-xl`（10px），`bg-popover`，`shadow-lg`。
- 遮罩 `bg-black/40` + `backdrop-blur-xs`。
- 标题 T2（18px / 700），描述 T5（12px / muted）。

### 8.6 媒体播放

| 元素 | 规范 |
| :--- | :--- |
| 容器 | `rounded-lg` + `border-border` + `bg-muted/40`，`max-w-[340px]` |
| 播放按钮 | 32px 圆形，`bg-foreground text-background`（与主按钮一致） |
| 波形 | 40 根 2px 圆角竖条，高度由真实音频峰值决定（失败时用确定性伪波形） |
| 已播放 | `var(--theme-color-accent)` |
| 未播放 | `foreground/15` |
| 进度 | 点击跳转 + 按住拖动；聚焦后 ← → 5%，Shift + ← → 10% |
| 时间 | `font-mono text-[11px] tabular-nums text-muted-foreground` |

### 8.7 徽标 / 状态

- 圆角 `rounded-xs`（3px）或 `rounded-full`。
- 字号 11px，字重 500。
- 使用 `bg-{color}-subtle` + `text-{color}-foreground` 组合。

---

## 9. 反模式 (Anti-patterns)

| ❌ 禁止 | ✅ 替代 |
| :--- | :--- |
| `rounded-2xl` / `rounded-3xl` 用于卡片 | `rounded-lg` / `rounded-xl` |
| `bg-white dark:bg-zinc-900` | `bg-card` |
| `border-zinc-200 dark:border-zinc-800` | `border-border` |
| `text-zinc-500` | `text-muted-foreground` |
| `shadow-[0_20px_60px_rgba(...)]` | `shadow-lg` |
| `text-[9px]` / `text-[10px]` | `text-[11px]` |
| 每项独立卡片 + 外框 | 细线分割列表 |
| 组件内写死 `#576B95` | `var(--theme-color-link)` |

---

## 10. 验收方式

### 10.1 静态检查

1. `grep -rn "rounded-2xl\|rounded-3xl" src --include=*.tsx` 应为 0（`/design` 的圆角刻度示例除外）。
2. `grep -rn "bg-white\|bg-zinc-9\|text-zinc-" src --include=*.tsx` 应为 0
   （例外：`switch.tsx` 滑块白点、封面图上的白字、`settings-client.tsx` 密钥暗色展示框）。
3. `grep -rn "text-\[9px\]\|text-\[10px\]" src` 应为 0。
4. `grep -rn "shadow-\[0_" src --include=*.tsx` 应为 0（例外：`switch.tsx` 滑块）。
5. `grep -rn "border-border/[0-9]" src --include=*.tsx` 应为 0（统一用 `border-border` / `border-border-subtle`）。
6. `npm run typecheck` / `npm run lint` / `npm run build` 全部通过。

### 10.2 视觉检查

打开 `/design`（或 `design.html`），按以下矩阵逐项核对：

| 维度 | 取值 |
| :--- | :--- |
| 主题 | `feather` / `default` / `wechat-classic` |
| 模式 | `light` / `dark` |
| 章节 | 设计基础 → 颜色 → 圆角 → 阴影 → 间距 → 排版 → 按钮 → 表单控件 → 反馈与浮层 → 导航 → 数据展示 → 时间线模式 → 卡片与分组 → 页面骨架 → 富文本 |

示例：`/design.html?theme=feather&mode=dark`

### 10.3 页面级检查

切换三主题 × 两模式，确认以下页面无破版：
首页时间线、动态详情、个人主页、好友圈、置顶、标签页、设置页、后台控制台、登录/注册、密码重置、访客资料。
