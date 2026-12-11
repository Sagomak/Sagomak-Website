import type { Metadata } from "next";
import Link from "@/components/VLink";
import { HandNote, Mark } from "@/components/sketch/Hand";
import { PageHero } from "@/components/tour/PageHero";
import { hidden } from "@/lib/version-meta";

export const metadata: Metadata = hidden({
  title: "Minigames | Sagomak",
  description: "Small games from the Sagomak studio, playable in the browser.",
});

/* Three empty slots on the drawing board. No game exists yet: the titles
   are left as sketches on purpose (TODO-CONTENUTI.md). */
const SLOTS = ["Game 01", "Game 02", "Game 03"];

export default function MinigamesPage() {
  return (
    <main className="relative z-10">
      <div id="main" tabIndex={-1} className="outline-none" />
      <PageHero
        eyebrow="play"
        title={
          <>
            Small games, <Mark>right here</Mark> in the browser.
          </>
        }
        lede="A break between two tasks: short, light, made in the studio. The first ones are still on the drawing board."
        note="work in progress"
      />

      <section aria-label="Coming soon" className="mx-auto max-w-7xl px-6 pb-20 md:px-10 md:pb-28">
        <ul className="grid gap-6 sm:grid-cols-3">
          {SLOTS.map((s, i) => (
            <li
              key={s}
              data-sketch="card"
              className="group relative flex aspect-[4/3] flex-col justify-between rounded-[22px] border border-rule bg-surface p-6"
            >
              <span className="font-mono text-xs text-muted">{s}</span>
              <svg aria-hidden viewBox="0 0 120 70" className="minigame-doodle mx-auto h-20 w-auto text-ink">
                {i === 0 && (
                  <path d="M20 45c0-12 10-20 22-20h36c12 0 22 8 22 20s-8 18-16 14l-8-6H44l-8 6c-8 4-16-2-16-14zM38 36v12M32 42h12M80 38h0M88 46h0" />
                )}
                {i === 1 && <path d="M30 55V20h60v35zM30 20l30-12 30 12M48 55V38h24v17M42 28h0M78 28h0" />}
                {i === 2 && <path d="M22 50c10-24 26-34 38-34s28 10 38 34M40 50a20 20 0 0 1 40 0M60 16v-8M50 18l-4-7M70 18l4-7" />}
              </svg>
              <span className="font-hand text-xl text-[color:var(--sk-note)]">coming soon</span>
            </li>
          ))}
        </ul>
        <div className="relative mt-14 flex flex-wrap items-center gap-4">
          <p className="text-lg text-muted">Want to know when the first one lands?</p>
          <Link href="/contact" className="btn-outline">
            Tell us to write
          </Link>
          <HandNote on="view" arrow className="rotate-[-4deg] max-md:hidden">
            one email, no spam
          </HandNote>
        </div>
      </section>
    </main>
  );
}
