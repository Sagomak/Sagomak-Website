import Link from "@/components/VLink";
import { HandNote, Mark } from "@/components/sketch/Hand";

/* The tour version's 404: a page that was never drawn. */
export default function NotFound() {
  return (
    <main className="relative z-10">
      <div id="main" tabIndex={-1} className="outline-none" />
      <section className="mx-auto flex min-h-[80svh] max-w-3xl flex-col items-center justify-center px-6 pt-24 text-center">
        <svg aria-hidden viewBox="0 0 220 150" className="lost-doodle h-36 w-auto text-ink">
          <path d="M40 120 L40 40 Q40 30 50 30 L170 30 Q180 30 180 40 L180 120 Q180 128 172 128 L48 128 Q40 128 40 120Z" />
          <path d="M40 52 H180" />
          <path d="M55 41h0M67 41h0M79 41h0" />
          <path d="M82 92 q28 -26 56 0" />
          <path d="M88 72 l10 8 M98 72 l-10 8 M122 72 l10 8 M132 72 l-10 8" />
        </svg>
        <p className="label-mono mt-6">error 404</p>
        <h1 className="mt-3 text-balance font-serif text-4xl font-bold leading-tight text-ink md:text-6xl">
          This page was <Mark kind="circle">never</Mark> drawn.
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
          The link may be old, or the address mistyped. Everything else is one click away.
        </p>
        <div className="relative mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-amber">
            Back to the home page
          </Link>
          <Link href="/suites" className="btn-outline">
            See the suites
          </Link>
          <HandNote on="view" className="absolute -right-32 -top-6 rotate-[6deg] max-lg:hidden">
            start here
          </HandNote>
        </div>
      </section>
    </main>
  );
}
