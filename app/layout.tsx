import type { Metadata } from "next";
import { DM_Mono, DM_Sans, Playfair_Display } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AgentationToolbar } from "@/components/AgentationToolbar";
import { CursorTrail } from "@/components/CursorTrail";
import { JsonLd } from "@/components/JsonLd";
import { organizationSchema } from "@/lib/schema";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400", "600", "700"],
  display: "swap",
});

/* Labels and counters, as on version 1 of leonardoferhati.com. DM Mono needs
   explicit weights. */
const mono = DM_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sagomak: An independent iOS studio",
  description:
    "Sagomak is an independent iOS studio. We design and build focused, beautifully crafted iPhone apps, composed into purposeful product suites.",
  openGraph: {
    title: SITE_NAME,
    description:
      "An iOS studio building focused apps, composed into purposeful suites.",
    type: "website",
    url: SITE_URL,
  },
  /* Every route now has a generated 1200x630, so the large card is the right
     default rather than something posts opt into. */
  twitter: {
    card: "summary_large_image",
  },
  metadataBase: new URL(SITE_URL),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-canvas text-ink font-sans antialiased">
        {/* Studio identity, on every page. Kept to what is verifiable: name,
            url, logo, description, LinkedIn. No legal entity, address or
            founding date — see lib/schema.ts. */}
        <JsonLd data={organizationSchema()} />
        {children}
        {/* Vercel Web Analytics. Cookieless and no cross-site tracking, so
            there is nothing here for a consent banner to gate. The import is
            the App Router path: "@vercel/analytics/react" is the older one
            and warns. */}
        <CursorTrail />
        <Analytics />
        <AgentationToolbar />
      </body>
    </html>
  );
}
