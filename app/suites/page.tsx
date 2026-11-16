import type { Metadata } from "next";

import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { Suites } from "@/components/Suites";

export const metadata: Metadata = {
  title: "Suites | Sagomak",
  description:
    "Sagomak's focused iPhone apps, composed into purposeful product suites.",
  alternates: { canonical: "/suites" },
};

export default function SuitesPage() {
  return (
    <main className="relative z-10">
      <Nav />
      <div id="main" tabIndex={-1} className="outline-none" />
      <div className="pt-[var(--nav-h)]">
        <Suites as="h1" />
      </div>
      <Footer contact={false} />
    </main>
  );
}
