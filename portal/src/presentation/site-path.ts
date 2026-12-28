// GitHub Pages project path - preview URLs live under /turismoepuyen.
export const PAGES_BASE = "/turismoepuyen";

// Site base - empty on local/root hosts, /turismoepuyen on project Pages.
export function siteBase(pathname: string): string {
  if (pathname === PAGES_BASE || pathname.startsWith(PAGES_BASE + "/")) return PAGES_BASE;
  return "";
}

// Root-relative URL - keep absolute URLs and already-prefixed Pages paths unchanged.
export function withBase(path: string, pathname: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const base = siteBase(pathname);
  if (!base) return path;
  if (path === base || path.startsWith(base + "/")) return path;
  return base + path;
}

// Listing slug - /prestadores/<slug>/ with an optional Pages prefix.
export function listingSlugFromPath(pathname: string): string {
  const parts = pathname.split("/").filter(Boolean);
  const index = parts.indexOf("prestadores");
  if (index < 0) return "";
  return parts[index + 1] || "";
}

// Seed URLs - local serve.py first, then the static copy shipped for GitHub Pages.
export function seedJsonCandidates(pathname: string): string[] {
  return [withBase("/portal-data/seed.json", pathname), withBase("/data/portal-seed.json", pathname)];
}

// Browser pathname - tests and non-DOM callers can still pass a path explicitly.
export function currentPathname(): string {
  return typeof location === "undefined" ? "/" : location.pathname;
}
