"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import Link from "next/link";

import { allProducts, suites } from "@/lib/products";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";

const PARTICLE_COUNT = 12_000;

const vertexShader = /* glsl */ `
  attribute float aProgress;
  attribute float aBand;
  attribute float aSpread;

  uniform float uTime;

  varying vec3 vColor;
  varying float vOpacity;

  void main() {
    float x = (aProgress - 0.5) * 29.0;
    /* The shortest visible wave takes about 88 seconds. The slower waves use
       different frequencies, so their combined state does not visibly loop
       during a normal 15-second look at the page. */
    float breathing = 0.5 + 0.5 * sin(uTime * 0.071 + sin(uTime * 0.017) * 0.8);
    float phase = x * 0.32 + uTime * 0.058 + sin(uTime * 0.019 + x * 0.07) * 0.55 + aBand * 1.3;
    float curtain = sin(phase) * (1.34 + breathing * 0.72 + sin(uTime * 0.031 + x * 0.14) * 0.18);
    float folds = sin(x * 0.85 + uTime * 0.047 + aBand + sin(uTime * 0.023 + x * 0.31) * 0.35) * 0.78;
    float height = 1.8 + aSpread * 5.0;

    vec3 position = vec3(
      x,
      curtain + folds + height * (aSpread - 0.5),
      (aBand - 1.0) * 1.9 + sin(phase * 0.7 + sin(uTime * 0.029 + x * 0.05) * 0.6) * 0.88
    );

    /* Version 1's amber scale, from its deepest brown to pale gold. */
    vec3 umber = vec3(0.376, 0.196, 0.024);  /* amber-800 #603206 */
    vec3 bronze = vec3(0.659, 0.384, 0.047); /* amber-600 #A8620C */
    vec3 amber = vec3(0.910, 0.627, 0.125);  /* amber-400 #E8A020 */
    vec3 gold = vec3(0.961, 0.851, 0.541);   /* amber-200 #F5D98A */
    vColor = aBand < 0.5
      ? mix(umber, bronze, aSpread)
      : aBand < 1.5
        ? mix(bronze, amber, aSpread)
        : mix(amber, gold, aSpread);
    vOpacity = 0.28 + aSpread * 0.62;

    vec4 modelViewPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (2.0 + aSpread * 4.8) * (14.0 / -modelViewPosition.z);
    gl_Position = projectionMatrix * modelViewPosition;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vOpacity;

  void main() {
    float distanceFromCenter = distance(gl_PointCoord, vec2(0.5));
    float edge = 1.0 - smoothstep(0.18, 0.5, distanceFromCenter);
    gl_FragColor = vec4(vColor, vOpacity * edge);
  }
`;

function ParticleSwarm({ reduceMotion }: { reduceMotion: boolean }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        uniforms: { uTime: { value: 0 } },
      }),
    [],
  );

  const geometry = useMemo(() => {
    const nextGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const progress = new Float32Array(PARTICLE_COUNT);
    const bands = new Float32Array(PARTICLE_COUNT);
    const spreads = new Float32Array(PARTICLE_COUNT);

    for (let index = 0; index < PARTICLE_COUNT; index += 1) {
      progress[index] = index / PARTICLE_COUNT;
      bands[index] = index % 3;
      spreads[index] = (Math.sin((index + 1) * 12.9898) * 43758.5453) % 1;
      if (spreads[index] < 0) spreads[index] += 1;
    }

    nextGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    nextGeometry.setAttribute("aProgress", new THREE.BufferAttribute(progress, 1));
    nextGeometry.setAttribute("aBand", new THREE.BufferAttribute(bands, 1));
    nextGeometry.setAttribute("aSpread", new THREE.BufferAttribute(spreads, 1));

    return nextGeometry;
  }, []);

  const invalidate = useThree((state) => state.invalidate);

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = reduceMotion ? 0 : clock.getElapsedTime();
  });

  useEffect(() => {
    material.uniforms.uTime.value = 0;
    invalidate();
  }, [invalidate, material, reduceMotion]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  return <points geometry={geometry} material={material} frustumCulled={false} />;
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

export function SagomakAurora() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="top"
      aria-labelledby="sagomak-hero-title"
      className="sagomak-aurora relative isolate grid min-h-dvh overflow-hidden bg-canvas px-6 pb-16 pt-[calc(var(--nav-h)+4rem)] md:px-10"
    >
      <div aria-hidden className="sagomak-aurora-canvas absolute inset-0">
        <Canvas
          camera={{ position: [0, 0, 22], fov: 55 }}
          dpr={[1, 1.6]}
          frameloop={reduceMotion ? "demand" : "always"}
          gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
        >
          <ParticleSwarm reduceMotion={reduceMotion} />
        </Canvas>
      </div>

      <div className="relative z-10 m-auto flex max-w-5xl flex-col items-center text-center">
        <p className="label-mono reveal-up" style={{ animationDelay: "60ms" }}>
          Sagomak · Independent iOS studio
        </p>

        <h1
          id="sagomak-hero-title"
          className="reveal-up mt-6 font-serif text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-ink text-balance sm:text-5xl md:text-6xl lg:text-[72px]"
          style={{ animationDelay: "120ms" }}
        >
          We are Sagomak, and we develop the next generation of
          human-to-machine interaction software.
        </h1>

        <p
          className="reveal-up mt-7 max-w-2xl text-lg leading-relaxed text-ink-600"
          style={{ animationDelay: "200ms" }}
        >
          We design and build focused iPhone apps, composed into purposeful
          product suites. Each one stands alone. Together, they form a more
          useful whole.
        </p>

        <dl
          className="stat-strip reveal-up mt-9 font-mono text-sm text-ink-800"
          style={{ animationDelay: "260ms" }}
        >
          <div className="flex items-baseline gap-2 px-4 py-3">
            <dt className="text-ink-500">Apps</dt>
            <dd className="font-medium text-ink">{String(allProducts.length).padStart(2, "0")}</dd>
          </div>
          <div className="flex items-baseline gap-2 px-4 py-3">
            <dt className="text-ink-500">Suites</dt>
            <dd className="font-medium text-ink">{String(suites.length).padStart(2, "0")}</dd>
          </div>
          <div className="hidden items-baseline gap-2 px-4 py-3 sm:flex">
            <dt className="text-ink-500">Built for</dt>
            <dd className="font-medium text-ink">iPhone</dd>
          </div>
        </dl>

        <div
          className="reveal-up mt-9 flex flex-wrap justify-center gap-2.5"
          style={{ animationDelay: "320ms" }}
        >
          <Link href="/#suites" className="btn-ink">
            Explore the suites
            <ArrowIcon />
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

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
