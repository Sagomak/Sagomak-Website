"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

/**
 * Cosmic Eye to Multiverse Odyssey, after
 * reusable-components/cosmic_eye_to_multiverse_odyssey.jsx.
 *
 * A continuous logarithmic camera flight through five realms on a loop: the
 * pupil of a human eye, a quantum neural helix, a spiral galaxy, the cosmic
 * web, and the multiverse, with a warp-stream tunnel for constant motion.
 * Geometry, timing and the 6-DOF camera gimbal are the original's.
 *
 * Redrawn for the site: every particle's hue is remapped into the amber scale
 * (umber to gold) keeping the original's variety, on the palette's darkest
 * ink (#05090F). Points blend additively, which gives the glow the original
 * got from bloom, without the post-processing passes. The original referenced
 * `scales` and `opacities` without declaring them; here they are the size and
 * opacity attributes.
 */

/* The original's tuned parameters. */
const FLIGHT_SPEED = 0.52;
/* Global clock rate: the whole flight (travel, sway, morphs) runs at 30%,
   a calm drift rather than a rush. */
const TIME_SCALE = 0.3;
const MANUAL_STAGE = 0;
const CAM_SWAY = 0.5;
const APERTURE = 1;
const VIBRANCE = 1.2;

const TAU = Math.PI * 2;
const PI = Math.PI;

/* Hue in the original (any colour) to a hue in the amber scale: 0.055 (deep
   amber-umber) to 0.13 (gold), so distinct colours stay distinct tones. */
const toAmber = (h: number) => 0.055 + 0.075 * (0.5 + 0.5 * Math.sin(h * TAU));

const thetaband = (fIdx: number, fPos: number) => 0.08 * Math.cos(fIdx * 0.5) + 0.05 * fPos;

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
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float depth = -mv.z;
    /* Perspective size, as the original's meshes had; nothing behind or
       grazing the camera, and a cap so a passing particle never floods. */
    gl_PointSize = depth < 2.0 ? 0.0 : min(42.0, aSize * uPx * (100.0 / depth));
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vOpacity;
  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    float core = 1.0 - smoothstep(0.0, 0.5, d);
    gl_FragColor = vec4(vColor * core * vOpacity, core * vOpacity);
  }
