import Link from "next/link";

import { LogoMark } from "./Logo";

/* The holding page's header: the mark and the wordmark, nothing else. The
   2px ink rule under the bar matches the rest of the brand. */
export function Nav() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b-2 border-ink bg-canvas/85 backdrop-blur-xl">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center px-6 md:px-10">
        <Link
          href="/"
          className="group flex min-h-11 items-center gap-2.5 rounded-md text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          <LogoMark size={32} className="shrink-0" />
          <span className="font-serif font-bold tracking-wordmark text-[19px]">
            Sagomak
          </span>
        </Link>
      </nav>
    </header>
  );
}
