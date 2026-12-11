import Image from "next/image";
import Link from "@/components/VLink";
import { PostGrid } from "@/components/PostCard";
import { SuiteCards } from "@/components/SuiteCards";
import { HandArrow, HandNote, Mark } from "@/components/sketch/Hand";
import { AppSlider } from "@/components/tour/AppSlider";
import { TourStart } from "@/components/tour/TourProvider";
import { getLatestPosts } from "@/lib/posts";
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
 * Tour version, home. A classic page (studio, mission, two apps,
 * the four suites, the journal) with Sagomak on top: a sphere of
 * particles that, on request, gives a short spoken tour and flies over
 * what it is talking about. The hand-drawn layer (see DESIGN.md) is the
 * human half of the brand: notes in the margin, marked words, drawn cards.
 */
export default function TourHome() {
  const posts = getLatestPosts(3);

  return (
    <main className="relative z-10 pt-16">
      <div id="main" tabIndex={-1} className="outline-none" />

      {/* Hero: Sagomak itself, and the way into the tour. */}
      <section className="relative flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center px-6 py-16 text-center">
        <div className="relative">
          <div id="tour-orb" aria-hidden className="size-[min(64vw,300px)]" />
          <HandNote on="view" arrow className="absolute -right-40 top-16 hidden -rotate-6 flex-row-reverse md:inline-flex [&_.hand-arrow]:-scale-x-100">
            it talks, too
          </HandNote>
        </div>
        <p className="label-mono mt-8">hi, we are Sagomak</p>
        <h1 className="mt-3 max-w-2xl text-balance font-serif text-[2.1rem] font-bold leading-[1.1] tracking-[-0.02em] text-ink md:text-[3.4rem]">
          A new generation of <Mark>intelligent</Mark> apps.
        </h1>
        <p className="mt-5 text-sm text-muted">A spoken tour, about 35 seconds. Sound on.</p>
        <TourStart />
      </section>

      {/* Mission. */}
      <section id="tour-mission" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 md:px-10 md:py-28">
        <p className="label-mono mb-3">Our mission</p>
        <h2
          id="tour-mission-title"
          className="max-w-3xl text-balance font-serif text-[2rem] font-bold leading-[1.12] tracking-[-0.02em] text-ink md:text-[3.25rem]"
        >
          A new way for people and machines to <Mark kind="circle">talk</Mark> to each other.
        </h2>
        <div id="tour-pillars" className="mt-14 grid gap-6 md:grid-cols-3">
          {PILLARS.map((p, i) => (
            <div key={p.title} data-sketch="soft" className="relative rounded-[22px] border border-rule bg-surface p-6 md:p-7">
              <span aria-hidden className="font-hand text-2xl text-[color:var(--sk-note)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 font-sans text-lg font-semibold text-ink">{p.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Two apps, the ones the tour presents. */}
      <section className="mx-auto max-w-7xl px-6 pb-12 pt-20 md:px-10 md:pt-28">
        <p className="label-mono mb-6">Two of our apps</p>
        <div className="grid gap-8 md:grid-cols-2">
          {FEATURED.map(({ suite, app }) => (
            <article
              key={app.slug}
              id={`tour-app-${app.slug}`}
              data-sketch="card"
              className="group relative flex flex-col rounded-[24px] border border-rule bg-surface p-7 md:p-8"
            >
              <HandNote arrow className="absolute -top-4 right-6 rotate-[-3deg]">
                meet the suite
              </HandNote>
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
                <HandArrow className="text-current [&_path]:![stroke-dashoffset:0]" />
              </Link>
            </article>
          ))}
        </div>
        <AppSlider />
      </section>

      <SuiteCards />

      {/* The journal: the three latest notes from the studio. */}
      {posts.length > 0 && (
        <section aria-labelledby="journal-title" className="mx-auto max-w-7xl px-6 pb-20 md:px-10 md:pb-28">
          <div className="section-rule">
            <div>
              <p className="label-mono mb-1">From the journal</p>
              <h2 id="journal-title" className="section-title">
                Notes from the studio
              </h2>
            </div>
          </div>
          <div className="pb-1.5 pr-1.5">
            <PostGrid posts={posts} />
          </div>
          <Link href="/blog" className="link-arrow mt-8">
            All the notes
            <HandArrow className="text-current [&_path]:![stroke-dashoffset:0]" />
          </Link>
        </section>
      )}
    </main>
  );
}
