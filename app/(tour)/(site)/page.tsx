import type { Metadata } from "next";
import Link from "@/components/VLink";
import { PostGrid } from "@/components/PostCard";
import { SuiteCards } from "@/components/SuiteCards";
import { HandArrow, HandNote, Mark } from "@/components/sketch/Hand";
import { AppSlider } from "@/components/tour/AppSlider";
import { TourStart } from "@/components/tour/TourProvider";
import { getLatestPosts } from "@/lib/posts";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const PILLARS = [
  { title: "A new interaction", text: "Software that follows how people think, instead of asking them to learn it." },
  { title: "Simpler apps", text: "Fewer steps between you and what you came to do." },
  { title: "Real problems", text: "Every app starts from something that gets in the way of someone's day." },
];

/**
 * Tour version, home. A classic page (studio, mission, every app,
 * the four suites, the journal) with Sagomak on top: a sphere of
 * particles that, on request, gives a short spoken tour and flies over
 * what it is talking about. The hand-drawn layer (see DESIGN.md) is the
 * human half of the brand: notes in the margin, marked words, drawn cards.
 */
export default function TourHome() {
  /* Four on phones, two rows of two; three in a row on wide screens. */
  const posts = getLatestPosts(4);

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
      <section id="tour-mission" className="mx-auto max-w-7xl scroll-mt-24 px-6 pb-20 pt-8 md:px-10 md:pb-28 md:pt-16">
        <p className="label-mono mb-3">Our mission</p>
        <h2
          id="tour-mission-title"
          className="max-w-3xl text-balance font-serif text-[2rem] font-bold leading-[1.12] tracking-[-0.02em] text-ink md:text-[3.25rem]"
        >
          A new way for people and machines to <Mark kind="circle">talk</Mark> to each other.
        </h2>
        <div id="tour-pillars" className="mt-10 grid gap-3 md:mt-14 md:grid-cols-3 md:gap-6">
          {PILLARS.map((p) => (
            <div key={p.title} data-sketch="soft" className="relative rounded-[22px] border border-rule bg-surface px-5 py-4 md:p-7">
              <h3 className="font-hand text-[1.6rem] leading-tight text-[color:var(--sk-note)] md:text-3xl">{p.title}</h3>
              <p className="mt-1 text-[15px] leading-snug text-muted md:mt-2 md:text-base md:leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Every app, in a row that slides. The tour points at two of them. */}
      <section className="mx-auto max-w-7xl px-6 pb-12 md:px-10">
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
          <div className="pb-1.5 pr-1.5 lg:[&_.grid>*:nth-child(4)]:hidden">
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
