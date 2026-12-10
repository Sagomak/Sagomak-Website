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
          <p className="-mt-6 mb-8 max-w-2xl text-base leading-relaxed text-muted sm:mb-12 sm:text-lg">
            Each suite is a family of focused iPhone apps, linked by a shared
            point of view and made to last beyond a single moment.
          </p>
        </Reveal>

        {/* pb/pr leave room for the cards' 6px hard shadow. On a phone the
            four fit on one screen, two by two, as small cards: name,
            sketch and the way in (the line is in the label). Any more
            suites simply add rows. */}
        <div className="grid grid-cols-2 items-stretch gap-3 pb-1.5 pr-1.5 sm:gap-6 lg:grid-cols-4 sheet-grid-4">
          {suites.map((suite, index) => {
            const count = suite.products.length;
            return (
              <Reveal key={suite.id} delay={index * 80} className="h-full">
                <Link
                  href={suitePath(suite)}
                  className="card-ink group flex h-full flex-col p-4 sm:p-6"
                  aria-label={`${suite.name}: ${suite.description} ${count} ${count === 1 ? "app" : "apps"}.`}
                >
                  <h3 className="font-serif text-lg font-semibold leading-tight text-ink sm:text-2xl">
                    {suite.name}
                  </h3>

                  {/* Hand-drawn sketch for the suite: navy ink contour,
                      amber nodes. Decorative; the name and line say it. */}
                  <Image
                    src={`/illustrations/suite-${suite.id}.svg`}
                    alt=""
                    width={240}
                    height={160}
                    className="mx-auto mt-3 h-[60px] w-auto sm:mt-4 sm:h-auto sm:w-full dark:hidden"
                  />
                  {/* The same sketch in parchment ink for the dark theme. */}
                  <Image
                    src={`/illustrations/suite-${suite.id}-dark.svg`}
                    alt=""
                    width={240}
                    height={160}
                    className="mx-auto mt-3 hidden h-[60px] w-auto sm:mt-4 sm:h-auto sm:w-full dark:block"
                  />

                  <p className="mt-5 hidden flex-grow text-[0.9375rem] leading-relaxed text-muted sm:block">
                    {suite.description}
                  </p>

                  <div className="mt-auto flex items-center justify-end border-t border-rule pt-2.5 max-sm:mt-3 sm:mt-6 sm:justify-between sm:pt-4">
                    <span className="hidden font-mono text-xs text-muted sm:inline">Sagomak</span>
                    <span className="inline-flex items-center gap-2 text-sm font-medium text-amber-deep sm:text-[0.9375rem]">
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