`;

export function CosmicOdyssey({
  count,
  reduceMotion,
  light = false,
}: {
  count: number;
  reduceMotion: boolean;
  /* On parchment: normal blending and deeper ambers, since adding light
     to a light ground would wash the particles out. */
  light?: boolean;
}) {
  const color = useMemo(() => new THREE.Color(), []);

  const { geometry, positions, colors, sizes, opacities } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 100;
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
        blending: light ? THREE.NormalBlending : THREE.AdditiveBlending,
        /* The fragment shader writes premultiplied colour. */
        premultipliedAlpha: light,
        uniforms: { uPx: { value: 2.2 } },
      }),
    [light],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state) => {
    material.uniforms.uPx.value = 2.2 * state.viewport.dpr;
    const time = reduceMotion ? 0 : state.clock.getElapsedTime() * TIME_SCALE;
    const follow = reduceMotion ? 1 : 0.1;
    const journey = time * FLIGHT_SPEED + MANUAL_STAGE;

    /* Camera gimbal: the same for every particle in a frame. */
    const camX = Math.sin(time * 0.52) * 5.5 * CAM_SWAY;
    const camY = Math.cos(time * 0.39) * 4.2 * CAM_SWAY;
    const camRoll = Math.sin(time * 0.34) * 0.24 * CAM_SWAY;
    const camPitch = Math.cos(time * 0.29) * 0.14 * CAM_SWAY;
    const camYaw = Math.sin(time * 0.23) * 0.16 * CAM_SWAY;
    const cY = Math.cos(camYaw);
    const sY = Math.sin(camYaw);
    const cP = Math.cos(camPitch);
    const sP = Math.sin(camPitch);
    const cR = Math.cos(camRoll);
    const sR = Math.sin(camRoll);

    for (let i = 0; i < count; i++) {
      const u = i / (count + 0.0001);
      let wx = 0;
      let wy = 0;
      let wz = 0;
      let hue = 0.55;
      let sat = 0.9;
      let lum = 0.55;
      let pScale = 1;
      let pAlpha = 0.85;

      const h1 = (i * 0.618033988749895) % 1;
      const h2 = (i * 0.381966011250105) % 1;
      const h3 = (i * 0.754877666246692) % 1;

      if (u < 0.9) {
        /* Dual-layer logarithmic scale engine: even and odd particles run
           staggered lifecycles, so one realm expands past the camera while
           the next emerges from the centre. */
        const layer = i & 1;
        const shiftedT = journey * 0.5 + (1 - layer) * 0.5;
        const cycleIdx = Math.floor(shiftedT);
        const p = shiftedT - cycleIdx;
        const stageId = (((cycleIdx * 2 + layer) % 5) + 5) % 5;
        const lu = u / 0.9;
        let lx = 0;
        let ly = 0;
        let lz = 0;

        if (stageId === 0) {
          /* Realm 0: the human eye */
          const pupilRad = 10 * APERTURE;
          const irisRad = 44;
          if (lu < 0.66) {
            const iu = lu / 0.66;
            const numFibers = 192;
            const fIdx = Math.floor(iu * numFibers);
            const fPos = iu * numFibers - fIdx;
            const baseAng = (fIdx / numFibers) * TAU + Math.sin(time * 0.25) * 0.04;
            const wave = Math.sin(fPos * PI * 3 + fIdx * 1.9) * 0.045 * Math.sin(fPos * PI);
            const ang = baseAng + wave;
            const pBreath = pupilRad * (1 + Math.sin(time * 1.8) * 0.06);
            const r = pBreath + fPos * (irisRad - pBreath);
            lx = Math.cos(ang) * r;
            ly = Math.sin(ang) * r;
            const collarette = Math.exp(-Math.pow((fPos - 0.26) * 8, 2)) * 2.2;
            lz = -fPos * 4.5 + collarette;
            if (fPos < 0.28) {
              hue = 0.085 + 0.03 * Math.sin(fIdx * 0.7);
              sat = 0.92;
              lum = 0.52 + (1 - fPos * 2.5) * 0.25;
            } else if (fPos < 0.86) {
              hue = 0.47 + thetaband(fIdx, fPos);
              sat = 0.86;
              lum = 0.36 + 0.28 * (Math.sin(fIdx * 3.7) * 0.5 + 0.5);
            } else {
              hue = 0.6;
              sat = 0.9;
              lum = 0.22 + (1 - fPos) * 1.2;
            }
            pScale = 0.95 + (1 - fPos) * 0.45;
          } else if (lu < 0.84) {
            const cu = (lu - 0.66) / 0.18;
            if (cu < 0.42) {
              const pu = cu / 0.42;
              const ang = pu * TAU * 3 + time * 0.4;
              const r = pupilRad * (0.94 + 0.08 * h1);
              lx = Math.cos(ang) * r;
              ly = Math.sin(ang) * r;
              lz = (h2 - 0.5) * 2.5 + 1.2;
              hue = 0.075;
              sat = 0.95;
              lum = 0.68 + 0.22 * Math.sin(ang * 12);
              pScale = 1.25;
            } else {
              const du = (cu - 0.42) / 0.58;
              const r = pupilRad * 0.6 + Math.sqrt(du) * (irisRad * 0.95);
              const ang = i * 2.3999632 + time * 0.15;
              lx = Math.cos(ang) * r;
              ly = Math.sin(ang) * r;
              const domeNorm = Math.min(1, r / irisRad);
              lz = Math.cos(domeNorm * PI * 0.5) * 14.5;
              const catchDist = Math.hypot(lx - 14, ly - 14);
              const isCatch = Math.max(0, 1 - catchDist * 0.09);
              hue = 0.54;
              sat = 0.75 - isCatch * 0.65;
              lum = 0.42 + isCatch * 0.55;
              pScale = 0.8 + isCatch * 1.1;
            }
          } else {
            const su = (lu - 0.84) / 0.16;
            const numVeins = 40;
            const vIdx = Math.floor(su * numVeins);
            const vFrac = su * numVeins - vIdx;
            const r = irisRad + vFrac * 28;
            const branch = ((i & 3) - 1.5) * vFrac * 0.14;
            const ang = (vIdx / numVeins) * TAU + Math.sin(vFrac * 9 + vIdx) * 0.08 + branch;
            lx = Math.cos(ang) * r;
            ly = Math.sin(ang) * r * (0.82 + 0.18 * Math.cos(ang));
            lz = -4.5 - Math.pow(vFrac, 1.4) * 18;
            const isCapillary = i % 3 === 0;
            hue = isCapillary ? 0.985 : 0.58;
            sat = isCapillary ? 0.88 : 0.25;
            lum = isCapillary ? 0.46 : 0.72 * (1 - vFrac * 0.5);
            pScale = isCapillary ? 0.9 : 0.75;
          }
        } else if (stageId === 1) {
          /* Realm 1: quantum neural helix and optic synapse tunnel */
          if (lu < 0.62) {
            const hu = lu / 0.62;
            const strand = i & 3;
            const isRung = i % 8 === 0;
            const zSpan = (hu - 0.5) * 92;
            const twist = hu * TAU * 3.5 - time * 1.4;
            const cageR = (13.5 + 3.5 * Math.sin(hu * PI * 3)) * APERTURE;
            if (isRung) {
              const rungSpan = (h1 - 0.5) * 1.6;
              const baseAng = twist + (strand & 1) * PI + rungSpan;
              const r = cageR * (0.72 + 0.28 * Math.cos(rungSpan));
              lx = Math.cos(baseAng) * r;
              ly = Math.sin(baseAng) * r;
              lz = zSpan;
              hue = 0.11 + 0.04 * Math.sin(hu * 12);
              sat = 0.95;
              lum = 0.68;
              pScale = 1.05;
            } else {
              const ang = twist + strand * (TAU * 0.25);
              const r = cageR + (h2 - 0.5) * 1.8;
              lx = Math.cos(ang) * r;
              ly = Math.sin(ang) * r;
              lz = zSpan;
              const pulse = Math.pow(Math.sin(hu * PI * 6 - time * 4.5) * 0.5 + 0.5, 4);
              hue = 0.52 + 0.09 * (strand * 0.25) + pulse * 0.06;
              sat = 0.92;
              lum = 0.48 + pulse * 0.45;
              pScale = 0.95 + pulse * 0.85;
            }
          } else {
            const nu = (lu - 0.62) / 0.38;
            const numAxons = 72;
            const aIdx = Math.floor(nu * numAxons);
            const aFrac = nu * numAxons - aIdx;
            const innerR = 15 * APERTURE;
            const r = innerR + aFrac * 52;
            const fork = ((i % 5) - 2) * aFrac * aFrac * 0.18;
            const ang = (aIdx / numAxons) * TAU + Math.sin(aFrac * 7 + aIdx) * 0.22 + fork;
            lx = Math.cos(ang) * r;
            ly = Math.sin(ang) * r;
            lz = Math.sin(aIdx * 1.7 + aFrac * 4) * 36;
            const signal = Math.pow(Math.sin(aFrac * PI * 4 - time * 5 + aIdx) * 0.5 + 0.5, 6);
            hue = 0.78 - aFrac * 0.26;
            sat = 0.9;
            lum = 0.35 + signal * 0.58;
            pScale = 0.8 + signal * 1.1;
          }
        } else if (stageId === 2) {
          /* Realm 2: grand design spiral galaxy and relativistic core */
          const coreClear = 9 * APERTURE;
          const tilt = 0.38;
          const cT = Math.cos(tilt);
          const sT = Math.sin(tilt);
          if (lu < 0.78) {
            const gu = lu / 0.78;
            const arm = i & 3;
            const rNorm = Math.pow(gu, 0.78);
            const r = coreClear + rNorm * 62;
            const spiralWind = Math.log(1 + rNorm * 6.5) * 2.55 + arm * (TAU * 0.25) - time * 0.38;
            const scatter = (h1 - 0.5) * (0.28 + rNorm * 0.42);
            const ang = spiralWind + scatter;
            const gx = Math.cos(ang) * r;
            const gy = Math.sin(ang) * r;
            const gz = (h2 - 0.5) * (7 * (1 - rNorm * 0.55)) + Math.sin(ang * 2) * (rNorm * rNorm * 5.5);
            lx = gx;
            ly = gy * cT - gz * sT;
            lz = gy * sT + gz * cT;
            if (i % 9 === 0) {
              hue = 0.91 + 0.04 * h3;
              sat = 0.95;
              lum = 0.65;
              pScale = 1.55;
            } else if (rNorm < 0.22) {
              hue = 0.09 + rNorm * 0.25;
              sat = 0.85;
              lum = 0.68 - rNorm * 0.5;
              pScale = 1.15;
            } else {
              hue = 0.56 + rNorm * 0.09 + (h3 - 0.5) * 0.04;
              sat = 0.88;
              lum = 0.46 + (1 - Math.abs(h1 - 0.5) * 2) * 0.32;
              pScale = 0.85 + h3 * 0.5;
            }
          } else {
            const ju = (lu - 0.78) / 0.22;
            const jetSide = i & 1 ? 1 : -1;
            const jetDist = ju * 48;
            const jetR = coreClear * 0.75 + Math.pow(ju, 1.3) * 14;
            const jetAng = ju * 18 - time * 3.5 + h1 * TAU;
            const jx = Math.cos(jetAng) * jetR;
            const jy = Math.sin(jetAng) * jetR;
            const jz = jetSide * jetDist;
            lx = jx;
            ly = jy * cT - jz * sT;
            lz = jy * sT + jz * cT;
            hue = 0.74 - ju * 0.18;
            sat = 0.92;
            lum = 0.62 + (1 - ju) * 0.32;
            pScale = 1 + (1 - ju) * 0.6;
          }
        } else if (stageId === 3) {
          /* Realm 3: the cosmic web */
          const numFilaments = 56;
          const fIdx = Math.floor(lu * numFilaments);
          const fFrac = lu * numFilaments - fIdx;
          const n1 = fIdx;
          const n2 = (fIdx * 7 + 3) % numFilaments;
          const phi1 = Math.acos(1 - 2 * ((n1 + 0.5) / numFilaments));
          const theta1 = n1 * 2.3999632 + time * 0.1;
          const rad1 = 16 * APERTURE + (fIdx % 3) * 18;
          const phi2 = Math.acos(1 - 2 * ((n2 + 0.5) / numFilaments));
          const theta2 = n2 * 2.3999632 + time * 0.1;
          const rad2 = 20 * APERTURE + ((fIdx + 1) % 3) * 20;
          const x1 = rad1 * Math.sin(phi1) * Math.cos(theta1);
          const y1 = rad1 * Math.sin(phi1) * Math.sin(theta1);
          const z1 = rad1 * Math.cos(phi1);
          const x2 = rad2 * Math.sin(phi2) * Math.cos(theta2);
          const y2 = rad2 * Math.sin(phi2) * Math.sin(theta2);
          const z2 = rad2 * Math.cos(phi2);
          const bow = Math.sin(fFrac * PI);
          const mx = x1 + (x2 - x1) * fFrac;
          const my = y1 + (y2 - y1) * fFrac;
          const mz = z1 + (z2 - z1) * fFrac;
          const gyroidX = Math.sin(my * 0.09 + time * 0.6) * Math.cos(mz * 0.09);
          const gyroidY = Math.sin(mz * 0.09 + time * 0.6) * Math.cos(mx * 0.09);
          const gyroidZ = Math.sin(mx * 0.09 + time * 0.6) * Math.cos(my * 0.09);
          const spread = (0.6 + bow * 2.2) * (h1 - 0.5);
          lx = mx + gyroidX * bow * 9 + spread * 2.5;
          ly = my + gyroidY * bow * 9 + (h2 - 0.5) * 2.5;
          lz = mz + gyroidZ * bow * 9 + (h3 - 0.5) * 2.5;
          const rXY = Math.hypot(lx, ly) + 0.001;
          const minCorridor = 10.5 * APERTURE;
          if (rXY < minCorridor) {
            const push = minCorridor / rXY;
            lx *= push;
            ly *= push;
          }
          const nodeProximity = Math.pow(Math.abs(fFrac - 0.5) * 2, 2.5);
          hue = 0.77 - nodeProximity * 0.69;
          sat = 0.92;
          lum = 0.36 + nodeProximity * 0.54;
          pScale = 0.8 + nodeProximity * 1.1;
        } else {
          /* Realm 4: the multiverse */
          const numBubbles = 16;
          const bIdx = Math.floor(lu * numBubbles);
          const bu = lu * numBubbles - bIdx;
          if (bIdx < 2) {
            const uTor = bu * TAU * 2 + time * 0.3;
            const vTor = i * 0.6180339887 * TAU + time * 0.9;
            const majR = 54;
            const minR = 8.5 + 3 * Math.cos(uTor * 3);
            const tr = majR + minR * Math.cos(vTor);
            lx = tr * Math.cos(uTor);
            ly = tr * Math.sin(uTor);
            lz = minR * Math.sin(vTor) * 2.2;
            hue = (0.55 + 0.25 * Math.sin(uTor * 2 + vTor)) % 1;
            sat = 0.9;
            lum = 0.54 + 0.25 * Math.cos(vTor);
            pScale = 0.95;
          } else {
            const bId = bIdx - 2;
            const bAngle = (bId / 14) * TAU + time * 0.18 * (bId & 1 ? 1 : -1);
            const bOrbit = 22 * APERTURE + (bId % 3) * 14.5;
            const bCenterZ = Math.sin(bId * 2.1 + time * 0.4) * 28;
            const cx = Math.cos(bAngle) * bOrbit;
            const cy = Math.sin(bAngle) * bOrbit;
            const bRadius = 6.8 + (bId % 4) * 1.9;
            const sPhi = Math.acos(1 - 2 * bu);
            const sTheta = i * 2.3999632 + time * 1.2;
            const isMembrane = i % 4 !== 0;
            const rShell = isMembrane ? bRadius : bRadius * Math.sqrt(h1);
            const sinP = Math.sin(sPhi);
            lx = cx + rShell * sinP * Math.cos(sTheta);
            ly = cy + rShell * sinP * Math.sin(sTheta);
            lz = bCenterZ + rShell * Math.cos(sPhi);
            const rim = Math.abs(Math.sin(sPhi));
            hue = (bId * 0.13 + rim * 0.28 + time * 0.08) % 1;
            sat = 0.94;
            lum = isMembrane ? 0.45 + rim * 0.42 : 0.78;
            pScale = isMembrane ? 0.85 + rim * 0.65 : 1.2;
          }
        }

        /* Logarithmic scale expansion along the curved flight path */
        const relP = p - 0.5;
        const zoomScale = Math.pow(7.5, relP * 2);
        const zFlight = relP * 145;
        const splineX = Math.sin(time * 0.65 - relP * 3.2) * relP * 36 * CAM_SWAY;
        const splineY = Math.cos(time * 0.48 - relP * 2.6) * relP * 28 * CAM_SWAY;
        wx = lx * zoomScale + splineX;
        wy = ly * zoomScale + splineY;
        wz = lz * zoomScale + zFlight;

        const smoothEnv = Math.pow(Math.max(0, Math.sin(p * PI)), 0.62);
        pAlpha = Math.min(1, smoothEnv * 0.95);
        pScale = pScale * (0.55 + 0.85 * Math.pow(p, 0.7)) * smoothEnv;
        lum = lum * (0.35 + 0.65 * smoothEnv) * VIBRANCE;
      } else {
        /* Warp-stream reference tunnel: constant optical flow */
        const wu = (u - 0.9) / 0.1;
        const streamZ = (wu + journey * 0.85) % 1;
        const relZ = streamZ - 0.5;
        const tunnelR = 14 * APERTURE + Math.pow(h1, 0.7) * 75;
        const tunnelAng = wu * TAU * 37 + time * 0.25;
        const pathX = Math.sin(time * 0.65 - relZ * 3.2) * relZ * 36 * CAM_SWAY;
        const pathY = Math.cos(time * 0.48 - relZ * 2.6) * relZ * 28 * CAM_SWAY;
        wx = Math.cos(tunnelAng) * tunnelR + pathX;
        wy = Math.sin(tunnelAng) * tunnelR + pathY;
        wz = relZ * 170;
        const streakEnv = Math.sin(streamZ * PI);
        hue = (0.52 + h2 * 0.18 + journey * 0.08) % 1;
        sat = 0.85;
        lum = (0.4 + streakEnv * 0.5) * VIBRANCE;
        pScale = (0.5 + streamZ * 1.4) * streakEnv;
        pAlpha = streakEnv * 0.75;
      }

      /* 6-DOF camera gimbal */
      const tx = wx - camX;
      const ty = wy - camY;
      const x1 = tx * cY - wz * sY;
      const z1 = tx * sY + wz * cY;
      const y2 = ty * cP - z1 * sP;
      const z2 = ty * sP + z1 * cP;
      const fx = x1 * cR - y2 * sR;
      const fy = x1 * sR + y2 * cR;

      const j = i * 3;
      positions[j] += (fx - positions[j]) * follow;
      positions[j + 1] += (fy - positions[j + 1]) * follow;
      positions[j + 2] += (z2 - positions[j + 2]) * follow;

      color.setHSL(
        toAmber(((hue % 1) + 1) % 1),
        Math.min(1, Math.max(0, sat * 0.95)),
        light
          ? Math.min(0.42, Math.max(0.2, 0.18 + lum * 0.3))
          : Math.min(0.85, Math.max(0, lum)),
      );
      colors[j] = color.r;
      colors[j + 1] = color.g;
      colors[j + 2] = color.b;
      sizes[i] = Math.min(3.5, Math.max(0.1, pScale));
      opacities[i] = Math.min(1, Math.max(0, pAlpha));
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.aColor.needsUpdate = true;
    geometry.attributes.aSize.needsUpdate = true;
    geometry.attributes.aOpacity.needsUpdate = true;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
