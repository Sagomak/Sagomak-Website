import type { Metadata } from "next";

import { SuiteCards } from "@/components/SuiteCards";

export const metadata: Metadata = {
  title: "Suites | Sagomak",
  description:
    "Sagomak's focused iPhone apps, composed into four product suites.",
  alternates: { canonical: "/suites" },
};

export default function SuitesPage() {
  return (
    <main className="relative z-10">
      <div id="main" tabIndex={-1} className="outline-none" />
      <div className="pt-[var(--nav-h)]">
        <SuiteCards as="h1" />
      </div>
    </main>
  );
}
