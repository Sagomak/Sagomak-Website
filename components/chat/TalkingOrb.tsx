"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

import { useTheme } from "@/components/theme";

/**
 * The talking sphere of the Sagomak app (OrbKit in the iOS project), ported
 * from Metal to WebGL. Same particles, same three layers of simplex noise,
 * same smoothing: at rest it breathes, while the agent types it swells into
 * soft lobes that follow a simulated voice.
 *
 * The page drives it through `signal`: how many characters of the agent's
 * replies are on screen, and whether the agent is "thinking". The sphere
 * derives the voice from how fast that count changes, so it moves only
 * while text is being typed and settles as soon as the typing stops.
 */

export type OrbSignal = {
  /** Characters of the agent's replies currently shown. */
  typedChars: number;
  /** True while the typing dots are on screen. */
  thinking: boolean;
};

const VERTEX = /* glsl */ `
attribute vec4 s0; // n, i, a, c
attribute vec4 s1; // h, d, random, 0

uniform vec4 uA; // time, flow, point scale, burst
uniform vec4 uB; // level, bass, mid, treble
uniform vec4 uC; // energy, hue, thinking, listen
uniform vec4 uD; // brightness, opacity, density, speaking

varying vec4 vColor;

// Simplex noise 3D (Ashima Arts, MIT).
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0))
                                 + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                                 + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0_ = floor(b0) * 2.0 + 1.0;
  vec4 s1_ = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0_.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1_.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

vec3 hsl2rgb(float h, float s, float l) {
  vec3 rgb = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return l + s * (rgb - 0.5) * (1.0 - abs(2.0 * l - 1.0));
}

void main() {
  float n = s0.x, ii = s0.y, a = s0.z, c = s0.w;
  float h = s1.x, d = s1.y;

  const float M = 6.28318530718;
  float time = uA.x, flow = uA.y, T = uA.w;
  float level = uB.x, bass = uB.y, mid = uB.z, treble = uB.w;
  float energy = uC.x, hue = uC.y, thinking = uC.z, listen = uC.w;
  float speaking = uD.w;

  float v = 2.0 * n - 1.0;
  float th = ii * M;
  float y = sqrt(max(0.0, 1.0 - v * v));
  vec3 dir = vec3(y * cos(th), v, y * sin(th));

  float n1 = snoise(dir * 1.25 + vec3(0.0, flow * 0.55, flow * 0.21));
  float n2 = snoise(dir * 2.6 + vec3(flow * 0.9, 0.0, -flow * 0.4));
  float n3 = snoise(dir * 5.5 + vec3(-flow * 1.7, flow * 1.3, 0.0));

  float idle = 0.035 * n1 + 0.012 * n2;
  float voice = energy * (0.24 * n1 + 0.06 * n2)
              + bass * 0.12 * n1
              + mid * 0.05 * n2
              + treble * 0.025 * n3;
  float disp = idle + voice;
  float swell = 1.0 + 0.10 * level + 0.03 * sin(time * 0.8);
  float R = 30.0 * swell;
  vec3 base = dir * R * (1.0 + disp);

  base += dir * sin(time * (2.0 + 3.0 * h) + d * M) * 0.25 * (0.3 + energy);

  float q = 2.0 * a - 1.0;
  float Yb = c * M;
  float Z = sqrt(max(0.0, 1.0 - q * q));
  float J = cos(Yb) * Z, S = sin(Yb) * Z;
  float K = 70.0 * (0.25 + 1.2 * pow(h, 0.7));
  float Q = T * (3.0 + 5.0 * d) + time * 0.6 * T;
  float en = J * cos(Q) - S * sin(Q), ei = J * sin(Q) + S * cos(Q);
  vec3 pos = base + vec3(en, ei, q * 0.85) * K * T;

  vec3 world = (modelMatrix * vec4(dir, 0.0)).xyz;
  float facing = smoothstep(-1.0, 1.0, world.z);

  float peak = clamp(disp * 3.0, -1.0, 1.0);
  float hh = hue + 0.018 * n2 - 0.02 * max(peak, 0.0) + thinking * 0.04 * sin(time * 1.5 + v * 3.0);
  float ss = 0.85 - 0.35 * max(peak, 0.0) * energy;
  float ll = 0.34 + 0.10 * c + 0.22 * max(peak, 0.0) + 0.10 * energy + 0.05 * listen + uD.x;
  ll = mix(ll, 0.25 + 0.35 * h, T);
  vec3 rgb = hsl2rgb(fract(hh), clamp(ss, 0.0, 1.0), clamp(ll, 0.05, 0.92));

  float size = (0.62 + 0.35 * h) * (1.0 + 0.5 * max(peak, 0.0) * energy + 0.15 * speaking * level);
  size = mix(size, 0.35 + 0.6 * h, T);
  float op = mix(0.28, 1.0, facing) * (0.75 + 0.25 * c);
  op = mix(op, 0.55 + 0.4 * ii, T);
  if (s1.z > 0.125) op *= uD.z;
  op *= uD.y;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = max(1.0, size * uA.z);
  vColor = vec4(rgb, clamp(op, 0.0, 1.0));
}
`;

