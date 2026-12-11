import localFont from "next/font/local";

/* The three faces ship with the site (app/fonts, Latin, SIL OFL 1.1 via
   Fontsource) rather than being downloaded from Google Fonts at build time:
   Turbopack in Next 16.2 could not resolve the downloaded Playfair Display
   files on Vercel, and a file in the repo cannot fail that way. */
export const sans = localFont({
  src: [
    { path: "./fonts/dm-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/dm-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/dm-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/dm-sans-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});

export const serif = localFont({
  src: [
    { path: "./fonts/playfair-display-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/playfair-display-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/playfair-display-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/playfair-display-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-serif",
  display: "swap",
});

/* Labels and counters, as on version 1 of leonardoferhati.com. */
export const mono = localFont({
  src: [
    { path: "./fonts/dm-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/dm-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
});

/* Handwriting, for notes in the margin, drawn labels and the words that
   appear when a card is hovered. Excalifont is Excalidraw's hand (SIL OFL
   1.1, from github.com/excalidraw/excalidraw), in its Latin subsets. */
export const hand = localFont({
  src: [{ path: "./fonts/excalifont-latin-400-normal.woff2", weight: "400", style: "normal" }],
  variable: "--font-hand",
  display: "swap",
  fallback: ["Caveat", "Comic Sans MS", "cursive"],
});

/* A finer, more calligraphic hand for longer handwritten lines and
   signatures (SIL OFL 1.1, Fontsource). */
export const script = localFont({
  src: [
    { path: "./fonts/caveat-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/caveat-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/caveat-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-script",
  display: "swap",
});
