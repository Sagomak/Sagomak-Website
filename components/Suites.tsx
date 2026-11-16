import { suites } from "@/lib/products";
import { ProductCard } from "./ProductCard";
import { Reveal } from "./Reveal";

/**
 * The suites, one row each: the suite's number, name and line on the left,
 * its apps on the right as ink cards.
 *
 * The header follows version 1 of leonardoferhati.com: a mono label in amber,
 * the title in Playfair, and a hairline running to the right edge. The home
 * page renders it under the hero with an h2; /suites renders it as the page's
 * h1.
 */
export function Suites({ as: Heading = "h2" }: { as?: "h1" | "h2" }) {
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

        <div className="relative border-b border-rule">
          {suites.map((suite, idx) => (
            <Suite
              key={suite.id}
              suite={suite}
              index={idx}
              total={suites.length}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Suite({
  suite,
  index,
  total,
}: {
  suite: (typeof import("@/lib/products").suites)[number];
  index: number;
  total: number;
}) {
  const idx = String(index + 1).padStart(2, "0");
  const tot = String(total).padStart(2, "0");

  return (
    <div className="grid grid-cols-1 gap-8 border-t border-rule py-12 md:py-14 lg:grid-cols-12 lg:gap-10">
      <Reveal className="lg:col-span-4">
        <span className="label-mono">
          {idx} / {tot}
        </span>
        <h3 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.02em] text-ink md:text-4xl">
          {suite.name}
        </h3>
        <p className="mt-3 max-w-sm font-sans leading-relaxed text-muted">
          {suite.description}
        </p>
      </Reveal>

      {/* pb/pr leave room for the cards' 6px hard shadow */}
      <div className="grid grid-cols-1 items-stretch gap-6 pb-1.5 pr-1.5 sm:grid-cols-2 lg:col-span-8">
        {suite.products.map((p, i) => (
          <Reveal key={p.name} delay={i * 80} className="h-full">
            <ProductCard product={p} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}
