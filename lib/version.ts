/**
 * The site is served in more than one version side by side: the public
 * site on "/" (once the tour concept) and each remaining concept under its
 * own prefix ("/versione-agente"). A version's pages link only within that
 * version, so internal hrefs are written without the prefix and get it
 * added here.
 */
export const VERSIONS = ["versione-agente"] as const;

/** "/versione-agente" for any path inside that version, "" outside. */
export function versionBase(pathname: string) {
  const first = pathname.split("/")[1] ?? "";
  return (VERSIONS as readonly string[]).includes(first) ? `/${first}` : "";
}

/** The path inside the version: "/versione-agente/blog" gives "/blog". */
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
