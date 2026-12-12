/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Cloudflare Turnstile 站点密钥，由 vite.config.ts 的 envPrefix 透传到客户端。 */
  readonly NEXT_PUBLIC_TURNSTILE_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
