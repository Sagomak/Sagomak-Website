import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PageHero } from "@/components/tour/PageHero";

export type LegalSection = {
  id: string;
  title: string;
  /** The text, once written. Until then `todo` lists what it must cover. */
  body?: ReactNode;
  todo?: string[];
};

/**
 * A legal page in the tour version: title, status line, a table of
 * contents and the sections. Sections without text yet show what they
 * must cover, drawn as a note, so the page can be navigated and reviewed
 * while the real wording is written. Nothing here is legal text: the
 * commitments are the studio's to make (see TODO-CONTENUTI.md).
 */
export function LegalDoc({
  eyebrow,
  title,
  lede,
  updated,
  sections,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  updated?: string;
  sections: LegalSection[];
}) {
  /* A page still missing its wording is not published: it answers 404
     until every section has its text, and the footer leaves it out. */
  if (sections.some((s) => !s.body)) notFound();
  return (
    <main className="relative z-10">
      <div id="main" tabIndex={-1} className="outline-none" />
      <PageHero eyebrow={eyebrow} title={title} lede={lede}>
        <p className="mt-6 font-mono text-xs text-muted">
          {updated ? `Last updated ${updated}` : "Draft: not yet in force"}
        </p>
      </PageHero>

      <div className="mx-auto grid max-w-7xl gap-12 px-6 pb-24 md:px-10 lg:grid-cols-[14rem_1fr] lg:gap-16">
        <nav aria-labelledby="toc-title" className="lg:sticky lg:top-28 lg:self-start">
          <p id="toc-title" className="label-mono">
            on this page
          </p>
          <ol className="mt-3 space-y-1 border-l border-rule pl-4">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-amber-deep"
                >
                  <span className="mr-2 font-mono text-xs">{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="max-w-[40rem] space-y-14">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-t`} className="scroll-mt-28">
              <h2 id={`${s.id}-t`} className="font-serif text-2xl font-bold text-ink md:text-3xl">
                <span className="mr-3 font-hand text-xl font-normal text-[color:var(--sk-note)]">{i + 1}.</span>
                {s.title}
              </h2>
              {s.body ? (
                <div className="mt-4 space-y-4 leading-relaxed text-ink-600">{s.body}</div>
              ) : (
                <div data-sketch="soft" className="relative mt-5 rounded-[16px] border border-dashed border-rule bg-surface p-5">
                  <p className="font-hand text-lg text-[color:var(--sk-note)]">to be written. It should cover:</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
                    {s.todo?.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
