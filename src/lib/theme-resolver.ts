import {
  BUILTIN_THEMES,
  THEME_LIST,
  VALID_THEME_IDS,
  THEME_CSS_IMPORTS,
  DEFAULT_THEME_CONFIG,
  DEFAULT_THEME_ID,
} from "@/lib/theme-registry.gen";
import type {
  ThemeConfig,
  ThemeFeatures,
  ThemeLayout,
  ThemeMode,
} from "@/lib/theme-registry.gen";

export type { ThemeConfig, ThemeFeatures, ThemeLayout, ThemeMode };
export {
  BUILTIN_THEMES,
  THEME_LIST,
  VALID_THEME_IDS,
  THEME_CSS_IMPORTS,
  DEFAULT_THEME_ID,
};

const resolvedCache = new Map<string, ThemeConfig>();

/**
 * Resolve a theme id to a fully-populated config.
 * Unknown / empty ids fall back to the build-time default theme.
 */
export function resolveThemeConfig(themeId: string | null | undefined): ThemeConfig {
  const id = themeId && BUILTIN_THEMES[themeId] ? themeId : DEFAULT_THEME_ID;

  const cached = resolvedCache.get(id);
  if (cached) return cached;

  const customConfig = BUILTIN_THEMES[id];
  const resolved: ThemeConfig = {
    ...DEFAULT_THEME_CONFIG,
    ...customConfig,
    features: {
      ...DEFAULT_THEME_CONFIG.features,
      ...(customConfig.features || {}),
      layout: {
        ...DEFAULT_THEME_CONFIG.features.layout,
        ...(customConfig.features?.layout || {}),
      },
    },
  };

  resolvedCache.set(id, resolved);
  return resolved;
}

/** Human-readable label for a theme's structural layout, used by pickers. */
export function describeThemeLayout(config: ThemeConfig): string {
  const { frame, dividers } = config.features.layout;
  const frameLabel = frame === "flat" ? "无边框" : "卡片外框";
  const dividerLabel =
    dividers === "none" ? "无分割线" : dividers === "strong" ? "强分割线" : "细分隔线";
  return `${frameLabel} · ${dividerLabel}`;
}
