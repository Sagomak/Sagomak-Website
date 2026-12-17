import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Next 16 only honours quality values listed here; without 85 the hero
    // backdrop silently falls back to the default 75.
    qualities: [75, 85],
  },
  /* The tour version became the public site: links shared to it while it
     was a concept land on the same page at its new address. */
  async redirects() {
    return [
      { source: "/versione-tour", destination: "/", permanent: true },
      { source: "/versione-tour/:path*", destination: "/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
