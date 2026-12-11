"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  Bell,
  Check,
  ChevronDown,
  CircleUserRound,
  Heart,
  Info,
  Loader2,
  MessageCircle,
  Moon,
  MoreHorizontal,
  Pen,
  Pin,
  Search,
  Settings,
  Share2,
  Sun,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";

import { useTheme } from "@/components/theme-provider";
import {
  THEME_LIST,
  DEFAULT_THEME_ID,
  describeThemeLayout,
} from "@/lib/theme-resolver";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { zhCN } from "react-day-picker/locale";
import { MomentSkeleton } from "@/components/moment-skeleton";
import { AudioPlayer } from "@/components/ui/audio-player";
import { SuccessCheck } from "@/components/ui/success-check";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";

/* ══════════════════════════════════════════════════════════════════════════
 * Helpers
 * ══════════════════════════════════════════════════════════════════════════ */

const SECTIONS = [
  { id: "foundations", label: "设计基础" },
  { id: "color", label: "颜色" },
  { id: "radius", label: "圆角" },
  { id: "shadow", label: "阴影" },
  { id: "spacing", label: "间距" },
  { id: "typography", label: "排版" },
  { id: "buttons", label: "按钮" },
  { id: "inputs", label: "表单控件" },
  { id: "feedback", label: "反馈与浮层" },
  { id: "navigation", label: "导航" },
  { id: "data", label: "数据展示" },
  { id: "timeline", label: "时间线模式" },
  { id: "media", label: "媒体播放" },
  { id: "cards", label: "卡片与分组" },
  { id: "shells", label: "页面骨架" },
  { id: "content", label: "富文本" },
] as const;

/** Read a CSS custom property from <html>, re-reading on theme/mode change. */
function useCssVar(name: string): string {
  const [value, setValue] = React.useState("");
  React.useEffect(() => {
    const read = () =>
      setValue(
        getComputedStyle(document.documentElement).getPropertyValue(name).trim()
      );
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    return () => observer.disconnect();
  }, [name]);
  return value;
}

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <header className="mb-4 border-b border-border-subtle pb-3">
        <h2 className="text-lg font-semibold tracking-[-0.015em] text-foreground">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </header>
      <div className="space-y-6">{children}</div>
    </section>
  );
}

