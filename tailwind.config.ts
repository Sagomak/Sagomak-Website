import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        /* Version 1 of leonardoferhati.com: ink on technical paper, with an
           amber accent and its brown scale. */
        ink: {
          DEFAULT: "#0A0F1E", // near-black with a blue undertone
          50: "#F2F4F8",
          100: "#E4E8F0",
          200: "#C8D0E0",
          300: "#9AAABE",
          400: "#6B7E9B",
          500: "#4A5C7A",
          600: "#2E3F5C",
          700: "#1C2B45",
          800: "#111D35",
          900: "#0A0F1E",
          950: "#05090F",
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
          deep: "#955708", // text-safe amber on parchment, 5.3:1
        },
        parchment: {
          DEFAULT: "#F7F5F0",
          dark: "#EDEAE3",
        },
        /* Semantic aliases the components were written against. */
        canvas: "#F7F5F0", // parchment
        surface: "#FFFFFF",
        muted: "#4A5C7A", // ink-500, 6.3:1 on parchment
        rule: "#E2DDD3",
        wisp: "#FAEECA", // amber-100
        midnight: "#05090F",
        "muted-ink": "#C8D0E0", // ink-200, secondary text on ink
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        display: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "Menlo", "monospace"],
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
