import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(--rgb-${name}) / <alpha-value>)`;

const config: Config = {
  /* Dark mode keys off <html data-theme="dark">, set before paint by the
     inline script in app/layout.tsx. */
  darkMode: ["selector", '[data-theme="dark"]'],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        /* Version 1 of leonardoferhati.com: ink on technical paper, with an
           amber accent and its brown scale. */
        /* The semantic tokens are CSS variables (globals.css), so the dark
           theme inverts them in one place: ink becomes parchment, parchment
           becomes the darkest ink. Amber stays amber. */
        ink: {
          DEFAULT: v("ink"),
          50: v("ink-50"),
          100: v("ink-100"),
          200: v("ink-200"),
          300: v("ink-300"),
          400: v("ink-400"),
          500: v("ink-500"),
          600: v("ink-600"),
          700: v("ink-700"),
          800: v("ink-800"),
          900: v("ink-900"),
          950: v("ink-950"),
        },
        amber: {
          DEFAULT: "#E8A020",
          50: "#FDF8EC",
          100: "#FAEECA",
          200: "#F5D98A",
          300: "#F0C44A",
          400: "#E8A020",
          500: "#CC8010",
          600: "#A8620C",
          700: "#844809",
          800: "#603206",
          900: "#3C1E03",
          deep: v("amber-deep"), // text-safe amber: #955708 on parchment, #F0C44A on ink
        },
        parchment: {
          DEFAULT: "#F7F5F0",
          dark: "#EDEAE3",
        },
        /* Semantic aliases the components were written against. */
        canvas: v("canvas"), // parchment / darkest ink
        surface: v("surface"),
        muted: v("muted"),
        rule: v("rule"),
        wisp: v("wisp"),
        midnight: "#05090F",
        "muted-ink": "#C8D0E0", // ink-200, secondary text on ink
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        display: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "Menlo", "monospace"],
        hand: ["var(--font-hand)", "var(--font-script)", "cursive"],
        script: ["var(--font-script)", "cursive"],
      },
      letterSpacing: {
        wordmark: "-0.015em",
        eyebrow: "0.12em",
        tagline: "0.15em",
      },
      animation: {
        "fade-up": "fade-up 0.95s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in": "fade-in 1.15s ease-out both",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
