import type { MetadataRoute } from "next";

import { getPosts } from "@/lib/posts";
import { suites } from "@/lib/products";
import { absoluteUrl } from "@/lib/site";

/* The public site's pages. Legal and company pages are left out on
   purpose: they carry noindex (see app/robots.ts). */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(path),
    lastModified: now,
    changeFrequency: "monthly",
    priority,
  });
  return [
    page("/", 1),
    page("/suites", 0.8),
    ...suites.map((s) => page(`/suites/${s.id}`, 0.7)),
    page("/blog", 0.7),
    ...getPosts().map((p) => ({
      url: absoluteUrl(`/blog/${p.seriesSlug}/${p.slug}`),
      lastModified: new Date(p.date),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    page("/minigames", 0.5),
    page("/about", 0.6),
    page("/contact", 0.5),
  ];
}
