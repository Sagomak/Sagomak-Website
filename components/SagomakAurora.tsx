"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import Link from "next/link";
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

    vec3 cobalt = vec3(0.114, 0.306, 0.847);
    vec3 electric = vec3(0.145, 0.388, 0.922);
    vec3 sky = vec3(0.376, 0.647, 0.980);
    vColor = aBand < 0.5
      ? mix(cobalt, electric, aSpread)
      : aBand < 1.5
        ? mix(electric, sky, aSpread)
        : mix(sky, vec3(0.749, 0.859, 0.996), aSpread);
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

      <div className="relative z-10 m-auto max-w-6xl text-center">
        <h1
          id="sagomak-hero-title"
          className="font-serif text-4xl font-semibold leading-[0.98] tracking-[-0.045em] text-ink text-balance sm:text-5xl md:text-6xl lg:text-[76px]"
        >
          We are Sagomak, and we develop the next generation of
          human-to-machine interaction software.
        </h1>
        <Link
          href="/suites"
          className="mt-9 inline-flex min-h-11 items-center gap-2 rounded-md px-2 font-sans text-base font-medium text-sagomak-coral transition duration-200 hover:-translate-y-0.5 hover:text-sagomak-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sagomak-blue motion-reduce:hover:translate-y-0"
        >
          Explore our suites
          <ArrowIcon />
        </Link>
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