const FRAGMENT = /* glsl */ `
varying vec4 vColor;
void main() {
  float dist = distance(gl_PointCoord, vec2(0.5));
  float core = 1.0 - smoothstep(0.12, 0.28, dist);
  float glow = (1.0 - smoothstep(0.18, 0.5, dist)) * 0.45;
  float alpha = vColor.a * max(core, glow);
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(vColor.rgb * alpha, alpha);
}
`;

/* OrbAppearance.dark and .light from the app. */
const APPEARANCE = {
  dark: { hue: 0.085, brightness: 0.12, opacity: 0.85, additive: true },
  light: { hue: 0.085, brightness: 0, opacity: 0.95, additive: false },
};

/* Particle seeds: the same low discrepancy sequences as OrbRenderer, in
   doubles, so the particles never band. */
function makeSeeds(count: number) {
  const s0 = new Float32Array(count * 4);
  const s1 = new Float32Array(count * 4);
  const fr = (k: number, td: number) => (k * td) % 1;
  for (let t = 0; t < count; t++) {
    const td = t + 0.5;
    const hash = Math.abs(Math.sin(td * 12.9898 + 78.233) * 43758.5453) % 1;
    s0.set([td / count, fr(0.61803398875, td), fr(0.569840291, td), fr(0.438579021, td)], t * 4);
    s1.set([fr(0.328173921, td), fr(0.219471983, td), hash, 0], t * 4);
  }
  return { s0, s1 };
}

