"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

/**
 * Saturn Cosmic Supernova, after reusable-components/saturn_cosmic_supernova.jsx.
 *
 * A ringed planet turns, bursts into a swirling supernova and gravitationally
 * reforms, on a seamless 14 second loop. The motion, timeline and geometry are
 * the original's; the look is redrawn for the parchment site: the amber scale
 * (umber, bronze, amber, gold) instead of blue and violet on black, soft round
 * points with real alpha instead of bloom and dark-background compositing.
 * Rings and supernova dust are darker and larger than the original's, which
 * leaned on glow to read against black.
 *
 * Particles are THREE.Points with one position, colour, size and opacity per
 * particle, rewritten on the CPU each frame exactly as the original computed
 * them (it referenced `scales` and `opacities` without declaring them; here
 * they are the size and opacity attributes).
 */

/* The original's tuned parameters. */
const LOOP = 14;
const SPIN = 1;
const PLANET = 32;
const RING = 2.3;
const TILT = 0.48;
/* 125 in the original; tighter here so the burst stays dense enough to
   read on parchment, where there is no glow to carry thin dust. */
const BLAST = 85;
const CHAOS = 1;

/* Half the vertical extent of planet plus tilted rings, and half the ring
   span, in world units. Used to frame the planet in the open space. */
const HALF_HEIGHT = PLANET * 1.08;
const HALF_WIDTH = PLANET * RING * 1.02;

/* Seconds per auto-rotation turn (OrbitControls autoRotate at its default). */
const AUTO_ROTATE_PERIOD = 30;

export type SaturnLayout = {
  /** Vertical centre of the open space, in px from the canvas top. */
  centerY: number;
  /** Height of the open space in px. */
  gap: number;
};

const vertexShader = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aOpacity;
  uniform float uPx;
  varying vec3 vColor;
  varying float vOpacity;
  void main() {
    vColor = aColor;
    vOpacity = aOpacity;
    gl_PointSize = aSize * uPx;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vOpacity;
  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    float edge = 1.0 - smoothstep(0.22, 0.5, d);
    gl_FragColor = vec4(vColor, vOpacity * edge);
  }
