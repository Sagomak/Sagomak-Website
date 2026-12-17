import type { Metadata } from "next";
import { LegalDoc } from "@/components/tour/LegalDoc";
import { noindex } from "@/lib/version-meta";

export const metadata: Metadata = noindex({ title: "Terms of Use | Sagomak" });

/* Structure only: these are commitments only the studio can make
   (TODO-CONTENUTI.md). */
export default function TermsPage() {
  return (
    <LegalDoc
      eyebrow="legal"
      title="Terms of Use"
      lede="The terms for using this website and Sagomak's apps."
      sections={[
        { id: "scope", title: "Scope", todo: ["what these terms cover: the website, the apps, or both"] },
        { id: "licence", title: "Licence to use the apps", todo: ["what the user is granted, and on what terms", "Apple's standard licence (EULA) where it applies"] },
        { id: "use", title: "Acceptable use", todo: ["what is not allowed"] },
        {
          id: "subscriptions",
          title: "Purchases and subscriptions",
          todo: ["subscription and refund terms", "how App Store purchases and Apple's refund process interact with these"],
        },
        { id: "ip", title: "Intellectual property", todo: ["ownership of the apps, names, drawings and content"] },
        { id: "liability", title: "Limitation of liability", todo: ["limits of the studio's liability"] },
        { id: "law", title: "Governing law", todo: ["applicable law and jurisdiction"] },
      ]}
    />
  );
}
