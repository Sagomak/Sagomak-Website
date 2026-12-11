import type { Metadata } from "next";
import { LegalDoc } from "@/components/tour/LegalDoc";
import { hidden } from "@/lib/version-meta";

export const metadata: Metadata = hidden({ title: "Privacy Policy | Sagomak" });

/* Structure only: the wording depends on what each app actually collects,
   which is not knowable from this repository (TODO-CONTENUTI.md). */
export default function PrivacyPage() {
  return (
    <LegalDoc
      eyebrow="legal"
      title="Privacy Policy"
      lede="How Sagomak and its apps handle your data: what is collected, where it goes, and the rights you have over it."
      sections={[
        {
          id: "who",
          title: "Who we are",
          todo: ["the legal entity responsible for the data (controller)", "a contact address for privacy requests"],
        },
        {
          id: "collect",
          title: "What each app collects",
          todo: [
            "per app: MyGrowth, MyVisionLab, MyDarkMotivation, MyLooper, MyTwinLens, MyMoodLab, MyYahtzee, MySellingMate and the others",
            "what stays on the device and what, if anything, leaves it",
          ],
        },
        {
          id: "website",
          title: "This website",
          todo: [
            "Vercel Web Analytics: cookieless, aggregated visits",
            "server logs kept by the hosting provider",
          ],
        },
        {
          id: "third",
          title: "Third parties",
          todo: ["SDKs in use (RevenueCat, analytics, crash reporting) and what each receives", "Apple's role for App Store purchases"],
        },
        { id: "retention", title: "How long we keep it", todo: ["retention periods for each kind of data"] },
        {
          id: "rights",
          title: "Your rights",
          todo: ["access, rectification, erasure, portability, objection (GDPR)", "how to exercise them and the right to complain to a supervisory authority"],
        },
        { id: "changes", title: "Changes to this policy", todo: ["how updates are announced and dated"] },
      ]}
    />
  );
}
