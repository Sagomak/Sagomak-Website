import { Analytics } from "@vercel/analytics/next";
import type { ReactNode } from "react";
import { mono, sans, serif } from "@/app/fonts";
import { AgentationToolbar } from "@/components/AgentationToolbar";
import { CursorTrail } from "@/components/CursorTrail";
import { JsonLd } from "@/components/JsonLd";
import { THEME_SCRIPT } from "@/components/theme";
import { organizationSchema } from "@/lib/schema";
import "@/app/globals.css";

/**
 * The <html> every version of the site shares: fonts, theme before first
 * paint, studio identity, analytics. Each version (the front page on "/",
 * each concept under "/versione-...") is its own root layout around this.
 */
/** `trail`: the line that follows the cursor. Off where something else
    already does that, like the tour version's swarm. */
export function SiteShell({ children, trail = true }: { children: ReactNode; trail?: boolean }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${mono.variable}`}
      /* The theme script sets data-theme before React hydrates. */
      suppressHydrationWarning
    >
      <head>
        {/* Light or dark before first paint: the saved choice, else the
            system preference. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-canvas text-ink font-sans antialiased">
        {/* Studio identity, on every page. Kept to what is verifiable: name,
            url, logo, description, LinkedIn. No legal entity, address or
            founding date — see lib/schema.ts. */}
        <JsonLd data={organizationSchema()} />
        {children}
        {/* Vercel Web Analytics: cookieless, nothing for a consent banner
            to gate. */}
        {trail && <CursorTrail />}
        <Analytics />
        <AgentationToolbar />
      </body>
    </html>
  );
}
