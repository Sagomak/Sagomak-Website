import { suiteSketches } from "./suiteSketches";

/**
 * A suite's pencil sketch, drawn inline so the page can shade it: the
 * contours always show, the hatching fills in when the card is hovered
 * (on a touch screen it is simply there). See .suite-sketch in globals.css.
 * Decorative; the card's name and line say what it is.
 */
export function SuiteSketch({ id, className }: { id: string; className?: string }) {
  const s = suiteSketches[id];
  if (!s) return null;
  return (
    <svg
      viewBox="0 0 240 140"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`suite-sketch ${className ?? ""}`}
    >
      <g dangerouslySetInnerHTML={{ __html: s.lines }} />
      <g className="suite-sketch-hatch" dangerouslySetInnerHTML={{ __html: s.hatch }} />
    </svg>
  );
}
