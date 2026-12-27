// Runtime config - Supabase URL and publishable key injected by the host page.
export type PortalRuntimeConfig = {
  supabaseUrl: string;
  supabaseAnonKey: string;
  basePath: string;
};

// Read host config - empty values keep the local demo store.
export function readPortalConfig(): PortalRuntimeConfig {
  const raw = (globalThis as { __TURISMO_CONFIG__?: Partial<PortalRuntimeConfig> }).__TURISMO_CONFIG__;
  return {
    supabaseUrl: raw?.supabaseUrl?.trim() || "",
    supabaseAnonKey: raw?.supabaseAnonKey?.trim() || "",
    basePath: (raw?.basePath || "").replace(/\/$/, ""),
  };
}

// Production mode - both public Supabase values are present.
export function isSupabaseConfigured(config = readPortalConfig()): boolean {
  return Boolean(config.supabaseUrl && config.supabaseAnonKey);
}

// App path - strip the GitHub Pages base so /prestadores/<slug>/ still resolves.
export function appPath(pathname = location.pathname, basePath = readPortalConfig().basePath): string {
  if (basePath && pathname.startsWith(basePath)) {
    const stripped = pathname.slice(basePath.length);
    return stripped.startsWith("/") ? stripped : `/${stripped}`;
  }
  return pathname;
}

// Public href - prefix in-app links when the site is published under a base path.
export function appHref(path: string, basePath = readPortalConfig().basePath): string {
  if (!path.startsWith("/")) return path;
  return `${basePath}${path}`;
}
