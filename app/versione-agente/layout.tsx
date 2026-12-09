import type { Metadata } from "next";
import { AgentProvider } from "@/components/chat/AgentProvider";
import { AgentStage } from "@/components/chat/AgentStage";
import { Nav } from "@/components/Nav";
import { SiteShell } from "@/components/SiteShell";
import { SITE_URL, STUDIO_DESCRIPTION } from "@/lib/site";

/* Concept: Sagomak as a chat that runs the site. Shared by link only. */
export const metadata: Metadata = {
  title: "Sagomak: agent version",
  description: STUDIO_DESCRIPTION,
  robots: { index: false, follow: false },
  metadataBase: new URL(SITE_URL),
};

export default function AgentLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell>
      {/* Sagomak runs the site: the conversation is the stage, and every
          page opens over it as a sheet. */}
      <AgentProvider>
        <Nav agent />
        <AgentStage>{children}</AgentStage>
      </AgentProvider>
    </SiteShell>
  );
}
