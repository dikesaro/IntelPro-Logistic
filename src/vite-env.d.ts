/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_LOCATIONIQ_ACCESS_TOKEN?: string;
  /** Canonical / Open Graph base URL, e.g. https://app.yourdomain.com (no trailing slash). */
  readonly VITE_PUBLIC_SITE_URL?: string;
}
