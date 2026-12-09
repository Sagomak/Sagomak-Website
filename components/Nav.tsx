"use client";

import Link from "@/components/VLink";
import { useSitePath } from "@/components/VLink";
import { useEffect, useRef } from "react";

import { useAgent } from "@/components/chat/AgentProvider";
import { useAgentStatus } from "@/components/chat/parts";
import { TalkingOrb } from "@/components/chat/TalkingOrb";
import { ThemeToggle } from "@/components/theme";
import { LogoMark } from "./Logo";

/* The site's sections, in bar order. Each opens as a sheet over the chat. */
const links = [
  { href: "/suites", label: "Suites" },
  { href: "/blog", label: "Journal" },
  { href: "/minigames", label: "Minigames" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/**
 * The bar, on every page. While a page is open over the chat, Sagomak's
 * sphere sits small in the bar (centred from tablet up, in place of the
 * logo on phones), still talking; it is also the way back to the chat.
 *
 * Hover on a section: an amber line starts at the bottom of the pill and
 * runs up both sides until it closes at the top, while the label rolls up
 * and comes back amber (.nav-glow in globals.css). 44px tall touch targets;
 * the current page keeps the amber outline.
 */
/* `agent`: the chat version, where an open page shows Sagomak small in the
   middle of the bar. */
export function Nav({ agent = false }: { agent?: boolean }) {
  const pathname = useSitePath();
  const tabsRef = useRef<HTMLUListElement>(null);

  /* On a phone, bring the open tab into the scrolled row: smoothly when
     moving between tabs, at once on arrival. */
  const arrived = useRef(false);
  useEffect(() => {
    const center = (behavior: ScrollBehavior) => {
      const ul = tabsRef.current;
      const tab = ul?.querySelector<HTMLElement>('[aria-current="page"]');
      if (!ul || !tab || ul.scrollWidth <= ul.clientWidth) return;
      const u = ul.getBoundingClientRect();
      const t = tab.getBoundingClientRect();
      ul.scrollBy({ left: t.left - u.left - (u.width - t.width) / 2, behavior });
      window.setTimeout(() => ul.dispatchEvent(new Event("scroll")), behavior === "smooth" ? 450 : 0);
    };
    const behavior: ScrollBehavior = arrived.current ? "smooth" : "auto";
    arrived.current = true;
    const raf = requestAnimationFrame(() => center(behavior));
    void document.fonts?.ready.then(() => center(behavior));
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  /* The fade at the right edge says there is more; at the end it goes. */
  useEffect(() => {
    const ul = tabsRef.current;
    if (!ul) return;
    const mark = () => ul.classList.toggle("at-end", ul.scrollLeft + ul.clientWidth >= ul.scrollWidth - 2);
    mark();
    ul.addEventListener("scroll", mark, { passive: true });
    window.addEventListener("resize", mark);
    return () => {
      ul.removeEventListener("scroll", mark);
      window.removeEventListener("resize", mark);
    };
  }, []);
  const sheetOpen = agent && pathname !== "/";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-rule bg-canvas">
      <nav
        aria-label="Main"
        className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 md:px-10"
      >
        <Link
          href="/"
          scroll={false}
          className={`group flex min-h-11 shrink-0 items-center gap-2.5 rounded-md text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ${
            sheetOpen ? "max-md:hidden" : ""
          }`}
        >
          <LogoMark size={32} className="shrink-0" />
          <span className="hidden font-serif text-[19px] font-bold tracking-wordmark sm:inline">
            Sagomak
          </span>
        </Link>

        {sheetOpen && <NavOrb />}

        <div className="flex min-w-0 items-center gap-1 sm:gap-0">
          {/* On a phone the five tabs and the toggle don't fit in one row: the
            tabs scroll sideways under a fade, the toggle stays put. */}
          <ul ref={tabsRef} className="nav-links flex min-w-0 items-center gap-0 overflow-x-auto py-1 text-sm sm:gap-1.5 sm:overflow-visible">
            {links.map((l) => {
              const active = pathname.startsWith(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    scroll={false}
                    aria-current={active ? "page" : undefined}
                    className={`nav-glow relative inline-flex min-h-11 items-center rounded-full px-2 transition-transform duration-200 active:scale-[0.96] sm:px-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber ${
                      active ? "is-active font-medium text-ink" : "text-muted"
                    }`}
                  >
                    <span className="nav-roll">
                      <span>{l.label}</span>
                      <span aria-hidden>{l.label}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="shrink-0 sm:ml-2.5">
            <ThemeToggle />
          </div>
        </div>
      </nav>
    </header>
  );
}

/* Sagomak, small, while a page is open. */
function NavOrb() {
  const { signal } = useAgent();
  const status = useAgentStatus();
  return (
    <Link
      id="nav-orb"
      href="/"
      scroll={false}
      aria-label="Back to the chat with Sagomak"
      className="relative shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
    >
      <TalkingOrb signal={signal} compact className="size-10 md:size-12" />
      <span
        aria-hidden
        className={`absolute bottom-1 right-1 size-2 rounded-full ring-2 ring-canvas ${
          status === "online" ? "bg-emerald-500" : "bg-amber"
        }`}
      />
    </Link>
  );
}
