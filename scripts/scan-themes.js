const fs = require("fs");
const path = require("path");

const ROOT_DIR = path.resolve(__dirname, "..");
const THEMES_DIR = path.join(ROOT_DIR, "src", "themes");
const OUTPUT_FILE = path.join(ROOT_DIR, "src", "lib", "theme-registry.gen.ts");
const CSS_OUTPUT_FILE = path.join(ROOT_DIR, "src", "lib", "theme-css.gen.ts");

const ID_RE = /^[a-z][a-z0-9-]*$/;
const VERSION_RE = /^\d+\.\d+\.\d+$/;
const MODES = ["light", "dark", "system"];
const FRAME_VALUES = ["card", "flat"];
const DIVIDER_VALUES = ["subtle", "strong", "none"];
const POST_STYLE_VALUES = ["card", "flat"];

const warnings = [];
function warn(msg) {
  warnings.push(msg);
  console.warn(`[theme-scanner] ${msg}`);
}

function validateConfig(config, dirName) {
  const errors = [];

  if (!config || typeof config !== "object") {
    return ["theme-config.json is not an object"];
  }
  if (!config.id || typeof config.id !== "string") {
    errors.push("missing `id`");
  } else {
    if (!ID_RE.test(config.id)) {
      errors.push(`\`id\` "${config.id}" must match ${ID_RE}`);
    }
    if (config.id !== dirName) {
      errors.push(`\`id\` "${config.id}" must equal directory name "${dirName}"`);
    }
  }
  if (!config.name || typeof config.name !== "string") errors.push("missing `name`");
  if (!config.author || typeof config.author !== "string") errors.push("missing `author`");
  if (!config.version || typeof config.version !== "string") {
    errors.push("missing `version`");
  } else if (!VERSION_RE.test(config.version)) {
    errors.push(`\`version\` "${config.version}" must be semver (x.y.z)`);
  }
  if (config.description !== undefined && typeof config.description !== "string") {
    errors.push("`description` must be a string");
  }
  if (config.default !== undefined && typeof config.default !== "boolean") {
    errors.push("`default` must be a boolean");
  }

  const features = config.features;
  if (!features || typeof features !== "object") {
    errors.push("missing `features`");
  } else {
    if (!Array.isArray(features.supportedModes) || features.supportedModes.length === 0) {
      errors.push("`features.supportedModes` must be a non-empty array");
    } else {
      for (const mode of features.supportedModes) {
        if (!MODES.includes(mode)) {
          errors.push(`\`features.supportedModes\` contains invalid mode "${mode}"`);
        }
      }
    }
    if (typeof features.showCoverImage !== "boolean") {
      errors.push("`features.showCoverImage` must be a boolean");
    }
    if (typeof features.showBio !== "boolean") {
      errors.push("`features.showBio` must be a boolean");
    }
    if (features.layout !== undefined) {
      const layout = features.layout;
      if (typeof layout !== "object" || layout === null) {
        errors.push("`features.layout` must be an object");
      } else {
        if (layout.frame !== undefined && !FRAME_VALUES.includes(layout.frame)) {
          errors.push(`\`features.layout.frame\` must be one of ${FRAME_VALUES.join(" | ")}`);
        }
        if (layout.dividers !== undefined && !DIVIDER_VALUES.includes(layout.dividers)) {
          errors.push(`\`features.layout.dividers\` must be one of ${DIVIDER_VALUES.join(" | ")}`);
        }
        if (layout.postStyle !== undefined && !POST_STYLE_VALUES.includes(layout.postStyle)) {
          errors.push(`\`features.layout.postStyle\` must be one of ${POST_STYLE_VALUES.join(" | ")}`);
        }
      }
    }
  }

  return errors;
}

function normalizeConfig(config) {
  const features = config.features || {};
  const layout = features.layout || {};
  return {
    id: config.id,
    name: config.name,
    author: config.author,
    version: config.version,
    ...(config.description ? { description: config.description } : {}),
    ...(config.default === true ? { default: true } : {}),
    features: {
      supportedModes: features.supportedModes,
      showCoverImage: features.showCoverImage,
      showBio: features.showBio,
      layout: {
        frame: layout.frame || "card",
        dividers: layout.dividers || "subtle",
        postStyle: layout.postStyle || "card",
      },
    },
  };
}

function indentJson(value, baseIndent) {
  return JSON.stringify(value, null, 2)
    .split("\n")
    .map((line, i) => (i === 0 ? line : baseIndent + line))
    .join("\n");
}

