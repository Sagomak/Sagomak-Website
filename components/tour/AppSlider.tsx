"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/VLink";
import { suites } from "@/lib/products";

const APPS = suites.flatMap((suite) => suite.products.map((app) => ({ suite, app })));

/** Every app, in a row that slides: by swipe, trackpad, or the arrows. */
export function AppSlider() {
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const update = () =>
      setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const move = (dir: 1 | -1) => {
    const el = row.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <p className="label-mono">All our apps</p>
        <div className="flex gap-2">
          <Arrow label="Previous apps" disabled={edge.start} onClick={() => move(-1)} d="M15 6l-6 6 6 6" />
          <Arrow label="More apps" disabled={edge.end} onClick={() => move(1)} d="M9 6l6 6-6 6" />
        </div>
      </div>
      <ul
        ref={row}
        data-slider
        className="no-scrollbar -mx-6 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 py-3 md:-mx-10 md:scroll-px-10 md:px-10"
      >
        {APPS.map(({ suite, app }) => (
          <li key={app.slug} id={`tour-app-${app.slug}`} className="w-[240px] shrink-0 snap-start">
            <Link
              href={`/suites/${suite.id}`}
              data-sketch="soft"
              className="group relative flex h-full flex-col rounded-[24px] border border-rule bg-surface p-5 transition-[colors,transform] duration-200 hover:-translate-y-0.5 hover:border-amber/60"
            >
              <Image src={app.iconSrc} alt="" width={48} height={48} className="size-12 rounded-[14px]" />
              <span className="mt-4 font-serif text-xl font-bold text-ink">{app.name}</span>
              <span className="label-mono mt-1">{suite.name}</span>
              <span className="mt-3 text-[15px] leading-snug text-muted">{app.tagline}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Arrow({ label, d, disabled, onClick }: { label: string; d: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      data-sketch="pill"
      className="inline-grid size-10 place-items-center rounded-full border border-rule text-ink transition-opacity hover:text-amber-deep disabled:opacity-30"
    >
      <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={d} />
      </svg>
    </button>
  );
}
