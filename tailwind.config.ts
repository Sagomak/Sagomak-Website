import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F8FAFC", // snow: the permanent Sagomak canvas
        surface: "#FFFFFF",
        ink: "#0F172A", // ink: 16.2:1 on snow
        muted: "#475569", // slate: 7.1:1 on snow
        rule: "#DDE7F4",
        wisp: "#DBEAFE",
        midnight: "#0F172A",
        "sagomak-blue": "#2563EB", // cobalt: primary action
        "sagomak-mint": "#60A5FA", // retained class name; now sky blue
        "sagomak-coral": "#1D4ED8", // retained class name; now aurora blue
        "sagomak-paper": "#F8FAFC",
        "muted-ink": "#C7D8F1",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "ui-serif", "Georgia", "serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui"],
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
