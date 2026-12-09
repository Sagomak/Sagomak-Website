import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { SITE_NAME, SITE_URL, STUDIO_DESCRIPTION } from "@/lib/site";

/* The public front page, sagomak.com: the holding page as it was. */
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
  /* Every route now has a generated 1200x630, so the large card is the right
     default rather than something posts opt into. */
  twitter: {
    card: "summary_large_image",
  },
  metadataBase: new URL(SITE_URL),
};

export default function FacadeLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
