import type { Metadata } from "next";

import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Contact | Sagomak",
  description:
    "Write to the Sagomak studio, follow us, find every app by suite, and the legal notes.",
  alternates: { canonical: "/contact" },
};

/* What used to close every page: the contact card, the links, the apps by
   suite and the fine print. Pages opened in Sagomak's sheet show only
   themselves, so all of this lives here, one tab in the header. */
export default function ContactPage() {
  return (
    <main className="relative z-10">
      <div id="main" tabIndex={-1} className="outline-none" />
      <div className="pt-[var(--nav-h)]">
        <section aria-labelledby="contact-heading" className="relative bg-canvas pb-10 pt-12 md:pb-12 md:pt-14">
          <div className="mx-auto max-w-7xl px-6 md:px-10">
            <div className="section-rule">
              <div>
                <p className="label-mono mb-1">Studio</p>
                <h1 id="contact-heading" className="section-title">
                  Contact
                </h1>
              </div>
            </div>
            <p className="-mt-6 max-w-2xl text-lg leading-relaxed text-muted">
              Write to us, follow the studio, or find any of our apps.
            </p>
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
}