export function TalkingOrb({
  signal,
  className,
  paused = false,
  particles,
  compact = false,
}: {
  signal: MutableRefObject<OrbSignal>;
  className?: string;
  /** Stop drawing while hidden under a sheet. */
  paused?: boolean;
  /** Fewer particles for a small sphere. */
  particles?: number;
  /** The app's compact style, for a small sphere: sparser, bigger points,
      filling its box. */
  compact?: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const theme = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = particles ?? (window.matchMedia("(max-width: 767px)").matches ? 8000 : 12000);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, premultipliedAlpha: true });
    } catch {
      return; // No WebGL: the page still reads without the sphere.
    }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 1, 2000);

    const { s0, s1 } = makeSeeds(count);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute("s0", new THREE.BufferAttribute(s0, 4));
    geometry.setAttribute("s1", new THREE.BufferAttribute(s1, 4));

    const uniforms = {
      uA: { value: new THREE.Vector4() },
      uB: { value: new THREE.Vector4() },
      uC: { value: new THREE.Vector4() },
      uD: { value: new THREE.Vector4() },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    points.rotation.order = "YXZ";
    points.rotation.x = -0.25;
    scene.add(points);

    let pointScale = 1;
    const resize = () => {
      const w = Math.max(host.clientWidth, 1);
      const h = Math.max(host.clientHeight, 1);
      renderer.setSize(w, h, false);
      const aspect = w / h;
      const tanHalf = Math.tan((40 * Math.PI) / 360);
      // Room for the voice lobes: the full style in the app, or the compact
      // one that fills the button.
      const extent = 30 * (compact ? 1.2 : 1.75);
      const distance = extent / (tanHalf * Math.min(1, aspect));
      camera.aspect = aspect;
      camera.position.z = distance;
      camera.updateProjectionMatrix();
      const pxPerUnit = (h * renderer.getPixelRatio()) / 2 / (distance * tanHalf);
      pointScale = pxPerUnit * 1.25 * (compact ? 2.3 : 1);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    /* Smoothed state, as OrbRenderer.updateState. */
    const st = { level: 0, bass: 0, mid: 0, treble: 0, energy: 0, burst: 0, thinking: 0, speaking: 0, activity: 0 };
    let rotation = 0;
    let flow = 0;
    let lastChars = signal.current.typedChars;
    const start = performance.now();
    let last = start;
    let frame = 0;
    let visible = true;

    const approach = (key: keyof typeof st, target: number, rate: number, dt: number) => {
      st[key] += (target - st[key]) * (1 - Math.exp(-rate * dt));
    };

    const draw = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const time = (now - start) / 1000;

      /* The voice: how fast the reply is being typed. A burst of scrolling
         types a burst of characters; the release keeps it from flickering
         between wheel ticks. */
      const chars = signal.current.typedChars;
      const rate = dt > 0 ? Math.abs(chars - lastChars) / dt : 0;
      lastChars = chars;
      const target = Math.min(1, rate / 40);
      approach("activity", target, target > st.activity ? 10 : 2.6, dt);
      const talking = st.activity > 0.02;

      /* Syllables and phrases, as the -orbDemo levels in the app. */
      const syllable = Math.max(0, Math.sin(time * 2 * Math.PI * 4.2)) * (0.6 + 0.4 * Math.sin(time * 1.3));
      const level = talking ? Math.min(1, 0.25 + 0.7 * syllable) * Math.min(1, st.activity * 1.4) : 0;
      const follow = (key: "level" | "bass" | "mid" | "treble", v: number) =>
        approach(key, v, v > st[key] ? 14 : 4, dt);
      follow("level", level);
      follow("bass", level * 0.8);
      follow("mid", level * 0.6);
      follow("treble", level * 0.35);
      approach("energy", level, level > st.energy ? 6 : 1.8, dt);
      const thinking = signal.current.thinking;
      approach("thinking", thinking ? 1 : 0, 3, dt);
      approach("speaking", talking ? 1 : 0, 4, dt);
      approach("burst", thinking ? 0.1 + 0.05 * Math.sin(time * 2.4) : 0, 6, dt);

      if (!reduceMotion) {
        rotation += dt * ((2 * Math.PI) / 40) * (1 + 2.5 * st.thinking + 1.2 * st.energy);
        flow += dt * (0.18 + 1.6 * st.energy + 0.9 * st.thinking);
      }
      points.rotation.y = rotation;

      const look = APPEARANCE[themeRef.current === "light" ? "light" : "dark"];
      const dst = look.additive ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor;
      if (material.blendDst !== dst) {
        material.blendDst = dst;
        material.needsUpdate = true;
      }
      uniforms.uA.value.set(reduceMotion ? 0 : time, flow, pointScale, st.burst);
      uniforms.uB.value.set(st.level, st.bass, st.mid, st.treble);
      uniforms.uC.value.set(st.energy, look.hue, st.thinking, 0);
      uniforms.uD.value.set(look.brightness, look.opacity, compact ? 0 : 1, st.speaking);

      if (!pausedRef.current) renderer.render(scene, camera);
      if (visible) frame = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    });
    io.observe(host);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [signal, particles, compact]);

  return <div ref={hostRef} aria-hidden className={className} />;
}
