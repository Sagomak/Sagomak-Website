import type { Metadata } from "next";

import { About } from "@/components/About";

export const metadata: Metadata = {
  title: "About | Sagomak",
  description:
    "Sagomak is a studio of five people, developing the next generation of human-to-machine interaction software.",
  alternates: { canonical: "/about" },
};

/* The About section that used to close the home page, moved here unchanged
   when the home page became the apps wheel. The top padding clears the fixed
   nav. */
export default function AboutPage() {
  return (
    <main className="relative z-10">
      <div id="main" tabIndex={-1} className="outline-none" />
      <div className="pt-[var(--nav-h)]">
        <About />
      </div>
    </main>
  );
}
