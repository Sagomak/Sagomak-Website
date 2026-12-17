"use client";

import Link, { useSitePath } from "@/components/VLink";
import { LogoMark } from "@/components/Logo";
import { HandArrow, HandNote, Mark } from "@/components/sketch/Hand";
import { suitePath, suites } from "@/lib/products";
import { CONTACT_EMAIL, SITE_NAME, SOCIAL_LINKS, STUDIO_DESCRIPTION } from "@/lib/site";

const STUDIO = [
  { href: "/about", label: "About" },
  { href: "/blog", label: "Journal" },
  { href: "/minigames", label: "Minigames" },
  { href: "/contact", label: "Contact" },
];

/* Only the legal pages that are written. Privacy, Terms of use and
   Company details join this list once their text exists (until then
   their routes answer 404, see components/tour/LegalDoc.tsx). */
const LEGAL = [{ href: "/cookies", label: "Cookies" }];

const LINK =
  "inline-flex min-h-11 items-center text-[0.9375rem] text-ink-600 transition-colors hover:text-amber-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber md:min-h-9";
const HEAD = "font-hand text-lg text-[color:var(--sk-note)]";

/**
 * The close of every page in the tour version: an invitation to write,
 * then the map of the site, the places to follow the studio, the legal
 * pages and the fine print. The contact card steps aside on /contact,
 * where the page itself is that invitation.
 */
export function SiteFooter() {
  const path = useSitePath();
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-8">
      {path !== "/contact" && (
        <div className="mx-auto max-w-7xl px-6 pb-16 md:px-10 md:pb-24">
          <section
            aria-labelledby="footer-cta"
            data-sketch="card"
            data-sketch-radius="22"
            className="group relative rounded-[22px] border-2 border-ink bg-surface p-7 md:flex md:items-end md:justify-between md:gap-10 md:p-12"
          >
            <div>
              <p className="label-mono">Say hello</p>
              <h2
                id="footer-cta"
                className="mt-2 max-w-xl font-serif text-[2rem] font-bold leading-[1.08] tracking-[-0.02em] text-ink md:text-5xl"
              >
                Got an idea? <Mark>Write to us.</Mark>
              </h2>
              <p className="mt-4 max-w-md leading-relaxed text-muted">
                Questions about an app, press, a collaboration, or just a thought. Five people read every
                message.
              </p>
            </div>
            <div className="relative mt-8 shrink-0 md:mt-0">
              <HandNote on="view" className="absolute -top-9 right-2 rotate-[-4deg] max-md:hidden">
                we answer, promise
              </HandNote>
              <a href={`mailto:${CONTACT_EMAIL}`} className="btn-amber w-full justify-center md:w-auto">
                {CONTACT_EMAIL}
                <HandArrow className="text-ink [&_path]:![stroke-dashoffset:0]" />
              </a>
            </div>
          </section>
        </div>
      )}

      <div className="footer-paper border-t border-rule">
        <div className="mx-auto max-w-7xl px-6 pb-10 pt-14 md:px-10 md:pt-20">
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-12 md:gap-8">
            <div className="col-span-2 md:col-span-4">
              <Link href="/" className="inline-flex items-center gap-2.5 text-ink">
                <LogoMark size={30} />
                <span className="font-serif text-xl font-bold tracking-wordmark">{SITE_NAME}</span>
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{STUDIO_DESCRIPTION}</p>
              <p className="mt-6 -rotate-2 font-script text-2xl text-ink-600" aria-hidden>
                made by hand, by five people
              </p>
            </div>

            <nav aria-labelledby="f-suites" className="md:col-span-2">
              <h2 id="f-suites" className={HEAD}>
                Suites
              </h2>
              <ul className="mt-2">
                {suites.map((s) => (
                  <li key={s.id}>
                    <Link href={suitePath(s)} className={LINK}>
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-labelledby="f-studio" className="md:col-span-2">
              <h2 id="f-studio" className={HEAD}>
                Studio
              </h2>
              <ul className="mt-2">
                {STUDIO.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={LINK}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-labelledby="f-follow" className="md:col-span-2">
              <h2 id="f-follow" className={HEAD}>
                Follow
              </h2>
              <ul className="mt-2">
                {SOCIAL_LINKS.filter((s) => !s.todo).map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      {...(s.todo
                        ? { "aria-disabled": true, title: "Coming soon", onClick: (e) => e.preventDefault() }
                        : { target: "_blank", rel: "noopener noreferrer" })}
                      className={`${LINK} ${s.todo ? "cursor-default opacity-60 hover:text-ink-600" : ""}`}
                    >
                      {s.label}
                      {s.todo && <span className="ml-2 font-hand text-sm text-[color:var(--sk-note)]">soon</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-labelledby="f-legal" className="md:col-span-2">
              <h2 id="f-legal" className={HEAD}>
                Legal
              </h2>
              <ul className="mt-2">
                {LEGAL.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={LINK}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="mt-14 flex flex-col gap-4 border-t border-rule pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year} {SITE_NAME}. All rights reserved.
            </p>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="group inline-flex min-h-11 items-center gap-1 self-start font-hand text-base text-ink-600 hover:text-amber-deep sm:self-auto"
            >
              back to the top
              <svg aria-hidden viewBox="0 0 20 20" className="size-4 -rotate-90">
                <path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <p className="mt-4 max-w-3xl text-[11px] leading-relaxed text-muted/80">
            Apple, the Apple logo, iPhone, iPad, and App Store are trademarks of Apple Inc., registered in the
            U.S. and other countries. IOS is a trademark or registered trademark of Cisco in the U.S. and other
            countries and is used under license.
          </p>
        </div>
      </div>
    </footer>
  );
}
