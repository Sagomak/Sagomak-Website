import Link from "@/components/VLink";

import { suitePath, suites } from "@/lib/products";
import { Reveal } from "./Reveal";
import { SuiteSketch } from "./SuiteSketch";
import { HandNote } from "./sketch/Hand";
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
          <p className="-mt-6 mb-6 max-w-2xl text-[0.95rem] leading-relaxed text-muted sm:mb-12 sm:text-lg">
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
                  data-sketch="folder"
                  className="card-ink group relative flex h-full flex-col p-3.5 sm:p-6"
                  aria-label={`${suite.name}: ${suite.description} ${count} ${count === 1 ? "app" : "apps"}.`}
                >
                  {/* Written on the folder's tab in the sketch look. */}
                  <span aria-hidden className="folder-tab-label">
                    suite {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-serif text-[0.95rem] font-semibold leading-tight text-ink sm:text-2xl">
                    {suite.name}
                  </h3>

                  <SuiteSketch
                    id={suite.id}
                    className="mb-1 mr-7 mt-3 h-[46px] w-auto self-center sm:mx-auto sm:mt-4 sm:h-auto sm:w-full"
                  />

                  <p className="mt-5 hidden flex-grow text-[0.9375rem] leading-relaxed text-muted sm:block">
                    {suite.description}
                  </p>

                  {/* From a tablet up: the studio line and the way in. With a
                      mouse, in the sketch look, the link gives way to the
                      handwritten note, which only appears on hover. */}
                  <div className="mt-6 hidden min-h-[2.75rem] items-center justify-between border-t border-rule pt-4 sm:flex">
                    <span className="font-mono text-xs text-muted">Sagomak</span>
                    <span className="suite-explore inline-flex items-center gap-2 text-[0.9375rem] font-medium text-amber-deep">
                      Explore
                      <ArrowCircle className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
                    </span>
                    <HandNote arrow className="rotate-[-3deg] text-xl">
                      explore
                    </HandNote>
                  </div>

                  {/* On a phone, a small way in at the corner. */}
                  <span aria-hidden className="absolute bottom-3 right-3 scale-90 text-amber-deep sm:hidden">
                    <ArrowCircle />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
