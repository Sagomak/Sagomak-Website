import Image from "next/image";
import Link from "next/link";

import { suitePath, suites } from "@/lib/products";
import { Reveal } from "./Reveal";

/**
 * The four suites as ink cards, each opening its own page with the apps.
 * Used under the hero on the home page (h2) and as /suites (h1).
 */
export function SuiteCards({ as: Heading = "h2" }: { as?: "h1" | "h2" }) {
  const total = String(suites.length).padStart(2, "0");

  return (
    <section
      id="suites"
      aria-labelledby="suites-heading"
      className="section-anchor relative bg-canvas py-24 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <Reveal>
          <div className="section-rule">
            <div>
              <p className="label-mono mb-1">Work</p>
              <Heading id="suites-heading" className="section-title">
                Product suites
              </Heading>
            </div>
          </div>
          <p className="-mt-6 mb-12 max-w-2xl text-lg leading-relaxed text-muted">
            Each suite is a family of focused iPhone apps, linked by a shared
            point of view and made to last beyond a single moment.
          </p>
        </Reveal>

        {/* pb/pr leave room for the cards' 6px hard shadow */}
        <div className="grid grid-cols-1 items-stretch gap-6 pb-1.5 pr-1.5 sm:grid-cols-2 lg:grid-cols-4">
          {suites.map((suite, index) => {
            const count = suite.products.length;
            return (
              <Reveal key={suite.id} delay={index * 80} className="h-full">
                <Link
                  href={suitePath(suite)}
                  className="card-ink group flex h-full flex-col p-6"
                  aria-label={`${suite.name}: ${suite.description} ${count} ${count === 1 ? "app" : "apps"}.`}
                >
                  <span className="label-mono">
                    {String(index + 1).padStart(2, "0")} / {total}
                  </span>

                  <div className="mt-5 flex -space-x-2" aria-hidden>
                    {suite.products.map((product) => (
                      <Image
                        key={product.slug}
                        src={product.iconSrc}
                        alt=""
                        width={48}
                        height={48}
                        className="size-12 rounded-[12px] border-2 border-ink bg-surface object-cover"
                      />
                    ))}
                  </div>

                  <h3 className="mt-5 font-serif text-2xl font-semibold leading-tight text-ink">
                    {suite.name}
                  </h3>
                  <p className="mt-2 flex-grow text-[0.9375rem] leading-relaxed text-muted">
                    {suite.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-rule pt-4">
                    <span className="font-mono text-xs text-muted">
                      {String(count).padStart(2, "0")} {count === 1 ? "app" : "apps"}
                    </span>
                    <span className="inline-flex items-center gap-2 text-[0.9375rem] font-medium text-amber-deep">
                      Explore
                      <span className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </span>
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
