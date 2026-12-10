import Image from "next/image";
import Link from "@/components/VLink";
import { SuiteCards } from "@/components/SuiteCards";
import { AppSlider } from "@/components/tour/AppSlider";
import { TourProvider, TourStart } from "@/components/tour/TourProvider";
import { suites } from "@/lib/products";

/* The two apps the tour talks about. */
const FEATURED = ["mysellingmate", "mygrowth"].map((slug) => {
  const suite = suites.find((s) => s.products.some((p) => p.slug === slug))!;
  return { suite, app: suite.products.find((p) => p.slug === slug)! };
});

const PILLARS = [
  { title: "A new interaction", text: "Software that follows how people think, instead of asking them to learn it." },
  { title: "Simpler apps", text: "Fewer steps between you and what you came to do." },
  { title: "Real problems", text: "Every app starts from something that gets in the way of someone's day." },
];

/**
 * Tour version, home. A classic page (studio, mission, two apps, the four
 * suites) with Sagomak on top: a sphere of particles that, on request,
 * gives a short spoken tour and flies over what it is talking about.
 */
export default function TourHome() {
  return (
    <TourProvider>
      <section className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center px-6 py-16 text-center">
        <div id="tour-orb" aria-hidden className="size-[min(64vw,300px)]" />
        <p className="label-mono mt-8">Sagomak</p>
        <h1 className="mt-3 max-w-2xl font-serif text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-ink md:text-5xl">
          The next generation of human-to-machine interaction.
        </h1>
        <p className="mt-4 text-sm text-muted">A spoken tour, about 35 seconds. Sound on.</p>
        <TourStart />
      </section>

      <section id="tour-mission" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 md:px-10 md:py-28">
        <p className="label-mono mb-3">Our mission</p>
        <h2
          id="tour-mission-title"
          className="max-w-3xl font-serif text-[2rem] font-bold leading-[1.12] tracking-[-0.02em] text-ink md:text-[3.25rem]"
        >
          A new way for people and machines to talk to each other.
        </h2>
        <div id="tour-pillars" className="mt-14 grid gap-5 md:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.title} className="rounded-[24px] border border-rule bg-surface p-6">
              <h3 className="font-sans text-lg font-semibold text-ink">{p.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-20 md:px-10 md:pb-28">
        <p className="label-mono mb-6">Two of our apps</p>
        <div className="grid gap-6 md:grid-cols-2">
          {FEATURED.map(({ suite, app }) => (
            <article
              key={app.slug}
              id={`tour-app-${app.slug}`}
              className="flex flex-col rounded-[28px] border border-rule bg-surface p-7 md:p-8"
            >
              <div className="flex items-center gap-4">
                <Image src={app.iconSrc} alt="" width={64} height={64} className="size-16 rounded-[18px]" />
                <div>
                  <h3 className="font-serif text-2xl font-bold text-ink">{app.name}</h3>
                  <p className="label-mono mt-1">{suite.name}</p>
                </div>
              </div>
              <p className="mt-6 text-lg leading-relaxed text-ink">{app.tagline}</p>
              <Link href={`/suites/${suite.id}`} className="link-arrow mt-6 self-start">
                See {suite.name}
              </Link>
            </article>
          ))}
        </div>
        <AppSlider />
      </section>

      <SuiteCards />
    </TourProvider>
  );
}
