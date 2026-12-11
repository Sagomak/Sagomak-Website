import type { Metadata } from "next";
import Link from "@/components/VLink";
import { HandArrow, HandNote, Mark } from "@/components/sketch/Hand";
import { PageHero } from "@/components/tour/PageHero";
import { CharacterSelect, type Character } from "@/components/tour/CharacterSelect";
import { SimpleAppLoop } from "@/components/tour/SimpleAppLoop";
import { suites } from "@/lib/products";
import { hidden } from "@/lib/version-meta";

export const metadata: Metadata = hidden({
  title: "About | Sagomak",
  description:
    "Sagomak is a studio of five people, developing the next generation of human-to-machine interaction software.",
});

/* The five founders. Only the initials are known for sure; names and
   the playful powers and stats are placeholders until the studio
   provides them (see TODO-CONTENUTI.md). */
const TEAM: Character[] = [
  { initials: "LF", name: "Leonardo Ferhati", power: "Turns napkins into apps", stats: [["ideas", 5], ["coffee", 4], ["patience", 3]] },
  { initials: "DF", name: "", power: "Hears what you did not say", stats: [["ideas", 4], ["coffee", 3], ["patience", 5]] },
  { initials: "LC", name: "", power: "Removes one more button", stats: [["ideas", 3], ["coffee", 5], ["patience", 4]] },
  { initials: "GR", name: "", power: "Fixes it before you notice", stats: [["ideas", 4], ["coffee", 5], ["patience", 2]] },
  { initials: "LB", name: "", power: "Makes the machine polite", stats: [["ideas", 3], ["coffee", 2], ["patience", 5]] },
];

/* How an app comes to be, in the studio's own order. */
const STEPS = [
  { n: "01", title: "Notice", text: "A small friction in someone's day, written down before it is forgotten." },
  { n: "02", title: "Sketch", text: "On paper first. If it cannot be drawn simply, it is not simple yet." },
  { n: "03", title: "Build", text: "Native iPhone code, with the machine doing the heavy lifting quietly." },
  { n: "04", title: "Refine", text: "We use it every day, and cut whatever we stop needing." },
];

const PRINCIPLES = [
  {
    title: "Draw it first",
    text: "Every app starts as a sketch on paper. If it cannot be drawn simply, it is not simple enough to build.",
  },
  {
    title: "Quiet technology",
    text: "The machine should do the heavy lifting without asking for attention. You see the result, not the effort.",
  },
  {
    title: "Made to last",
    text: "We build apps we use every day ourselves, and we keep them small enough to look after for years.",
  },
];

