import type { Metadata } from "next";

import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Minigames | Sagomak",
  description: "Small games from the Sagomak studio, playable in the browser.",
  alternates: { canonical: "/minigames" },
};

/* The Minigames tab. A placeholder until the first game lands: same
   section header as /suites, then a short note. */
export default function MinigamesPage() {
  return (
    <main className="relative z-10">
      <Nav />
      <div id="main" tabIndex={-1} className="outline-none" />
      <div className="pt-[var(--nav-h)]">
        <section
          aria-labelledby="minigames-heading"
          className="relative bg-canvas py-24 md:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 md:px-10">
            <Reveal>
              <div className="section-rule">
                <div>
                  <p className="label-mono mb-1">Play</p>
                  <h1 id="minigames-heading" className="section-title">
                    Minigames
                  </h1>
                </div>
              </div>
              <p className="-mt-6 max-w-2xl text-lg leading-relaxed text-muted">
                Small games from the studio, playable right here in the
                browser. The first ones are on their way.
              </p>
            </Reveal>
          </div>
        </section>
      </div>
      <Footer contact={false} />
    </main>
  );
}