function generate() {
  if (!fs.existsSync(THEMES_DIR)) {
    fs.mkdirSync(THEMES_DIR, { recursive: true });
  }

  const entries = fs
    .readdirSync(THEMES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  const themes = [];

  for (const entry of entries) {
    const configPath = path.join(THEMES_DIR, entry.name, "theme-config.json");
    const cssPath = path.join(THEMES_DIR, entry.name, "theme.css");

    if (!fs.existsSync(configPath)) {
      warn(`Skipping "${entry.name}": no theme-config.json`);
      continue;
    }
    if (!fs.existsSync(cssPath)) {
      warn(`Skipping "${entry.name}": no theme.css`);
      continue;
    }

    let raw;
    try {
      raw = fs.readFileSync(configPath, "utf-8");
    } catch (e) {
      warn(`Skipping "${entry.name}": cannot read theme-config.json - ${e.message}`);
      continue;
    }

    let config;
    try {
      config = JSON.parse(raw);
    } catch (e) {
      warn(`Skipping "${entry.name}": invalid JSON - ${e.message}`);
      continue;
    }

    const errors = validateConfig(config, entry.name);
    if (errors.length > 0) {
      warn(`Skipping "${entry.name}": ${errors.join("; ")}`);
      continue;
    }

    themes.push({ ...normalizeConfig(config), _dirName: entry.name });
  }

  if (themes.length === 0) {
    throw new Error("[theme-scanner] No valid themes found in src/themes");
  }

  // Resolve the default theme: explicit `default: true` wins, then id === "default".
  const flagged = themes.filter((t) => t.default === true);
  if (flagged.length > 1) {
    warn(
      `Multiple themes marked \`default: true\` (${flagged
        .map((t) => t.id)
        .join(", ")}); using "${flagged[0].id}"`
    );
  }
  const defaultTheme =
    flagged[0] || themes.find((t) => t.id === "default") || themes[0];

  const lines = [
    "// Auto-generated by scripts/scan-themes.js — do not edit manually",
    "// Re-run: node scripts/scan-themes.js",
    "",
    "export type ThemeMode = 'light' | 'dark' | 'system';",
    "",
    "export interface ThemeLayout {",
    "  /** Outer frame of the main content column. */",
    "  frame: 'card' | 'flat';",
    "  /** Strength of the hairline dividers between list items. */",
    "  dividers: 'subtle' | 'strong' | 'none';",
    "  /** Visual treatment of a single moment row. */",
    "  postStyle: 'card' | 'flat';",
    "}",
    "",
    "export interface ThemeFeatures {",
    "  supportedModes: ThemeMode[];",
    "  showCoverImage: boolean;",
    "  showBio: boolean;",
    "  layout: ThemeLayout;",
    "}",
    "",
    "export interface ThemeConfig {",
    "  id: string;",
    "  name: string;",
    "  author: string;",
    "  version: string;",
    "  description?: string;",
    "  default?: boolean;",
    "  features: ThemeFeatures;",
    "}",
    "",
    "export const BUILTIN_THEMES: Record<string, ThemeConfig> = {",
  ];

  for (const theme of themes) {
    const { _dirName, ...config } = theme;
    lines.push(`  "${config.id}": ${indentJson(config, "    ")} as const satisfies ThemeConfig,`);
  }
  lines.push("};");
  lines.push("");

  const { _dirName: _defaultDir, ...defaultConfig } = defaultTheme;
  lines.push(`export const DEFAULT_THEME_ID = "${defaultConfig.id}" as const;`);
  lines.push("");
  lines.push(
    `export const DEFAULT_THEME_CONFIG: ThemeConfig = ${indentJson(
      defaultConfig,
      "  "
    )} as const satisfies ThemeConfig;`
  );
  lines.push("");
  lines.push("export const THEME_LIST: ThemeConfig[] = Object.values(BUILTIN_THEMES);");
  lines.push("");
  lines.push("export const VALID_THEME_IDS: string[] = Object.keys(BUILTIN_THEMES);");
  lines.push("");

  const cssImports = themes.map((t) => `@/themes/${t._dirName}/theme.css`);
  lines.push(
    `export const THEME_CSS_IMPORTS: string[] = ${JSON.stringify(cssImports, null, 2)};`
  );
  lines.push("");

  fs.writeFileSync(OUTPUT_FILE, lines.join("\n"), "utf-8");

  const cssLines = [
    "// Auto-generated by scripts/scan-themes.js — do not edit manually",
    "// Re-run: node scripts/scan-themes.js",
    "",
  ];
  for (const imp of cssImports) {
    cssLines.push(`import "${imp}";`);
  }
  cssLines.push("");
  fs.writeFileSync(CSS_OUTPUT_FILE, cssLines.join("\n"), "utf-8");

  const names = themes.map((t) => t.id);
  console.log(
    `[theme-scanner] Generated theme-registry.gen.ts with themes: [${names.join(
      ", "
    )}] (default: ${defaultConfig.id})`
  );
  if (warnings.length > 0) {
    console.log(`[theme-scanner] ${warnings.length} warning(s) emitted.`);
  }
}

generate();
