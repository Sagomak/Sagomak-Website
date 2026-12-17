import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { SITE_NAME, SITE_URL, STUDIO_DESCRIPTION } from "@/lib/site";

/* The public site, sagomak.com: Sagomak gives a short spoken tour, as a
   swarm that moves over the page; otherwise a classic site drawn by hand.
   It began as the concept at /versione-tour, which now sends here (see
   next.config.ts). The frame (nav, main) is in (site)/layout.tsx. */
export const metadata: Metadata = {
  title: "Sagomak: Human-to-machine interaction software",
  /* The studio mantra, also what link previews show under the title. */
  description: STUDIO_DESCRIPTION,
  openGraph: {
    title: SITE_NAME,
    description: STUDIO_DESCRIPTION,
    type: "website",
    url: SITE_URL,
  },
  twitter: { card: "summary_large_image" },
  metadataBase: new URL(SITE_URL),
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell trail={false} look="sketch">{children}</SiteShell>;
}
