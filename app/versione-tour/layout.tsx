import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { SITE_URL, STUDIO_DESCRIPTION } from "@/lib/site";

/* Concept: Sagomak gives a short spoken tour, as a swarm that moves over
   the page. Otherwise a classic site. Shared by link only. The frame
   (nav, main) is in (site)/layout.tsx. */
export const metadata: Metadata = {
  title: "Sagomak: tour version",
  description: STUDIO_DESCRIPTION,
  robots: { index: false, follow: false },
  metadataBase: new URL(SITE_URL),
};

export default function TourLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell trail={false} look="sketch">{children}</SiteShell>;
}
