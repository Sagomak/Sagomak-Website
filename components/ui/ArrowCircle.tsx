/**
 * The arrow used on every text-plus-arrow control: a small arrow inside a
 * thin circle, both in the current text colour, so it follows each button's
 * own colour (amber on cards, paper on ink buttons). Decorative: the button's
 * text carries the meaning. A ring pulses out of the circle on a slow loop
 * (.arrow-pulse in globals.css), so every such control invites a click.
 */
export function ArrowCircle({
  direction = "right",
  className = "",
}: {
  direction?: "right" | "left";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`arrow-pulse relative inline-grid size-7 shrink-0 place-items-center rounded-full border border-current ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={direction === "right" ? "M5 12h14M13 6l6 6-6 6" : "M19 12H5M11 6l-6 6 6 6"} />
      </svg>
    </span>
  );
}