`;

const smooth = (v: number) => {
  const x = Math.max(0, Math.min(1, v));
  return x * x * (3 - 2 * x);
};

export function SaturnSupernova({
  count,
  reduceMotion,
  layout,
}: {
  count: number;
  reduceMotion: boolean;
  layout: MutableRefObject<SaturnLayout>;
}) {
  const group = useRef<THREE.Group>(null);
  const color = useMemo(() => new THREE.Color(), []);

  const { geometry, positions, colors, sizes, opacities } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    /* Start scattered, so the planet forms on load as in the original. */
    for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 200;
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const opa = new Float32Array(count);
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geo.setAttribute("aOpacity", new THREE.BufferAttribute(opa, 1));
    return { geometry: geo, positions: pos, colors: col, sizes: size, opacities: opa };
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: { uPx: { value: 4 } },
      }),
    [],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state, delta) => {
    const { size, camera, clock } = state;
    const cam = camera as THREE.PerspectiveCamera;

    /* Frame the planet in the open space above the hero text: choose the
       camera distance so planet and rings fit both the gap's height and the
       canvas width, then lift the group to the gap's centre. */
    const H = Math.max(1, size.height);
    const W = Math.max(1, size.width);
    const { centerY, gap } = layout.current;
    const fill = Math.max(0.12, (gap * 0.86) / H);
    const visH = Math.max((HALF_HEIGHT * 2) / fill, (HALF_WIDTH * 2) / (0.94 * (W / H)));
    cam.position.z = visH / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
    if (group.current) {
      group.current.position.y = (0.5 - centerY / H) * visH;
      if (!reduceMotion) group.current.rotation.y += (delta * Math.PI * 2) / AUTO_ROTATE_PERIOD;
    }
    /* Point size in device pixels: a planet particle (size 0.72) reads as
       about 3.5 CSS px on a planet about 95 px in radius, and scales with the
       planet so a small phone planet does not turn into a blob. */
    const planetPx = (PLANET / visH) * H;
    material.uniforms.uPx.value =
      4.8 * state.viewport.dpr * THREE.MathUtils.clamp(planetPx / 95, 0.65, 1.15);

    const time = reduceMotion ? 0 : clock.getElapsedTime();
    const follow = reduceMotion ? 1 : 0.1;

    const TAU = Math.PI * 2;
    const phase = (((time / LOOP) % 1) + 1) % 1;
    const burst = smooth((phase - 0.25) / 0.23);
    const collapse = smooth((phase - 0.64) / 0.24);
    const explosion = burst * (1 - collapse);
    const spin = phase * TAU * Math.max(1, Math.round(SPIN * 3));
    const cs = Math.cos(spin);
    const sn = Math.sin(spin);
    const ct = Math.cos(TILT);
    const st = Math.sin(TILT);
    const inner = PLANET * 1.18;
    const outer = PLANET * RING;

    for (let i = 0; i < count; i++) {
      const h1 = (i * 0.61803398875) % 1;
      const h2 = (i * 0.75487766625) % 1;
      const h3 = (i * 0.569840291) % 1;
      const h4 = (i * 0.438579021) % 1;
      const h5 = (i * 0.328173921) % 1;
      const h6 = (i * 0.219471983) % 1;

      const fraction = i / count;
      const isPlanet = fraction < 0.6;
      const isRing = fraction >= 0.6 && fraction < 0.94;
      const isDust = fraction >= 0.94;

      /* Planet surface */
      const sphereU = h1 * 2 - 1;
      const sphereAngle = h2 * TAU;
      const sphereR = Math.sqrt(Math.max(0, 1 - sphereU * sphereU));
      const sx = sphereR * Math.cos(sphereAngle);
      const sy = sphereU;
      const sz = sphereR * Math.sin(sphereAngle);
      const terrain =
        Math.sin(sphereAngle * 11 + sphereU * 8) * 0.015 +
        Math.cos(sphereAngle * 23 - sphereU * 16) * 0.008;
      const surface = PLANET * (1 + terrain);
      const planetX = (sx * cs - sz * sn) * surface;
      const planetY = sy * surface;
      const planetZ = (sx * sn + sz * cs) * surface;

      /* Rings */
      const ringRadius = Math.sqrt(inner * inner + h1 * (outer * outer - inner * inner));
      const ringAngle = h2 * TAU + spin;
      const rx = Math.cos(ringAngle) * ringRadius;
      const ry = Math.sin(ringAngle) * ringRadius;
      const rz = (h3 - 0.5) * 0.65;
      const ringX = rx;
      const ringY = ry * ct - rz * st;
      const ringZ = ry * st + rz * ct;
      const ringBands = Math.sin(ringRadius * 2.8) * Math.cos(ringRadius * 9.5);
      const ringDensity = 0.65 + ringBands * 0.2 + Math.sin(ringRadius * 0.47) * 0.15;

      /* Atmospheric halo */
      const haloRadius = PLANET * (1.35 + h1 * (RING - 0.6));
      const haloAngle = h2 * TAU + spin;
      const haloX = Math.cos(haloAngle) * haloRadius;
      const haloY = Math.sin(haloAngle) * haloRadius * ct;
      const haloZ = Math.sin(haloAngle) * haloRadius * st + (h3 - 0.5) * 12;

      const coreX = isPlanet ? planetX : isRing ? ringX : haloX;
      const coreY = isPlanet ? planetY : isRing ? ringY : haloY;
      const coreZ = isPlanet ? planetZ : isRing ? ringZ : haloZ;

      /* Supernova */
      const dirZ = h3 * 2 - 1;
      const dirAngle = h4 * TAU;
      const dirR = Math.sqrt(Math.max(0, 1 - dirZ * dirZ));
      const dx = Math.cos(dirAngle) * dirR;
      const dy = Math.sin(dirAngle) * dirR;
      const distance = BLAST * (0.3 + Math.pow(h5, 0.7) * 1.4);
      const swirl = explosion * (3.5 + h6 * 6);
      const cw = Math.cos(swirl);
      const sw = Math.sin(swirl);
      const spiralX = dx * cw - dy * sw;
      const spiralY = dx * sw + dy * cw;
      const noiseX = Math.sin(h1 * 79 + phase * TAU) * Math.cos(h3 * 43 - phase * TAU);
      const noiseY = Math.sin(h2 * 67 - phase * TAU) * Math.cos(h4 * 89 + phase * TAU);
      const noiseZ = Math.sin(h5 * 97 + phase * TAU) * Math.cos(h6 * 53 - phase * TAU);

      let px = coreX + spiralX * distance * explosion + noiseX * CHAOS * explosion * 8;
      let py = coreY + spiralY * distance * explosion + noiseY * CHAOS * explosion * 8;
      let pz = coreZ + dirZ * distance * explosion * 0.85 + noiseZ * CHAOS * explosion * 8;
      const arm = Math.sin(h2 * 18 + phase * TAU * 2) * explosion * 5;
      px += spiralX * arm;
      py += spiralY * arm;
      const breathing = Math.sin(phase * TAU + h2 * 15) * 0.12 * (1 - explosion);
      px += sx * breathing;
      py += sy * breathing;
      pz += sz * breathing;

      const j = i * 3;
      positions[j] += (px - positions[j]) * follow;
      positions[j + 1] += (py - positions[j + 1]) * follow;
      positions[j + 2] += (pz - positions[j + 2]) * follow;

      /* Colour, in the amber scale: an umber and bronze banded planet, gold
         rings, pale halo, and a plasma of umber to gold in the supernova. */
      const bands = Math.sin(sphereU * 19 + sphereAngle * 2) * Math.cos(sphereU * 7);
      const clouds = Math.sin(sphereU * 39 + sphereAngle * 11);
      const rim = Math.pow(1 - Math.abs(sz), 5);
      const planetHue = 0.085 + bands * 0.02 + clouds * 0.008;
      const planetSat = 0.7 + h4 * 0.2;
      const planetLight = 0.3 + bands * 0.08 + h5 * 0.08 + rim * 0.12;
      const ringHue = 0.095 + ringBands * 0.015;
      const ringSat = 0.6 + h3 * 0.25;
      const ringLight = 0.36 + ringBands * 0.08 + h4 * 0.1;

      let hue = isPlanet ? planetHue : isRing ? ringHue : 0.11;
      let sat = isPlanet ? planetSat : isRing ? ringSat : 0.6;
      let light = isPlanet ? planetLight : isRing ? ringLight : 0.5 + h5 * 0.12;

      hue = hue * (1 - explosion) + (0.07 + h3 * 0.06) * explosion;
      sat = sat * (1 - explosion) + (0.65 + h4 * 0.3) * explosion;
      light = light * (1 - explosion) + (0.22 + h5 * 0.35) * explosion;

      const sparkle = Math.pow(Math.max(0, Math.sin(phase * TAU * 6 + h4 * 100)), 12);
      light -= sparkle * explosion * 0.1;

      color.setHSL(
        Math.max(0, Math.min(1, hue)),
        Math.max(0, Math.min(1, sat)),
        Math.max(0.05, Math.min(0.9, light)),
      );
      colors[j] = color.r;
      colors[j + 1] = color.g;
      colors[j + 2] = color.b;

      const baseSize = isPlanet ? 0.72 : isRing ? 0.46 : 0.25;
      const dustSize = 0.3 + h5 * 0.55 + sparkle * 0.45;
      sizes[i] = baseSize * (1 - explosion) + dustSize * explosion;

      let opacity = 0.95 * (1 - explosion) + (0.6 + h2 * 0.4) * explosion;
      if (isRing) opacity *= Math.max(0.35, ringDensity);
      if (isDust) opacity *= 0.48;
      opacities[i] = Math.max(0, Math.min(1, opacity));
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.aColor.needsUpdate = true;
    geometry.attributes.aSize.needsUpdate = true;
    geometry.attributes.aOpacity.needsUpdate = true;
  });

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}
