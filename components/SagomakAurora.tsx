"use client";

import { Canvas } from "@react-three/fiber";
import Link from "next/link";
import { useEffect, useState } from "react";

import { CosmicOdyssey } from "@/components/CosmicOdyssey";
import { ArrowCircle } from "@/components/ui/ArrowCircle";

/* 20,000 particles as in the original on wider screens; half on phones, where
   the per-frame work is the cost that matters. */
function useParticleCount() {
  const [count, setCount] = useState(20_000);
  useEffect(() => {
    setCount(window.matchMedia("(max-width: 767px)").matches ? 10_000 : 20_000);
  }, []);
  return count;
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
 * The home hero: the Cosmic Eye to Multiverse Odyssey flight, full bleed, on
 * the palette's darkest ink, with the studio line and actions over it in
 * light type. (The Saturn supernova, components/SaturnSupernova.tsx, is kept
 * for the parchment version of this hero.)
 */
export function SagomakAurora() {
  const reduceMotion = useReducedMotion();
  const count = useParticleCount();

  return (
    <section
      id="top"
      aria-labelledby="sagomak-hero-title"
      className="sagomak-cosmos relative isolate grid min-h-dvh overflow-hidden px-6 pb-16 pt-[calc(var(--nav-h)+4rem)] md:px-10"
    >
      <div aria-hidden className="sagomak-cosmos-canvas absolute inset-0">
        <Canvas
          camera={{ position: [0, 0, 100], fov: 60, near: 0.5, far: 1000 }}
          dpr={[1, 1.6]}
          frameloop={reduceMotion ? "demand" : "always"}
          gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
        >
          <CosmicOdyssey count={count} reduceMotion={reduceMotion} />
        </Canvas>
      </div>

      <div className="relative z-10 m-auto flex max-w-5xl flex-col items-center text-center">
        <h1
          id="sagomak-hero-title"
          /* Set at body size, low in the frame: the centre is left to the
             flight, which always heads for the middle of the screen. */
          className="reveal-up mt-[clamp(11rem,32vh,18rem)] max-w-2xl font-sans text-lg leading-relaxed text-parchment/85 text-balance md:text-xl"
          style={{ animationDelay: "200ms" }}
        >
          We are{" "}
          {/* The brand name in the amber scale, lifted for the dark ground. */}
          <span className="bg-gradient-to-r from-amber-500 via-amber-300 to-amber-200 bg-clip-text font-semibold text-transparent">
            Sagomak
          </span>
          ,{/* On phones the line breaks are set by hand: "We are Sagomak," /
              "developing the next generation of" / "human-to-machine" /
              "interaction software". From sm up the text wraps on its own. */}
          {" "}
          <br className="sm:hidden" />
          developing the next generation of{" "}
          <br className="sm:hidden" />
          <span className="whitespace-nowrap font-semibold text-parchment">human-to-machine</span>{" "}
          <br className="sm:hidden" />
          interaction software.
        </h1>

        <div
          className="reveal-up mt-9 flex flex-wrap justify-center gap-2.5"
          style={{ animationDelay: "320ms" }}
        >
          <Link href="/#suites" className="btn-amber">
            Explore the suites
            <ArrowCircle />
          </Link>
          <Link href="/blog" className="btn-outline border-parchment/30 text-parchment/85 hover:border-amber hover:text-amber-200">
            Read the journal
          </Link>
          <Link href="/about" className="btn-outline border-parchment/30 text-parchment/85 hover:border-amber hover:text-amber-200">
            About the studio
          </Link>
        </div>
      </div>

      <div
        aria-hidden
        className="reveal-up absolute bottom-8 right-6 hidden flex-col items-center gap-2 md:right-10 lg:flex"
        style={{ animationDelay: "500ms" }}
      >
        <span className="font-mono text-sm font-medium text-amber" style={{ writingMode: "vertical-rl" }}>
          scroll
        </span>
        <span className="h-12 w-px bg-gradient-to-b from-amber to-transparent" />
      </div>
    </section>
  );
}