export default function AboutPage() {
  const apps = suites.reduce((n, s) => n + s.products.length, 0);
  const facts = [
    { n: "5", label: "founders" },
    { n: String(suites.length), label: "product suites" },
    { n: String(apps), label: "iPhone apps" },
  ];

  return (
    <main className="relative z-10">
      <div id="main" tabIndex={-1} className="outline-none" />
      <PageHero
        eyebrow="who we are"
        title={
          <>
            Five people. One studio. iPhone apps with a <Mark kind="circle">clear</Mark> point of view.
          </>
        }
        lede="We are Sagomak, developing the next generation of human-to-machine interaction software: apps that follow how people think, instead of asking them to learn."
        note="hello from all of us"
      />

      {/* The numbers, from the catalogue itself. */}
      <section aria-label="The studio in numbers" className="mx-auto max-w-7xl px-6 md:px-10">
        <dl className="grid grid-cols-3 gap-3 sm:gap-6">
          {facts.map((f) => (
            <div key={f.label} data-sketch="soft" className="relative rounded-[20px] border border-rule bg-surface p-4 sm:p-7">
              <dt className="sr-only">{f.label}</dt>
              <dd>
                <span className="block font-serif text-4xl font-bold text-ink sm:text-6xl">{f.n}</span>
                <span aria-hidden className="mt-1 block font-hand text-base text-[color:var(--sk-note)] sm:text-xl">
                  {f.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* What every app is for, and a loop that shows it. */}
      <section aria-labelledby="goal-title" className="mx-auto max-w-7xl px-6 pt-20 md:px-10 md:pt-28">
        <div className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16">
          <div>
            <p className="label-mono mb-3">what we are after</p>
            <h2 id="goal-title" className="section-title">
              One press. The app does <Mark>the rest</Mark>.
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink">
              Every app we make has the same goal: use artificial intelligence to take the work off your hands, so what stays on
              screen is as simple as it can be. A few clear buttons, nothing to study, no settings to learn.
            </p>
            <p className="mt-4 max-w-xl leading-relaxed text-muted">
              The intelligence works behind the scenes. It reads the context, makes the small decisions you
              would rather skip, and tells you when it is done. You keep the choice; the app does the chores.
            </p>
            <HandNote on="view" arrow className="mt-6 hidden -rotate-3 md:inline-flex">
              like this
            </HandNote>
          </div>
          <div className="mx-auto w-full max-w-[260px] md:max-w-[340px]">
            <SimpleAppLoop className="h-auto w-full" />
          </div>
        </div>
      </section>

      {/* The founders. */}
      <section aria-labelledby="team-title" className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
        <div className="section-rule">
          <div>
            <p className="label-mono mb-1">the team</p>
            <h2 id="team-title" className="section-title">
              The founders
            </h2>
          </div>
        </div>
        <CharacterSelect cast={TEAM} />
      </section>

      {/* Method: from a note on paper to an app on the phone. */}
      <section aria-labelledby="method-title" className="relative overflow-hidden border-y border-rule bg-canvas/60 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="section-rule">
            <div>
              <p className="label-mono mb-1">How we work</p>
              <h2 id="method-title" className="section-title">
                From a pencil line to your <Mark>pocket</Mark>.
              </h2>
            </div>
          </div>
          <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
            {/* The path between the steps, drawn by hand on wide screens. */}
            <svg
              aria-hidden
              viewBox="0 0 1000 40"
              preserveAspectRatio="none"
              className="method-path sk-draw pointer-events-none absolute left-[6%] right-[6%] top-[1.35rem] hidden h-8 md:block"
            >
              <path d="M0 20 C 120 6, 200 34, 330 18 S 540 6, 660 22 S 880 32, 1000 16" />
            </svg>
            {STEPS.map((s) => (
              <li key={s.n} className="relative">
                <span
                  data-sketch="pill"
                  className="relative grid size-12 place-items-center rounded-full border-2 border-ink bg-canvas font-hand text-xl text-ink"
                >
                  {s.n}
                </span>
                <h3 className="mt-5 font-serif text-2xl font-bold text-ink">{s.title}</h3>
                <p className="mt-2 max-w-[17rem] leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* What the studio holds to. */}
      <section aria-labelledby="principles-title" className="border-b border-rule py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="section-rule">
            <div>
              <p className="label-mono mb-1">what we hold to</p>
              <h2 id="principles-title" className="section-title">
                Three rules we <Mark>do not break</Mark>
              </h2>
            </div>
          </div>
          <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
            {PRINCIPLES.map((p, i) => (
              <li key={p.title}>
                <span aria-hidden className="font-hand text-5xl text-[color:var(--sk-note)]">
                  {i + 1}.
                </span>
                <h3 className="mt-3 font-serif text-2xl font-bold text-ink">{p.title}</h3>
                <p className="mt-3 max-w-sm leading-relaxed text-muted">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Where to go next. */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-24">
        <div className="grid gap-6 md:grid-cols-2">
          <Link href="/suites" data-sketch="card" className="group relative block rounded-[22px] border border-rule bg-surface p-7 md:p-9">
            <HandNote arrow className="absolute -top-4 right-6 rotate-[-3deg]">
              take a look
            </HandNote>
            <p className="label-mono">the work</p>
            <p className="mt-2 font-serif text-3xl font-bold text-ink">See the suites</p>
            <p className="mt-2 text-muted">Four families of focused iPhone apps.</p>
            <span className="link-arrow mt-4">
              Open <HandArrow className="[&_path]:![stroke-dashoffset:0]" />
            </span>
          </Link>
          <Link href="/blog" data-sketch="card" className="group relative block rounded-[22px] border border-rule bg-surface p-7 md:p-9">
            <HandNote arrow className="absolute -top-4 right-6 rotate-[-3deg]">
              read along
            </HandNote>
            <p className="label-mono">the notes</p>
            <p className="mt-2 font-serif text-3xl font-bold text-ink">Read the journal</p>
            <p className="mt-2 text-muted">How we think, one series per suite.</p>
            <span className="link-arrow mt-4">
              Open <HandArrow className="[&_path]:![stroke-dashoffset:0]" />
            </span>
          </Link>
        </div>
      </section>
    </main>
  );
}
