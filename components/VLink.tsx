"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { stripBase, withBase } from "@/lib/version";

/**
 * next/link that keeps the visitor inside the version of the site they are
 * on (see lib/version.ts). Internal hrefs are written as on a plain site.
 */
export default function VLink({ href, ...rest }: ComponentProps<typeof Link>) {
  const pathname = usePathname() ?? "/";
  const to = typeof href === "string" ? withBase(href, pathname) : href;
  return <Link href={to} {...rest} />;
}

/** The current path inside the version: "/blog" on "/versione-agente/blog". */
export function useSitePath() {
  return stripBase(usePathname() ?? "/");
}
