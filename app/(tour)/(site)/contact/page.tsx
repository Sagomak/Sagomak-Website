import type { Metadata } from "next";
import { HandNote, Mark } from "@/components/sketch/Hand";
import { PageHero } from "@/components/tour/PageHero";
import { CONTACT_EMAIL, PRESS_EMAIL, SOCIAL_LINKS, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact | Sagomak",
  description: "Write to the Sagomak studio: general questions, press, and help with our apps.",
};

/* The three ways in. Press and support addresses are placeholders until
   those mailboxes exist (TODO-CONTENUTI.md). */
const CHANNELS = [
  {
    label: "say hello",
    title: "General",
    text: "Ideas, questions, collaborations, or just a thought about one of our apps.",
    email: CONTACT_EMAIL,
    note: "we read everything",
  },
  {
    label: "for the press",
    title: "Press",
    text: "Interviews, features and assets about the studio and the apps.",
    email: PRESS_EMAIL,
    note: "kit on request",
  },
  {
    label: "need a hand?",
    title: "App support",
    text: "Something not working as it should? Tell us which app and what happened.",
    email: SUPPORT_EMAIL,
    note: "screenshots help",
  },
];

export default function ContactPage() {
  return (
    <main className="relative z-10">
      <div id="main" tabIndex={-1} className="outline-none" />
      <PageHero
        eyebrow="contact"
        title={
          <>
            Let&apos;s <Mark>talk</Mark>.
          </>
        }
        lede="Pick the address that fits, or write to the first one: it reaches all five of us."
        note="no forms, just email"
      />

      <section aria-label="Ways to reach us" className="mx-auto max-w-7xl px-6 md:px-10">
        <ul className="grid gap-6 md:grid-cols-3">
          {CHANNELS.map((c) => (
            <li key={c.title}>
              <a
                href={`mailto:${c.email}`}
                data-sketch="card"
                className="group relative flex h-full flex-col rounded-[22px] border border-rule bg-surface p-7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber"
              >
                <HandNote arrow className="absolute -top-4 right-6 rotate-[-3deg]">
                  {c.note}
                </HandNote>
                <span className="label-mono">{c.label}</span>
                <span className="mt-2 font-serif text-3xl font-bold text-ink">{c.title}</span>
                <span className="mt-3 flex-grow leading-relaxed text-muted">{c.text}</span>
                <span className="mt-6 break-all font-mono text-[0.95rem] text-amber-deep group-hover:underline">
                  {c.email}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="follow-title" className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
        <div className="section-rule">
          <div>
            <p className="label-mono mb-1">elsewhere</p>
            <h2 id="follow-title" className="section-title">
              Follow the studio
            </h2>
          </div>
        </div>
        <ul className="flex flex-wrap gap-3">
          {SOCIAL_LINKS.filter((s) => !s.todo).map((s) => (
            <li key={s.label}>
              {s.todo ? (
                <span
                  data-sketch="pill"
                  className="relative inline-flex min-h-11 items-center gap-2 rounded-full border border-rule px-5 text-muted"
                >
                  {s.label}
                  <span className="font-hand text-sm text-[color:var(--sk-note)]">soon</span>
                </span>
              ) : (
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-sketch="pill"
                  className="relative inline-flex min-h-11 items-center rounded-full border border-ink px-5 font-medium text-ink transition-transform hover:-translate-y-0.5"
                >
                  {s.label}
                </a>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-xl leading-relaxed text-muted">
          The studio works remotely. We usually answer within a few working days.
        </p>
      </section>
    </main>
  );
}
