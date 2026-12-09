import Image from "next/image";
import Link from "@/components/VLink";

import { suitePath, suites } from "@/lib/products";
import { Reveal } from "./Reveal";
import { ArrowCircle } from "./ui/ArrowCircle";

/**
 * The four suites as ink cards, each opening its own page with the apps.
 * Used under the hero on the home page (h2) and as /suites (h1).
 */
export function SuiteCards({ as: Heading = "h2" }: { as?: "h1" | "h2" }) {

  return (
    <section
      id="suites"
      aria-labelledby="suites-heading"
      className="section-anchor relative bg-canvas pb-24 pt-12 md:pb-28 md:pt-14"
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
        <div className="grid grid-cols-1 items-stretch gap-6 pb-1.5 pr-1.5 sm:grid-cols-2 lg:grid-cols-4 sheet-grid-4">
          {suites.map((suite, index) => {
            const count = suite.products.length;
            return (
              <Reveal key={suite.id} delay={index * 80} className="h-full">
                <Link
                  href={suitePath(suite)}
                  className="card-ink group flex h-full flex-col p-6"
                  aria-label={`${suite.name}: ${suite.description} ${count} ${count === 1 ? "app" : "apps"}.`}
                >
                  <h3 className="font-serif text-2xl font-semibold leading-tight text-ink">
                    {suite.name}
                  </h3>

                  {/* Hand-drawn sketch for the suite: navy ink contour,
                      amber nodes. Decorative; the name and line say it. */}
                  <Image
                    src={`/illustrations/suite-${suite.id}.svg`}
                    alt=""
                    width={240}
                    height={160}
                    className="mt-4 h-auto w-full dark:hidden"
                  />
                  {/* The same sketch in parchment ink for the dark theme. */}
                  <Image
                    src={`/illustrations/suite-${suite.id}-dark.svg`}
                    alt=""
                    width={240}
                    height={160}
                    className="mt-4 hidden h-auto w-full dark:block"
                  />

                  <p className="mt-5 flex-grow text-[0.9375rem] leading-relaxed text-muted">
                    {suite.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-rule pt-4">
                    <span className="font-mono text-xs text-muted">Sagomak</span>
                    <span className="inline-flex items-center gap-2 text-[0.9375rem] font-medium text-amber-deep">
                      Explore
                      <ArrowCircle className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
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
