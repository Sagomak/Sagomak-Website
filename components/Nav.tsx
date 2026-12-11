"use client";

import Link from "@/components/VLink";
import { useSitePath } from "@/components/VLink";
import { useEffect, useState } from "react";

import { useAgent } from "@/components/chat/AgentProvider";
import { useAgentStatus } from "@/components/chat/parts";
import { TalkingOrb } from "@/components/chat/TalkingOrb";
import { ThemeToggle } from "@/components/theme";
import { LogoMark } from "./Logo";
import { roughEllipse } from "@/lib/sketch";

/* The hand-drawn loop around a section in the sketch look, one per link
   so no two are the same. */
const LOOPS = [0, 1, 2, 3, 4].map((i) => roughEllipse(50, 20, 47, 16, 101 + i * 37, 1.12));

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
  const [open, setOpen] = useState(false);

  /* The phone menu closes on arrival at a new page and with Escape. */
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const html = document.documentElement;
    html.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = "";
    };
  }, [open]);
  /* Tell the page: the tour's swarm comes out to fly around the menu. */
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("sagomak:menu", { detail: { open } }));
  }, [open]);

  const sheetOpen = agent && pathname !== "/";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-rule bg-canvas">
      <nav
        aria-label="Main"
        className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 md:px-10"
      >
        <Link
          id="nav-logo"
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

        <div className="flex min-w-0 items-center gap-2 md:gap-0">
          {/* From tablet up the sections sit in the bar; on a phone they
              move into the menu below. */}
          <ul className="nav-links flex items-center gap-1.5 text-sm max-md:hidden">
            {links.map((l) => {
              const active = pathname.startsWith(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    scroll={false}
                    aria-current={active ? "page" : undefined}
                    className={`nav-glow relative inline-flex min-h-11 items-center rounded-full px-4 transition-transform duration-200 active:scale-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber ${
                      active ? "is-active font-medium text-ink" : "text-muted"
                    }`}
                  >
                    <span className="nav-roll">
                      <span>{l.label}</span>
                      <span aria-hidden>{l.label}</span>
                    </span>
                    <svg aria-hidden focusable="false" viewBox="0 0 100 40" preserveAspectRatio="none" className="nav-loop">
                      <path d={LOOPS[links.indexOf(l)]} pathLength={1} />
                    </svg>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="shrink-0 md:ml-2.5">
            <ThemeToggle />
          </div>
          <button
            id="nav-burger"
            type="button"
            aria-expanded={open}
            aria-controls="nav-menu"
            aria-label={open ? "Close the menu" : "Open the menu"}
            onClick={() => setOpen((o) => !o)}
            className="relative grid size-11 shrink-0 place-items-center rounded-full border border-rule text-ink transition-transform duration-200 active:scale-[0.94] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber md:hidden"
          >
            <span
              aria-hidden
              className={`absolute h-[1.5px] w-[18px] rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${
                open ? "rotate-45" : "-translate-y-[4px]"
              }`}
            />
            <span
              aria-hidden
              className={`absolute h-[1.5px] w-[18px] rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${
                open ? "-rotate-45" : "translate-y-[4px]"
              }`}
            />
          </button>
        </div>
      </nav>

      {/* The phone menu: it unrolls from under the bar, the sections
          following one another in quick succession. */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={`fixed inset-x-0 bottom-0 top-16 bg-canvas/70 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <div id="nav-menu" data-open={open} inert={!open} className="nav-menu fixed inset-x-4 top-[5.25rem] md:hidden">
        <ul className="p-2">
          {/* The tour version's notebook list starts with the home page. */}
          {(agent ? links : [{ href: "/", label: "Home" }, ...links]).map((l, i) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <li key={l.href} style={{ "--i": i } as React.CSSProperties} className="nav-menu-item">
                <Link
                  href={l.href}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-14 items-center justify-between rounded-[20px] px-4 transition-colors duration-200 active:bg-canvas/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber ${
                    active ? "text-amber-deep" : "text-ink"
                  }`}
                >
                  <span className="font-serif text-[1.75rem] font-bold leading-none tracking-[-0.01em]">{l.label}</span>
                  <span className="nav-num font-mono text-xs text-muted">0{i + 1}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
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
