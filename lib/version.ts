/**
 * The site is served in several versions side by side: the public front
 * page on "/" and each concept under its own prefix ("/versione-agente",
 * "/versione-tour"). A version's pages link only within that version, so
 * internal hrefs are written without the prefix and get it added here.
 */
export const VERSIONS = ["versione-agente", "versione-tour"] as const;

/** "/versione-tour" for any path inside that version, "" outside. */
export function versionBase(pathname: string) {
  const first = pathname.split("/")[1] ?? "";
  return (VERSIONS as readonly string[]).includes(first) ? `/${first}` : "";
}

/** The path inside the version: "/versione-tour/blog" gives "/blog". */
export function stripBase(pathname: string) {
  const base = versionBase(pathname);
  if (!base) return pathname;
  return pathname.slice(base.length) || "/";
}

/** An internal href made to stay in the current version. */
export function withBase(href: string, pathname: string) {
  const base = versionBase(pathname);
  if (!base || !href.startsWith("/") || href.startsWith("//")) return href;
  return href === "/" ? base : base + href;
}

/** In the browser: the current path inside the version. */
export function sitePath() {
  return typeof window === "undefined" ? "/" : stripBase(window.location.pathname);
}
