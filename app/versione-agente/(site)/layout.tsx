import { AgentProvider } from "@/components/chat/AgentProvider";
import { AgentStage } from "@/components/chat/AgentStage";
import { Nav } from "@/components/Nav";

/* The agent version's frame: Sagomak runs the site, the conversation is
   the stage, and every page opens over it as a sheet. Kept out of the
   root layout on purpose: interactive pieces placed straight in a root
   layout made React reject the page the server sent on a first visit. */
export default function AgentFrame({ children }: { children: React.ReactNode }) {
  return (
    <AgentProvider>
      <Nav agent />
      <AgentStage>{children}</AgentStage>
    </AgentProvider>
  );
}