function Demo({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
          {label}
        </span>
        {hint && (
          <span className="text-[11px] text-muted-foreground/70">{hint}</span>
        )}
      </div>
      <div
        className={cn(
          "rounded-lg border border-border-subtle bg-card p-4",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}

function Swatch({
  token,
  label,
  kind = "bg",
}: {
  token: string;
  label: string;
  kind?: "bg" | "text" | "border";
}) {
  const value = useCssVar(token);
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border-subtle bg-card p-2.5">
      <div
        className={cn(
          "size-9 shrink-0 rounded-md border border-border-subtle",
          kind === "text" && "flex items-center justify-center text-sm font-semibold"
        )}
        style={
          kind === "bg"
            ? { background: `var(${token})` }
            : kind === "text"
              ? { color: `var(${token})`, background: "var(--theme-bg-subtle)" }
              : { borderColor: `var(${token})`, borderWidth: 2, background: "transparent" }
        }
      >
        {kind === "text" ? "Aa" : null}
      </div>
      <div className="min-w-0">
        <div className="truncate text-xs font-medium text-foreground">{label}</div>
        <div className="truncate font-mono text-[11px] text-muted-foreground">
          {token}
        </div>
        <div className="truncate font-mono text-[11px] text-muted-foreground/70">
          {value || "—"}
        </div>
      </div>
    </div>
  );
}

function TokenRow({
  token,
  sample,
}: {
  token: string;
  sample: React.ReactNode;
}) {
  const value = useCssVar(token);
  return (
    <div className="flex items-center gap-4 border-b border-border-subtle py-2.5 last:border-b-0">
      <div className="w-40 shrink-0 font-mono text-[11px] text-muted-foreground">
        {token}
      </div>
      <div className="w-24 shrink-0 font-mono text-[11px] text-muted-foreground/70">
        {value || "—"}
      </div>
      <div className="flex-1">{sample}</div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
 * Page
 * ══════════════════════════════════════════════════════════════════════════ */

export function DesignClient() {
  const { theme, setTheme } = useTheme();
  const [activeTheme, setActiveTheme] = React.useState<string>(() => {
    if (typeof window === "undefined") return DEFAULT_THEME_ID;
    const param = new URLSearchParams(window.location.search).get("theme");
    if (param && THEME_LIST.some((t) => t.id === param)) return param;
    return localStorage.getItem("active-theme") || DEFAULT_THEME_ID;
  });
  // Hydration-safe "is client" flag without setState-in-effect.
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [switchOn, setSwitchOn] = React.useState(true);
  const [selectValue, setSelectValue] = React.useState("feather");
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [tab, setTab] = React.useState("overview");
  const [checkVisible, setCheckVisible] = React.useState(true);
  const { confirm, dialog } = useConfirmDialog();

  // Deterministic overrides for visual regression: /design?theme=feather&mode=dark
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const themeParam = params.get("theme");
    const modeParam = params.get("mode");
    if (themeParam && THEME_LIST.some((t) => t.id === themeParam)) {
      document.documentElement.setAttribute("data-theme", themeParam);
      localStorage.setItem("active-theme", themeParam);
    }
    if (modeParam === "dark" || modeParam === "light") {
      setTheme(modeParam);
    }
  }, [setTheme]);

  const applyTheme = (id: string) => {
    setActiveTheme(id);
    document.documentElement.setAttribute("data-theme", id);
    localStorage.setItem("active-theme", id);
  };

  const isDark = mounted
    ? theme === "dark" ||
      (theme === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    : false;

  const activeConfig = THEME_LIST.find((t) => t.id === activeTheme);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-6xl items-center gap-3 px-4">
          {/* Plain <a>: this page is also mounted by the standalone Vite entry (design.html),
              which has no Next.js router context. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="返回首页"
          >
            <ArrowLeft size={15} />
          </a>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold tracking-[-0.01em]">
              设计系统 · 组件总览
            </h1>
          </div>
          <span className="hidden rounded-xs border border-border-subtle bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground sm:inline">
            /design
          </span>

          <div className="ml-auto flex items-center gap-2">
            {/* Theme switcher */}
            <div className="flex items-center gap-0.5 rounded-md border border-border-subtle bg-muted/60 p-0.5">
              {THEME_LIST.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => applyTheme(t.id)}
                  className={cn(
                    "rounded-sm px-2 py-1 text-[11px] font-medium transition-colors",
                    activeTheme === t.id
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  title={t.description}
                >
                  {t.name}
                </button>
              ))}
            </div>

            {/* Light / dark */}
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label="切换明暗"
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-8 px-4 py-6">
        {/* ── Sidebar ───────────────────────────────────────────────────── */}
        <aside className="hidden w-44 shrink-0 lg:block">
          <nav className="sticky top-20 space-y-0.5">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="block rounded-md px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {s.label}
              </a>
            ))}
            <div className="mt-4 rounded-lg border border-border-subtle bg-card p-3">
              <div className="text-[11px] font-medium text-foreground">
                当前主题
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {activeConfig?.name ?? activeTheme}
              </div>
              {activeConfig && (
                <div className="mt-0.5 text-[11px] text-muted-foreground/80">
                  {describeThemeLayout(activeConfig)}
                </div>
              )}
              <div className="mt-2 flex flex-wrap gap-1">
                {activeConfig?.features.supportedModes.map((m) => (
                  <span
                    key={m}
                    className="rounded-xs bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </nav>
        </aside>

        {/* ── Content ───────────────────────────────────────────────────── */}
        <main className="min-w-0 flex-1 space-y-12 pb-24">
          {/* Foundations */}
          <Section
            id="foundations"
            title="设计基础"
            description="所有视觉值来自 --theme-* 契约变量。切换顶部主题或明暗模式，本页所有示例应同步变化且无破版。"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { k: "小圆角", v: "3 / 4 / 6 / 8 / 10 / 12 px" },
                { k: "适中阴影", v: "2xs → xl，静止态 ≤ 2px 模糊" },
                { k: "细线分割", v: "1px var(--theme-divider-color)" },
              ].map((item) => (
                <div
                  key={item.k}
                  className="rounded-lg border border-border-subtle bg-card p-3"
                >
                  <div className="text-xs font-medium text-foreground">
                    {item.k}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-muted-foreground">
                    {item.v}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* Color */}
          <Section
            id="color"
            title="颜色"
            description="表面 / 边框 / 文字 / 强调色。强调色仅用于链接、焦点环与选中态。"
          >
            <Demo label="表面 Surfaces">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                <Swatch token="--theme-bg-app" label="页面底色" />
                <Swatch token="--theme-bg-card" label="内容面" />
                <Swatch token="--theme-bg-elevated" label="浮层面" />
                <Swatch token="--theme-bg-subtle" label="内嵌块" />
                <Swatch token="--theme-bg-hover" label="行 hover" />
              </div>
            </Demo>
            <Demo label="边框与分割线 Borders">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                <Swatch token="--theme-border-color" label="结构边框" kind="border" />
                <Swatch token="--theme-border-subtle" label="次级边框" kind="border" />
                <Swatch token="--theme-divider-color" label="列表分割线" kind="border" />
              </div>
            </Demo>
            <Demo label="文字 Text">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                <Swatch token="--theme-text-primary" label="正文" kind="text" />
                <Swatch token="--theme-text-secondary" label="辅助" kind="text" />
                <Swatch token="--theme-text-tertiary" label="弱提示" kind="text" />
              </div>
            </Demo>
            <Demo label="强调色 Accent">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                <Swatch token="--theme-color-primary" label="主色" />
                <Swatch token="--theme-color-accent" label="品牌强调" />
                <Swatch token="--theme-color-link" label="链接" kind="text" />
              </div>
            </Demo>
          </Section>

          {/* Radius */}
          <Section
            id="radius"
            title="圆角"
            description="统一小圆角。禁止 rounded-2xl / rounded-3xl 用于卡片。"
          >
            <Demo label="Radius scale">
              <div className="space-y-0">
                <TokenRow
                  token="--theme-radius-xs"
                  sample={
                    <div className="size-10 rounded-xs border border-border bg-muted-foreground/25" />
                  }
                />
                <TokenRow
                  token="--theme-radius-sm"
                  sample={
                    <div className="size-10 rounded-sm border border-border bg-muted-foreground/25" />
                  }
                />
                <TokenRow
                  token="--theme-radius-md"
                  sample={
                    <div className="size-10 rounded-md border border-border bg-muted-foreground/25" />
                  }
                />
                <TokenRow
                  token="--theme-radius-lg"
                  sample={
                    <div className="size-10 rounded-lg border border-border bg-muted-foreground/25" />
                  }
                />
                <TokenRow
                  token="--theme-radius-xl"
                  sample={
                    <div className="size-10 rounded-xl border border-border bg-muted-foreground/25" />
                  }
                />
                <TokenRow
                  token="--theme-radius-2xl"
                  sample={
                    <div className="size-10 rounded-2xl border border-border bg-muted-foreground/25" />
                  }
                />
                <TokenRow
                  token="--theme-radius-avatar"
                  sample={
                    <div className="size-10 rounded-[var(--theme-radius-avatar)] border border-border bg-muted-foreground/25" />
                  }
                />
              </div>
            </Demo>
          </Section>

          {/* Shadow */}
          <Section
            id="shadow"
            title="阴影"
            description="静止态极轻，浮层中等。禁止手写长阴影。"
          >
            <Demo label="Shadow scale" className="bg-muted/40">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  ["--theme-shadow-2xs", "shadow-2xs"],
                  ["--theme-shadow-xs", "shadow-xs"],
                  ["--theme-shadow-sm", "shadow-sm"],
                  ["--theme-shadow-md", "shadow-md"],
                  ["--theme-shadow-lg", "shadow-lg"],
                  ["--theme-shadow-xl", "shadow-xl"],
                ].map(([token, cls]) => (
                  <div key={token} className="space-y-2 text-center">
                    <div
                      className={cn(
                        "mx-auto size-14 rounded-lg border border-border-subtle bg-card",
                        cls
                      )}
                    />
                    <div className="font-mono text-[11px] text-muted-foreground">
                      {token.replace("--theme-shadow-", "")}
                    </div>
                  </div>
                ))}
              </div>
            </Demo>
          </Section>

          {/* Spacing */}
          <Section
            id="spacing"
            title="间距"
            description="4px 基准网格。卡片内边距由 --theme-card-padding 控制。"
          >
            <Demo label="Spacing scale">
              <div className="space-y-2">
                {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                  <div key={n} className="flex items-center gap-3">
                    <span className="w-16 font-mono text-[11px] text-muted-foreground">
                      space-{n}
                    </span>
                    <div
                      className="h-3 rounded-xs bg-[var(--theme-color-accent)]/30"
                      style={{ width: `var(--j-space-${n})` }}
                    />
                    <span className="font-mono text-[11px] text-muted-foreground/70">
                      {n * 4}px
                    </span>
                  </div>
                ))}
              </div>
            </Demo>
          </Section>

          {/* Typography */}
          <Section
            id="typography"
            title="排版"
            description="六级字号梯度，硬性下限 11px。标题收紧字距，正文 0。"
          >
            <Demo label="Type scale">
              <div className="space-y-3">
                <div className="flex items-baseline gap-3">
                  <span className="w-10 shrink-0 font-mono text-[11px] text-muted-foreground">
                    T1
                  </span>
                  <span className="text-2xl font-bold tracking-[-0.02em]">
                    记录生活，分享此刻
                  </span>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="w-10 shrink-0 font-mono text-[11px] text-muted-foreground">
                    T2
                  </span>
                  <span className="text-lg font-semibold tracking-[-0.015em]">
                    区域标题 Heading
                  </span>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="w-10 shrink-0 font-mono text-[11px] text-muted-foreground">
                    T3
                  </span>
                  <span className="text-[15px] leading-[1.65]">
                    正文 15px / 1.65 — Moments 动态正文的最佳阅读字号。
                  </span>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="w-10 shrink-0 font-mono text-[11px] text-muted-foreground">
                    T4
                  </span>
                  <span className="text-[13px] leading-[1.55] text-muted-foreground">
                    次级正文 13px — 评论内容、简介、设置项说明。
                  </span>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="w-10 shrink-0 font-mono text-[11px] text-muted-foreground">
                    T5
                  </span>
                  <span className="text-xs text-muted-foreground">
                    元信息 12px — 时间戳、互动按钮文字。
                  </span>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="w-10 shrink-0 font-mono text-[11px] text-muted-foreground">
                    T6
                  </span>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    微型徽标 11px — 置顶、审核中、版本号。
                  </span>
                </div>
              </div>
            </Demo>
          </Section>

          {/* Buttons */}
          <Section
            id="buttons"
            title="按钮"
            description="圆角 6px，主按钮近黑，次按钮描边，幽灵按钮无边框。"
          >
            <Demo label="Variants">
              <div className="flex flex-wrap items-center gap-2">
                <Button>主按钮</Button>
                <Button variant="outline">次按钮</Button>
                <Button variant="secondary">次级</Button>
                <Button variant="ghost">幽灵</Button>
                <Button variant="destructive">
                  <Trash2 /> 危险
                </Button>
                <Button variant="link">链接按钮</Button>
              </div>
            </Demo>
            <Demo label="Sizes">
              <div className="flex flex-wrap items-center gap-2">
                <Button size="xs">xs</Button>
                <Button size="sm">sm</Button>
                <Button size="default">default</Button>
                <Button size="lg">lg</Button>
              </div>
            </Demo>
            <Demo label="Icon buttons">
              <div className="flex flex-wrap items-center gap-2">
                <Button size="icon-xs" variant="outline" aria-label="xs">
                  <X />
                </Button>
                <Button size="icon-sm" variant="outline" aria-label="sm">
                  <Search />
                </Button>
                <Button size="icon" variant="outline" aria-label="default">
                  <Settings />
                </Button>
                <Button size="icon-lg" variant="outline" aria-label="lg">
                  <Bell />
                </Button>
                <Button size="icon" variant="ghost" aria-label="ghost">
                  <MoreHorizontal />
                </Button>
              </div>
            </Demo>
            <Demo label="States">
              <div className="flex flex-wrap items-center gap-2">
                <Button disabled>禁用</Button>
                <Button variant="outline" disabled>
                  禁用
                </Button>
                <Button disabled>
                  <Loader2 className="animate-spin" /> 加载中
                </Button>
                <Button variant="outline">
                  <Check /> 已完成
                </Button>
              </div>
            </Demo>
          </Section>

          {/* Inputs */}
          <Section
            id="inputs"
            title="表单控件"
            description="高度 32px，圆角 6px，聚焦环使用品牌强调色。"
          >
            <Demo label="Input / Textarea">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">
                    展示昵称
                  </label>
                  <Input placeholder="请输入昵称" />
                  <p className="text-[11px] text-muted-foreground">
                    辅助说明文字 11px
                  </p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">
                    禁用状态
                  </label>
                  <Input placeholder="不可编辑" disabled />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-medium text-foreground">
                    个人简介
                  </label>
                  <Textarea placeholder="写点什么…" rows={3} />
                </div>
              </div>
            </Demo>
            <Demo label="Select">
              <div className="flex flex-wrap items-center gap-3">
                <Select
                  value={selectValue}
                  onValueChange={(v) => setSelectValue(String(v))}
                  items={Object.fromEntries(
                    THEME_LIST.map((t) => [t.id, t.name])
                  )}
                >
                  <SelectTrigger className="w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {THEME_LIST.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="font-mono text-[11px] text-muted-foreground">
                  value: {selectValue}
                </span>
              </div>
            </Demo>
            <Demo label="Switch">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">允许新用户注册</div>
                    <div className="text-xs text-muted-foreground">
                      关闭后，新用户无法自助注册账号
                    </div>
                  </div>
                  <Switch checked={switchOn} onCheckedChange={setSwitchOn} />
                </div>
                <div className="flex items-center justify-between border-t border-border-subtle pt-3">
                  <div className="text-sm font-medium">小尺寸开关</div>
                  <Switch size="sm" defaultChecked />
                </div>
                <div className="flex items-center justify-between border-t border-border-subtle pt-3">
                  <div className="text-sm font-medium">禁用</div>
                  <Switch disabled />
                </div>
              </div>
            </Demo>
            <Demo label="Calendar">
              <Calendar
                mode="single"
                locale={zhCN}
                selected={date}
                onSelect={setDate}
                className="rounded-lg border border-border-subtle"
              />
            </Demo>
          </Section>

          {/* Feedback */}
          <Section
            id="feedback"
            title="反馈与浮层"
            description="弹窗圆角 10px + shadow-lg；下拉圆角 8px + shadow-md；提示条 11px。"
          >
            <Demo label="Dialog">
              <Dialog>
                <DialogTrigger render={<Button variant="outline" />}>
                  打开弹窗
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>删除这条动态？</DialogTitle>
                    <DialogDescription>
                      删除后无法恢复，相关的评论与互动也会一并移除。
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button variant="outline" size="sm">
                      取消
                    </Button>
                    <Button variant="destructive" size="sm">
                      确认删除
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Button
                variant="outline"
                className="ml-2"
                onClick={() =>
                  confirm({
                    title: "撤销 API 密钥？",
                    description: "撤销后使用该密钥的 Agent 将立即失效。",
                    confirmText: "撤销",
                    onConfirm: () => {
                      toast.success("已撤销");
                    },
                  })
                }
              >
                确认对话框
              </Button>
              {dialog}
            </Demo>
            <Demo label="Dropdown menu">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button variant="outline" />}
                >
                  更多操作 <ChevronDown />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  <DropdownMenuLabel>动态</DropdownMenuLabel>
                  <DropdownMenuItem>
                    <Pen /> 编辑
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Pin /> 置顶
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Share2 /> 分享
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive">
                    <Trash2 /> 删除
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </Demo>
            <Demo label="Tooltip">
              <TooltipProvider>
                <div className="flex items-center gap-3">
                  <Tooltip>
                    <TooltipTrigger
                      render={<Button variant="outline" size="icon-sm" />}
                    >
                      <Info />
                    </TooltipTrigger>
                    <TooltipContent>这是一条 11px 的提示</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger
                      render={<Button variant="ghost" size="icon-sm" />}
                    >
                      <Heart />
                    </TooltipTrigger>
                    <TooltipContent side="bottom">点赞</TooltipContent>
                  </Tooltip>
                </div>
              </TooltipProvider>
            </Demo>
            <Demo label="Toast">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast.success("保存成功")}
                >
                  成功
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast.error("操作失败")}
                >
                  错误
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast.info("提示信息")}
                >
                  信息
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast.warning("请注意")}
                >
                  警告
                </Button>
              </div>
            </Demo>
            <Demo label="Skeleton">
              <MomentSkeleton count={2} />
            </Demo>
            <Demo label="Success check">
              <div className="flex items-center gap-4">
                <SuccessCheck show={checkVisible} size={28} />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCheckVisible(false);
                    setTimeout(() => setCheckVisible(true), 60);
                  }}
                >
                  重播动画
                </Button>
              </div>
            </Demo>
          </Section>

          {/* Navigation */}
          <Section
            id="navigation"
            title="导航"
            description="Tabs 轨道 bg-muted，滑块 bg-card + shadow-xs。"
          >
            <Demo label="Tabs — default">
              <Tabs value={tab} onValueChange={setTab}>
                <TabsList>
                  <TabsTrigger value="overview">概览</TabsTrigger>
                  <TabsTrigger value="posts">动态</TabsTrigger>
                  <TabsTrigger value="settings">设置</TabsTrigger>
                </TabsList>
                <TabsContent value="overview" className="pt-3 text-xs text-muted-foreground">
                  概览面板内容
                </TabsContent>
                <TabsContent value="posts" className="pt-3 text-xs text-muted-foreground">
                  动态面板内容
                </TabsContent>
                <TabsContent value="settings" className="pt-3 text-xs text-muted-foreground">
                  设置面板内容
                </TabsContent>
              </Tabs>
            </Demo>
            <Demo label="Tabs — line">
              <Tabs defaultValue="a">
                <TabsList variant="line">
                  <TabsTrigger value="a">全部</TabsTrigger>
                  <TabsTrigger value="b">置顶</TabsTrigger>
                  <TabsTrigger value="c">待审核</TabsTrigger>
                </TabsList>
              </Tabs>
            </Demo>
            <Demo label="Links">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <a
                  href="#navigation"
                  className="font-medium text-[var(--theme-color-link)] hover:underline"
                >
                  正文链接
                </a>
                <a
                  href="#navigation"
                  className="text-muted-foreground hover:text-foreground hover:underline"
                >
                  次级链接
                </a>
                <span className="text-muted-foreground">普通文字</span>
              </div>
            </Demo>
          </Section>

          {/* Data display */}
          <Section
            id="data"
            title="数据展示"
            description="头像圆角由 --theme-radius-avatar 控制（微信经典为 4px 方形）。"
          >
            <Demo label="Avatar">
              <div className="flex flex-wrap items-center gap-4">
                <Avatar size="sm">
                  <AvatarFallback>小</AvatarFallback>
                </Avatar>
                <Avatar>
                  <AvatarFallback>羽</AvatarFallback>
                  <AvatarBadge />
                </Avatar>
                <Avatar size="lg">
                  <AvatarFallback>
                    <CircleUserRound />
                  </AvatarFallback>
                </Avatar>
                <AvatarGroup>
                  <Avatar>
                    <AvatarFallback>A</AvatarFallback>
                  </Avatar>
                  <Avatar>
                    <AvatarFallback>B</AvatarFallback>
                  </Avatar>
                  <Avatar>
                    <AvatarFallback>C</AvatarFallback>
                  </Avatar>
                  <AvatarGroupCount>+5</AvatarGroupCount>
                </AvatarGroup>
              </div>
            </Demo>
            <Demo label="Badges / chips">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-0.5 rounded-xs bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary">
                  <Pin className="size-3" /> 置顶
                </span>
                <span className="inline-flex items-center gap-0.5 rounded-xs bg-amber-500/10 px-1.5 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                  <TriangleAlert className="size-3" /> 待审核
                </span>
                <span className="inline-flex items-center gap-0.5 rounded-xs bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <Check className="size-3" /> 已通过
                </span>
                <span className="inline-flex items-center gap-0.5 rounded-full border border-border-subtle bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                  标签
                </span>
                <span className="rounded-xs bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                  v1.0.0
                </span>
              </div>
            </Demo>
            <Demo label="Table">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="py-2 pr-4 font-semibold text-foreground">用户</th>
                      <th className="py-2 pr-4 font-semibold text-foreground">角色</th>
                      <th className="py-2 pr-4 font-semibold text-foreground">状态</th>
                      <th className="py-2 font-semibold text-foreground">动态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["羽", "管理员", "正常", "128"],
                      ["小明", "用户", "正常", "42"],
                      ["访客", "用户", "待审核", "3"],
                    ].map((row) => (
                      <tr
                        key={row[0]}
                        className="border-b border-border-subtle last:border-b-0 hover:bg-[var(--theme-bg-hover)]"
                      >
                        {row.map((cell, i) => (
                          <td
                            key={i}
                            className={cn(
                              "py-2 pr-4",
                              i === 0 ? "font-medium text-foreground" : "text-muted-foreground"
                            )}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Demo>
          </Section>

          {/* Timeline */}
          <Section
            id="timeline"
            title="时间线模式"
            description="主列使用 .app-frame（外框由 --theme-frame-* 控制），条目使用 .app-divide-y（分割线由 --theme-divider-color 控制）。feather 主题下外框宽度为 0。"
          >
            <Demo label="Frame + dividers" className="p-0">
              <div className="app-frame mx-auto w-full max-w-[var(--theme-content-max-width)]">
                {/* sticky bar */}
                <div className="flex h-9 items-center justify-between border-b border-border-subtle bg-background/85 px-3.5 shadow-xs backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <div className="size-5 rounded-[var(--theme-radius-avatar)] bg-muted" />
                    <span className="text-xs font-medium">羽</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon-xs" aria-label="搜索">
                      <Search />
                    </Button>
                    <Button variant="ghost" size="icon-xs" aria-label="更多">
                      <MoreHorizontal />
                    </Button>
                  </div>
                </div>

                {/* header */}
                <div className="flex items-end justify-between border-b border-border-subtle px-4 pb-4 pt-6">
                  <div className="min-w-0 space-y-1.5">
                    <h3 className="truncate text-xl font-bold leading-tight tracking-[-0.02em]">
                      羽
                    </h3>
                    <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
                      记录生活，分享此刻。极简羽化主题示例。
                    </p>
                  </div>
                  <div className="size-16 shrink-0 rounded-[var(--theme-radius-avatar)] bg-muted ring-2 ring-border" />
                </div>

                {/* rows */}
                <div className="app-divide-y">
                  {[
                    {
                      name: "羽",
                      time: "3 分钟前",
                      text: "彻底移除大的外框 border，条目之间使用极浅的分割线，让整个界面更现代。",
                      pinned: true,
                    },
                    {
                      name: "小明",
                      time: "1 小时前",
                      text: "小圆角 + 适中阴影，克制而清晰。",
                      pinned: false,
                    },
                  ].map((row) => (
                    <article key={row.name} className="app-hover flex gap-4 p-4">
                      <div className="size-10 shrink-0 rounded-[var(--theme-radius-avatar)] bg-muted" />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex items-baseline justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-[15px] font-medium tracking-tight text-[var(--theme-color-link)]">
                              {row.name}
                            </span>
                            {row.pinned && (
                              <span className="inline-flex items-center gap-0.5 rounded-xs bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary">
                                <Pin className="size-3" /> 置顶
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {row.time}
                          </span>
                        </div>
                        <p className="prose-moment">{row.text}</p>
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon-xs" aria-label="点赞">
                              <Heart />
                            </Button>
                            <Button variant="ghost" size="icon-xs" aria-label="评论">
                              <MessageCircle />
                            </Button>
                            <Button variant="ghost" size="icon-xs" aria-label="分享">
                              <Share2 />
                            </Button>
                          </div>
                          <span className="text-[11px] text-muted-foreground">
                            12 赞 · 3 评论
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </Demo>

            <Demo label="Empty state">
              <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                <div className="mb-3.5 flex size-14 items-center justify-center rounded-lg border border-border-subtle bg-muted/60 text-muted-foreground shadow-xs">
                  <Pen className="size-6 text-muted-foreground/70" strokeWidth={1.75} />
                </div>
                <h3 className="text-sm font-medium text-foreground">
                  时间线上空空如也
                </h3>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
                  记录生活，珍藏瞬间。快来记录此刻的灵感或随笔吧。
                </p>
                <Button size="sm" variant="outline" className="mt-4 gap-1.5">
                  <Pen size={13} /> 发布第一条动态
                </Button>
              </div>
            </Demo>
          </Section>

          {/* Media */}
          <Section
            id="media"
            title="媒体播放"
            description="语音播放器：音阶波形 + 可拖拽进度 + 键盘方向键微调。已播放部分使用强调色。"
          >
            <Demo label="AudioPlayer · 语音消息">
              <div className="space-y-3">
                <AudioPlayer src="/uploads/202606/7fb70597-0e92-41a4-a564-bda614c3f751.ogg" />
                <AudioPlayer
                  src="/uploads/202606/f935ae04-429f-4c0b-9df0-a562ef11a06c.ogg"
                  duration={12}
                />
                <p className="text-[11px] text-muted-foreground">
                  点击波形任意位置跳转，按住拖动可连续定位；聚焦后 ← → 每次 5%，Shift + ← → 每次 10%。
                </p>
              </div>
            </Demo>
          </Section>

          {/* Cards */}
          <Section
            id="cards"
            title="卡片与分组"
            description="卡片圆角 8px + 1px 边框 + shadow-xs；分组内分隔使用 border-border-subtle。"
          >
            <Demo label="Card">
              <div className="rounded-lg border border-border bg-card p-4 shadow-xs">
                <h3 className="text-sm font-semibold text-foreground">基础资料</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  设置展示给访客的名字、头像与简介
                </p>
                <div className="mt-3 space-y-2">
                  <Input placeholder="展示昵称" />
                  <Textarea placeholder="个人简介" rows={2} />
                </div>
              </div>
            </Demo>
            <Demo label="Setting group">
              <div className="space-y-4 rounded-lg border border-border bg-muted/20 p-4">
                {[
                  ["允许新用户注册", "关闭后，新用户无法自助注册账号"],
                  ["普通用户发帖需要审核", "开启后，普通用户的发帖需审核后才公开展示"],
                  ["允许自定义域名", "拥有主页的用户可以绑定并使用自己的独立域名"],
                ].map(([title, desc], i) => (
                  <div
                    key={title}
                    className={cn(
                      "flex items-center justify-between gap-4",
                      i > 0 && "border-t border-border-subtle pt-4"
                    )}
                  >
                    <div className="space-y-0.5">
                      <h3 className="text-sm font-semibold">{title}</h3>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                    <Switch defaultChecked={i === 0} />
                  </div>
                ))}
              </div>
            </Demo>
            <Demo label="Stat cards">
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ["动态", "128"],
                  ["评论", "342"],
                  ["好友", "56"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg border border-border-subtle bg-card p-3"
                  >
                    <div className="text-[11px] text-muted-foreground">{label}</div>
                    <div className="mt-1 text-xl font-semibold tracking-[-0.02em]">
                      {value}
                    </div>
                  </div>
                ))}
              </div>
            </Demo>
            <Demo label="Sidebar nav">
              <div className="flex flex-col gap-1">
                {[
                  ["基础资料", true],
                  ["API 密钥", false],
                  ["偏好设置", false],
                ].map(([label, active]) => (
                  <button
                    key={String(label)}
                    type="button"
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-3.5 py-2.5 text-left text-xs font-medium transition-colors",
                      active
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    <Settings size={14} />
                    {label}
                  </button>
                ))}
              </div>
            </Demo>
          </Section>

          {/* Page shells */}
          <Section
            id="shells"
            title="页面骨架"
            description="设置页 / 后台控制台 / 认证页 / 主题选择器的真实结构，用于逐页核对。"
          >
            <Demo label="设置页 Settings">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border-subtle pb-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-md p-2 text-muted-foreground">
                      <ArrowLeft size={18} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold tracking-[-0.02em] text-foreground">
                        个人设置
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        管理您的个人资料、API 密钥与偏好配置
                      </p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    查看主页 <Share2 size={12} />
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
                  <div className="flex gap-1 overflow-x-auto md:col-span-1 md:flex-col">
                    {[
                      ["基础资料", true],
                      ["API 密钥", false],
                      ["偏好设置", false],
                    ].map(([label, active]) => (
                      <button
                        key={String(label)}
                        type="button"
                        className={cn(
                          "flex items-center gap-2.5 whitespace-nowrap rounded-md px-3.5 py-2.5 text-left text-xs font-medium transition-colors",
                          active
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                        )}
                      >
                        <Settings size={15} />
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="md:col-span-3">
                    <div className="rounded-lg border border-border bg-card p-5 shadow-xs md:p-6">
                      <h3 className="text-base font-semibold text-foreground">
                        基础资料
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        设置展示给访客的名字、头像与简介
                      </p>
                      <div className="mt-4 space-y-3">
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-foreground">
                            展示昵称
                          </label>
                          <Input placeholder="请输入昵称" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-foreground">
                            个人简介 (Bio)
                          </label>
                          <Textarea placeholder="写点什么…" rows={2} />
                        </div>
                        <div className="flex justify-end">
                          <Button size="sm">保存修改</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Demo>

            <Demo label="后台控制台 Admin">
              <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-md p-1.5 text-muted-foreground">
                      <ArrowLeft size={18} />
                    </div>
                    <div className="flex items-center gap-2">
                      <Settings className="size-5 text-primary" />
                      <h3 className="text-lg font-bold tracking-[-0.015em] text-foreground">
                        系统控制台
                      </h3>
                    </div>
                  </div>
                  <span className="rounded-xs bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
                    超级管理员
                  </span>
                </div>
                <div className="px-6 pt-4">
                  <Tabs defaultValue="settings">
                    <TabsList className="h-9 gap-1">
                      <TabsTrigger value="settings">
                        <Settings size={13} />
                        <span>常规设置</span>
                      </TabsTrigger>
                      <TabsTrigger value="users">
                        <CircleUserRound size={13} />
                        <span>用户管理</span>
                      </TabsTrigger>
                      <TabsTrigger value="posts">
                        <Pen size={13} />
                        <span>发帖审核 (3)</span>
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
                <div className="p-6">
                  <div className="space-y-4 rounded-lg border border-border bg-muted/20 p-4">
                    {[
                      ["允许新用户注册", "关闭后，新用户无法自助注册账号"],
                      ["普通用户发帖需要审核", "开启后，普通用户的发帖需审核后才公开展示"],
                    ].map(([title, desc], i) => (
                      <div
                        key={title}
                        className={cn(
                          "flex items-center justify-between gap-4",
                          i > 0 && "border-t border-border-subtle pt-4"
                        )}
                      >
                        <div className="space-y-0.5">
                          <h4 className="text-sm font-semibold">{title}</h4>
                          <p className="text-xs text-muted-foreground">{desc}</p>
                        </div>
                        <Switch defaultChecked={i === 0} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Demo>

            <Demo label="认证页 Auth" className="bg-muted/30">
              <div className="flex justify-center">
                <div className="relative w-full max-w-[360px] rounded-xl border border-border bg-card p-6 shadow-lg">
                  <div className="mb-5 flex items-center gap-2.5">
                    <div className="size-8 rounded-md bg-primary" />
                    <span className="text-base font-semibold tracking-tight">
                      Jotify Moment
                    </span>
                  </div>
                  <h3 className="text-lg font-bold tracking-[-0.015em]">
                    欢迎回来
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    登录以继续记录此刻
                  </p>
                  <div className="mt-4 space-y-3">
                    <Input placeholder="邮箱地址" />
                    <Input type="password" placeholder="密码" />
                    <Button className="h-10 w-full rounded-md">登录</Button>
                  </div>
                  <div className="mt-5 border-t border-border-subtle pt-4 text-center text-xs text-muted-foreground">
                    还没有账号？
                    <span className="ml-1 font-medium text-[var(--theme-color-link)]">
                      立即注册
                    </span>
                  </div>
                </div>
              </div>
            </Demo>

            <Demo label="主题选择器 Theme picker">
              <div className="grid grid-cols-1 gap-2.5">
                {THEME_LIST.map((themeItem) => (
                  <div
                    key={themeItem.id}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors",
                      themeItem.id === activeTheme
                        ? "border-primary/40 bg-primary/5 ring-1 ring-primary/30"
                        : "border-border"
                    )}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-muted/60 p-1">
                        <div
                          className={cn(
                            "h-full w-full bg-card",
                            themeItem.features.layout.frame === "flat"
                              ? "rounded-none"
                              : "rounded-sm border border-border"
                          )}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-medium text-foreground">
                            {themeItem.name}
                          </span>
                          <span className="text-[11px] font-normal text-muted-foreground">
                            v{themeItem.version}
                          </span>
                          {themeItem.default && (
                            <span className="rounded-xs bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary">
                              默认
                            </span>
                          )}
                        </div>
                        {themeItem.description && (
                          <div className="mt-0.5 truncate text-xs text-muted-foreground">
                            {themeItem.description}
                          </div>
                        )}
                        <div className="mt-0.5 text-[11px] text-muted-foreground/80">
                          {describeThemeLayout(themeItem)} ·{" "}
                          {themeItem.features.supportedModes.join(" / ")}
                        </div>
                      </div>
                    </div>
                    {themeItem.id === activeTheme && (
                      <Check className="size-4 shrink-0 text-primary" />
                    )}
                  </div>
                ))}
              </div>
            </Demo>
          </Section>

          {/* Content */}
          <Section
            id="content"
            title="富文本"
            description=".prose-moment 专为动态正文设计：15px / 1.65，紧凑段落韵律。"
          >
            <Demo label="prose-moment">
              <div className="prose-moment">
                <p>
                  这是一段正文，包含 <strong>加粗</strong>、<em>斜体</em>、
                  <a href="#content">链接</a> 与 <code>行内代码</code>。
                </p>
                <h3>三级标题</h3>
                <p>段落间距被压缩到 0.35em，短篇幅动态也能保持紧凑自然。</p>
                <blockquote>
                  <p>引用块带左侧品牌色竖条与轻微柔化底色。</p>
                </blockquote>
                <ul>
                  <li>列表项一</li>
                  <li>列表项二</li>
                </ul>
                <pre>
                  <code>{`const theme = "feather";\nconsole.log(theme);`}</code>
                </pre>
                <table>
                  <thead>
                    <tr>
                      <th>主题</th>
                      <th>外框</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>feather</td>
                      <td>无</td>
                    </tr>
                    <tr>
                      <td>default</td>
                      <td>卡片</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Demo>
          </Section>

          <footer className="border-t border-border-subtle pt-6 text-[11px] text-muted-foreground">
            设计规范见 <code className="font-mono">docs/design-system.md</code> ·
            主题架构见 <code className="font-mono">docs/theme-architecture.md</code> ·
            实施清单见 <code className="font-mono">docs/ui-uplift-plan.md</code>
          </footer>
        </main>
      </div>
    </div>
  );
}
