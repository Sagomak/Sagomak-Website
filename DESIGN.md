# Sagomak, design system (tour version)

## The idea in one line

High tech drawn by hand. Particles, smooth motion and precise type on one side;
ink, pencil and handwriting on the other. The two meet in every component: the
machine part is exact, the human part is the margin note, the border, the
shading that appears when you look closer.

The hand layer is the brand's signature, not the wallpaper. As a rule of thumb,
about one element in five on a screen is hand drawn; the rest stays clean.

## Layers

| Layer | What | Where |
|---|---|---|
| Machine | Playfair Display headings, DM Sans text, DM Mono counters and metadata, the particle swarm, smooth transitions | Every page, the base of everything |
| Ink | Hand-drawn borders in the Excalidraw spirit: one slightly irregular rounded line gone over twice, drawn per element so every card is a little different | Cards, buttons, inputs, the contact card, the footer card |
| Pencil | Hatching that fills shapes in quick strokes ("colouring in") | Suite sketches, card shadows and selected states, on hover |
| Handwriting | Excalifont (notes, labels, hover words), Caveat (rare longer lines, the signature) | Section eyebrows, hover notes on cards, margin notes, footer sign-off |
| Marks | Scribbled underline, circle around a word, arrow, star | One per section at most, drawn on when it scrolls into view |

## Type

- Headings: Playfair Display, as now. One word per key heading may carry a hand
  mark (underline or circle) in amber.
- Body: DM Sans.
- Eyebrows (the small label above a section title): Excalifont in amber,
  slightly rotated (-2deg), replacing the mono label. Mono stays for counters
  ("Suite 02 / 04"), dates and metadata.
- Hover notes: Excalifont, 1.15 to 1.4rem, amber, written on in about 450ms.

## Colour

Unchanged: parchment, ink, amber, both themes. Hand strokes use the text colour
(ink) at full strength; marks and notes use amber (`--amber-dim` on light,
`--amber` on dark). Hatching uses ink at about 55% opacity.

## Motion

- Writing on: a clip that opens left to right in steps, with a small overshoot,
  450ms. Used for hand notes.
- Drawing on: `stroke-dashoffset` from full to zero along the path, 500 to
  700ms, `cubic-bezier(.3,.7,.4,1)`. Used for marks, arrows and borders on
  first reveal.
- Colouring in: hatching strokes drawn one after the other across the shape,
  about 250ms in total. Used on hover with a fine pointer only; on touch the
  shading is simply there.
- Reduced motion: everything appears in its final state, no drawing.

## Components

- `SketchFrame`: an SVG border measured to its parent, two passes of a rough
  rounded rectangle, seeded so it is stable between renders. Optional
  hatched offset "shadow" that colours in on hover.
- `HandNote`: handwriting that writes itself on hover or on reveal, with an
  optional drawn arrow.
- `Mark`: wraps a word and draws an underline, circle or highlight scribble.
- `SketchDivider`: a hand-drawn rule between sections.
- Buttons: primary is a filled amber shape with a rough border; secondary is a
  rough outline. Both lift by 2px on hover.
- Navigation (desktop): the active page gets a hand-drawn ellipse around it.

## Responsive

- Desktop: hover reveals (notes, colouring in), marks drawn on scroll.
- Phone: no hover. Sketches are shown whole, notes that only make sense on
  hover are hidden or shown statically where they carry meaning. Touch targets
  at least 44px. Cards in two columns where they fit (suites), one column
  elsewhere.

## Scope

The look is switched on by `data-look="sketch"` on `<html>`, set by the tour
version's root layout. Shared components render the hand-drawn parts in every
version, but CSS shows them only under that attribute, so the agent version
keeps its current look until it is moved over.
