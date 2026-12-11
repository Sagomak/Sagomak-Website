import type { ReactNode } from "react";
import { HandNote } from "@/components/sketch/Hand";

/**
 * The opening of an inner page in the tour version: a handwritten label,
 * the title, a line of introduction and, if given, a note in the margin
 * that writes itself in. The top padding clears the fixed bar.
 */
export function PageHero({
  eyebrow,
  title,
  lede,
  note,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  note?: string;
  children?: ReactNode;
}) {
  return (
    <header className="relative mx-auto max-w-7xl px-6 pb-12 pt-28 md:px-10 md:pb-16 md:pt-36">
      <p className="label-mono">{eyebrow}</p>
      <h1 className="mt-3 max-w-4xl text-balance font-serif text-[2.5rem] font-bold leading-[1.05] tracking-[-0.025em] text-ink md:text-[4.25rem]">
        {title}
      </h1>
      {lede && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted md:text-xl">{lede}</p>}
      {note && (
        <HandNote on="view" className="absolute bottom-6 right-10 hidden rotate-[-5deg] text-2xl lg:inline-flex">
          {note}
        </HandNote>
      )}
      {children}
    </header>
  );
}
