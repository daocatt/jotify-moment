import { version } from "../../package.json";

/**
 * 应用版本号 —— 单一来源：`package.json` 的 `version` 字段。
 *
 * 发布流程：只改 `package.json`，UI（关于弹窗）、API 与构建产物自动跟随，
 * 不再需要手动同步任何常量。
 *
 * 版本语义（SemVer）：
 * - `0.0.x` 预发布阶段，功能与 UI 仍可能随时调整
 * - `0.x.0` 出现不兼容的数据结构 / 主题契约变更
 * - `x.0.0` 首个稳定版
 */
export const APP_VERSION: string = version;
