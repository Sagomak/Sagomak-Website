import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { SITE_URL, STUDIO_DESCRIPTION } from "@/lib/site";

/* Concept: Sagomak as a chat that runs the site. Shared by link only.
   The frame (agent, nav, stage) is in (site)/layout.tsx. */
export const metadata: Metadata = {
  title: "Sagomak: agent version",
  description: STUDIO_DESCRIPTION,
  robots: { index: false, follow: false },
  metadataBase: new URL(SITE_URL),
};

export default function AgentLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
