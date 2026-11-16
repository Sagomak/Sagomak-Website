import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/site";

/* The holding page is the only route. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl("/"),
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
