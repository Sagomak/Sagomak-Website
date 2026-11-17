"use client";

import { Canvas, useThree } from "@react-three/fiber";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { CosmicOdyssey } from "@/components/CosmicOdyssey";
import { SaturnSupernova, type SaturnLayout } from "@/components/SaturnSupernova";
import { useTheme } from "@/components/theme";
import { ArrowCircle } from "@/components/ui/ArrowCircle";

/* 20,000 particles as in the originals on wider screens; half on phones,
   where the per-frame work is the cost that matters. */
function useParticleCount() {
  const [count, setCount] = useState(20_000);
  useEffect(() => {
    setCount(window.matchMedia("(max-width: 767px)").matches ? 10_000 : 20_000);
  }, []);
  return count;
}

/* Hands the canvas's invalidate() out, so a static (reduced motion) frame can
   be redrawn when the layout changes. */
function InvalidateBridge({ onReady }: { onReady: (fn: () => void) => void }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => onReady(invalidate), [invalidate, onReady]);
  return null;
}

function useReducedMotion() {
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);

    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduceMotion;
}

/**
 * The home hero. One section, two scenes, chosen by the theme: in light mode
 * the Saturn supernova in amber on parchment, framed in the open space above
 * the studio line; in dark mode the Cosmic Odyssey flight, full bleed, on the
 * palette's darkest ink. The type and actions follow the theme through the
 * colour tokens. The canvas mounts once the theme is known, so the first
 * paint never shows the wrong scene.
 */
export function SagomakAurora() {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const count = useParticleCount();
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const layout = useRef<SaturnLayout>({ centerY: 300, gap: 320 });
  const invalidateRef = useRef<() => void>(() => {});

  /* The planet sits in the open space between the header and the studio
     line, so measure that space and keep it current on resize. */
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const title = titleRef.current;
    if (!section || !title) return;
    const measure = () => {
      const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) * 16 || 64;
      const top = section.getBoundingClientRect().top;
      const titleTop = title.getBoundingClientRect().top - top;
      const start = navH + 12;
      const end = Math.max(start + 120, titleTop - 20);
      layout.current = { centerY: (start + end) / 2, gap: end - start };
      invalidateRef.current();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    observer.observe(title);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-labelledby="sagomak-hero-title"
      className="sagomak-aurora relative isolate grid min-h-dvh overflow-hidden px-6 pb-16 pt-[calc(var(--nav-h)+4rem)] md:px-10"
    >
      <div aria-hidden className="sagomak-aurora-canvas absolute inset-0">
        {theme === "dark" && (
          <Canvas
            key="cosmos"
            camera={{ position: [0, 0, 100], fov: 60, near: 0.5, far: 1000 }}
            dpr={[1, 1.6]}
            frameloop={reduceMotion ? "demand" : "always"}
            gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
          >
            <CosmicOdyssey count={count} reduceMotion={reduceMotion} />
          </Canvas>
        )}
        {theme === "light" && (
          <Canvas
            key="saturn"
            camera={{ position: [0, 0, 170], fov: 60, near: 1, far: 2000 }}
            dpr={[1, 1.6]}
            frameloop={reduceMotion ? "demand" : "always"}
            gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
          >
            <InvalidateBridge onReady={(fn) => (invalidateRef.current = fn)} />
            <SaturnSupernova count={count} reduceMotion={reduceMotion} layout={layout} />
          </Canvas>
        )}
      </div>

      <div className="relative z-10 m-auto flex max-w-5xl flex-col items-center text-center">
        <h1
          ref={titleRef}
          id="sagomak-hero-title"
          /* Set at body size, low in the frame: the space above is left to
             the planet in light mode and to the flight in dark mode. */
          className="reveal-up mt-[clamp(11rem,32vh,18rem)] max-w-2xl font-sans text-lg leading-relaxed text-ink-700 text-balance md:text-xl"
          style={{ animationDelay: "200ms" }}
        >
          We are{" "}
          {/* The brand name in the amber scale, umber to gold, lifted on the
              dark ground. */}
          <span className="bg-gradient-to-r from-amber-800 via-amber-500 to-amber-400 bg-clip-text font-semibold text-transparent dark:from-amber-500 dark:via-amber-300 dark:to-amber-200">
            Sagomak
          </span>
          ,{/* On phones the line breaks are set by hand: "We are Sagomak," /
              "developing the next generation of" / "human-to-machine" /
              "interaction software". From sm up the text wraps on its own. */}
          {" "}
          <br className="sm:hidden" />
          developing the next generation of{" "}
          <br className="sm:hidden" />
          <span className="whitespace-nowrap font-semibold text-ink">human-to-machine</span>{" "}
          <br className="sm:hidden" />
          interaction software.
        </h1>

        <div
          className="reveal-up mt-9 flex flex-wrap justify-center gap-2.5"
          style={{ animationDelay: "320ms" }}
        >
          <Link href="/#suites" className="btn-ink">
            Explore the suites
            <ArrowCircle />
          </Link>
          <Link href="/blog" className="btn-outline">
            Read the journal
          </Link>
          <Link href="/about" className="btn-outline">
            About the studio
          </Link>
        </div>
      </div>

      <div
        aria-hidden
        className="reveal-up absolute bottom-8 right-6 hidden flex-col items-center gap-2 md:right-10 lg:flex"
        style={{ animationDelay: "500ms" }}
      >
        <span className="label-mono" style={{ writingMode: "vertical-rl" }}>
          scroll
        </span>
        <span className="h-12 w-px bg-gradient-to-b from-amber to-transparent" />
      </div>
    </section>
  );
}
