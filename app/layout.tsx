import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { AgentationToolbar } from "@/components/AgentationToolbar";
import { CursorTrail } from "@/components/CursorTrail";
import { JsonLd } from "@/components/JsonLd";
import { THEME_SCRIPT } from "@/components/theme";
import { organizationSchema } from "@/lib/schema";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

/* The three faces ship with the site (app/fonts, Latin, SIL OFL 1.1 via
   Fontsource) rather than being downloaded from Google Fonts at build time:
   Turbopack in Next 16.2 could not resolve the downloaded Playfair Display
   files on Vercel, and a file in the repo cannot fail that way. */
const sans = localFont({
  src: [
    { path: "./fonts/dm-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/dm-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/dm-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/dm-sans-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});

const serif = localFont({
  src: [
    { path: "./fonts/playfair-display-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/playfair-display-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/playfair-display-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/playfair-display-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-serif",
  display: "swap",
});

/* Labels and counters, as on version 1 of leonardoferhati.com. */
const mono = localFont({
  src: [
    { path: "./fonts/dm-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/dm-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-mono",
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
