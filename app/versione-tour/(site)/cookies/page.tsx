import type { Metadata } from "next";
import { LegalDoc } from "@/components/tour/LegalDoc";
import { hidden } from "@/lib/version-meta";

export const metadata: Metadata = hidden({ title: "Cookies | Sagomak" });

/* What the site actually stores, from the code: the theme choice in
   localStorage, and Vercel Web Analytics, which sets no cookies. To be
   confirmed by the studio before publishing (TODO-CONTENUTI.md). */
export default function CookiesPage() {
  return (
    <LegalDoc
      eyebrow="legal"
      title="Cookies"
      lede="What this website stores on your device, and why there is no cookie banner."
      sections={[
        {
          id: "short",
          title: "In short",
          body: (
            <p>
              This site sets no advertising or tracking cookies. It remembers one choice of yours, light or dark
              theme, in your browser&apos;s local storage, and counts visits with a privacy-friendly tool that does
              not use cookies.
            </p>
          ),
        },
        {
          id: "stored",
          title: "What we store",
          body: (
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-ink">Theme preference</strong>: light or dark, kept in local storage so the
                site opens the way you left it. You can clear it from your browser at any time.
              </li>
              <li>
                <strong className="text-ink">Visit statistics</strong>: Vercel Web Analytics counts page views in
                aggregate, without cookies and without identifying you.
              </li>
            </ul>
          ),
        },
        { id: "review", title: "Review", todo: ["confirm with the studio before publishing", "date of the last review"] },
      ]}
    />
  );
}
