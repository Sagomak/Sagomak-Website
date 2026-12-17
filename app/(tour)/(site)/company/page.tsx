import type { Metadata } from "next";
import { LegalDoc } from "@/components/tour/LegalDoc";
import { CONTACT_EMAIL } from "@/lib/site";
import { noindex } from "@/lib/version-meta";

export const metadata: Metadata = noindex({ title: "Company Details | Sagomak" });

/* Only the contact address is known. Stating a registration that does not
   exist would be a false claim (TODO-CONTENUTI.md). */
export default function CompanyPage() {
  return (
    <LegalDoc
      eyebrow="legal"
      title="Company details"
      lede="Who is behind Sagomak, formally."
      sections={[
        { id: "entity", title: "Legal entity", todo: ["registered name, and whether Sagomak is a registered company"] },
        { id: "address", title: "Registered address", todo: ["street, city, postcode, country"] },
        { id: "registration", title: "Registration and VAT", todo: ["company register number", "VAT number, if registered"] },
        {
          id: "contact",
          title: "Contact",
          body: (
            <p>
              For legal and business correspondence, write to{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-amber-deep underline underline-offset-4">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          ),
        },
      ]}
    />
  );
}
