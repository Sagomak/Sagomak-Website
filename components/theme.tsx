"use client";

import { useEffect, useState } from "react";

/**
 * Light and dark themes.
 *
 * The theme lives on <html data-theme="light|dark">. An inline script in the
 * root layout (THEME_SCRIPT) sets it before first paint: the visitor's saved
 * choice if there is one, otherwise their system preference. Colours follow
 * through the CSS variables in globals.css; Tailwind's `dark:` variant keys
 * off the same attribute.
 */

export type Theme = "light" | "dark";

const STORAGE_KEY = "sagomak-theme";

export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}var d=document.documentElement;d.dataset.theme=t;d.style.colorScheme=t}catch(e){}})();`;

function readTheme(): Theme | null {
  if (typeof document === "undefined") return null;
  const t = document.documentElement.dataset.theme;
  return t === "dark" || t === "light" ? t : null;
}

/* The saved choice, else the system preference: what THEME_SCRIPT picks. */
function resolveTheme(): Theme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* Storage blocked: fall through to the system preference. */
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/* If React has to re-render the document on the client (a hydration
   mismatch does this), it drops the attribute the head script set. Put it
   back, without saving anything. */
function ensureTheme(): Theme {
  const current = readTheme();
  if (current) return current;
  const theme = resolveTheme();
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  return theme;
}

/** The current theme, or null on the server and before hydration. */
export function useTheme(): Theme | null {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(ensureTheme());
    const observer = new MutationObserver(() => setTheme(ensureTheme()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  return theme;
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  /* Sagomak answers the switch in the chat. */
  window.dispatchEvent(new CustomEvent("sagomak:theme", { detail: theme }));
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* Private mode or storage blocked: the switch still works for the visit. */
  }
}

/**
 * The header's light/dark switch: a sun in dark mode (to go light), a moon in
 * light mode (to go dark), in a 44px circle with the header's hairline.
 */
export function ThemeToggle() {
  const theme = useTheme();
  const next: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => applyTheme(next)}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className="nav-glow relative inline-grid size-11 place-items-center rounded-full border border-rule text-ink transition-colors duration-200 hover:text-amber-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
    >
      {theme === "dark" ? (
        <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        </svg>
      )}
    </button>
  );
}
