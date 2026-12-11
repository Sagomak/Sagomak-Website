import type { ReactNode } from "react";
import { roughEllipse, roughLine, smooth, type Pt } from "@/lib/sketch";

/* The hand-drawn accents of the tour version: words circled or underlined
   in amber, handwritten notes that write themselves, small drawn arrows.
   Shown only under data-look="sketch" (see "Sketch look" in globals.css);
   elsewhere a Mark is just its words and a HandNote is not shown at all.
   Server components: the strokes are computed once, from fixed seeds. */

const UNDERLINE = (() => {
  /* One stroke along, a short one back under the end. */
  const a = roughLine([2, 9], [198, 7], 11);
  const b = roughLine([150, 13], [196, 11.5], 23);
  return [a, b];
})();
const CIRCLE = roughEllipse(100, 30, 96, 26, 31, 1.18);

/**
 * Words with a hand mark in amber, drawn on when they scroll into view.
 * `kind`: "underline" (default) or "circle".
 */
export function Mark({ children, kind = "underline" }: { children: ReactNode; kind?: "underline" | "circle" }) {
  return (
    <span className={`mark mark-${kind} sk-draw`}>
      {children}
      <svg
        aria-hidden
        focusable="false"
        viewBox={kind === "circle" ? "0 0 200 60" : "0 0 200 16"}
        preserveAspectRatio="none"
        className="mark-svg"
      >
        {kind === "circle" ? (
          <path d={CIRCLE} pathLength={1} />
        ) : (
          UNDERLINE.map((d, i) => <path key={i} d={d} pathLength={1} style={{ "--i": i } as React.CSSProperties} />)
        )}
      </svg>
    </span>
  );
}

/* A small curved arrow pointing right and slightly down, with its head. */
const ARROW: Pt[] = [
  [2, 6],
  [14, 3],
  [28, 6],
  [38, 14],
];
const ARROW_D = smooth(ARROW);
const HEAD_D = "M30.5 13.5L38.5 14.5L36 6.8";

export function HandArrow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 42 20" className={`hand-arrow ${className}`}>
      <path d={ARROW_D} pathLength={1} />
      <path d={HEAD_D} pathLength={1} className="hand-arrow-head" />
    </svg>
  );
}

/**
 * A handwritten note. `on`: "hover" writes it when the nearest .group is
 * hovered (fine pointers only; on touch it is hidden unless `touch`),
 * "view" writes it once it scrolls into view. Decorative: aria-hidden,
 * so the words it repeats must be said elsewhere.
 */
export function HandNote({
  children,
  on = "hover",
  arrow = false,
  touch = false,
  className = "",
}: {
  children: ReactNode;
  on?: "hover" | "view";
  arrow?: boolean;
  touch?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`hand-note hand-note-${on} ${on === "view" ? "sk-draw" : ""} ${touch ? "hand-note-touch" : ""} ${className}`}
    >
      <span className="hand-note-text">{children}</span>
      {arrow && <HandArrow />}
    </span>
  );
}
