/**
 * The tour's swarm: Sagomak as a cloud of particles that gathers into a
 * sphere, then flies over the page and points out whatever it is talking
 * about, each time in its own way.
 *
 * Depth is faked with two canvases. One sits behind the page content, one
 * in front of it, and every particle has a z: while z is negative it is
 * drawn behind (so a card hides it), while positive it is drawn in front.
 *
 * Particles live in page space: when the page scrolls they scroll with it.
 * So the swarm travels on its own, at its own pace, and the tour moves the
 * page after it (see `centroid`), never the other way round.
 *
 * Movement is a spring towards a moving target plus a little turbulence,
 * with a different stiffness per particle: the fast ones arrive first and
 * the rest stream behind, the way a swarm of insects travels.
 *
 * The particles can split in two groups with their own formation: after
 * the tour most of them stay in the big sphere and a few follow the cursor.
 */

/** A point the swarm can gather on; read every frame, so it can move. */
export type Point = { x: number; y: number; r: number; on?: boolean };

/* `lift` keeps the gesture above the page, header included: around the
   menu button the far half of a ring would otherwise go behind the bar. */
type Target = { els?: string; el?: Element; pad?: number; lift?: boolean };

export type Formation =
  /** A breathing sphere filling the element, or centred on a point. `r`
      fixes its radius; `lift` floats it above the page, header included. */
  | { kind: "sphere"; els?: string; el?: Element; at?: Point; r?: number; lift?: boolean }
  /** A small sphere on a moving point that, as the point moves, stretches
      into a comet: each particle follows where the point was a moment
      ago, so the tail retraces the exact path. */
  | { kind: "comet"; at: Point }
  /** A loose flock that wanders about the screen on its own; while the
      point is `on` (a finger on the glass) it is drawn to it and swirls
      round it, quickly, and when the point lets go it wanders off again
      from right there. */
  | { kind: "flock"; at: Point }
  /** A tilted ring turning around the element. */
  | ({ kind: "orbit" } & Target)
  /** Arrows all around, pointing in and bobbing. */
  | ({ kind: "arrows" } & Target)
  /** Corner brackets that snap into focus, with a line scanning inside. */
  | ({ kind: "brackets" } & Target)
  /** A wavy underline drawn from left to right, the pen made of particles. */
  | ({ kind: "underline" } & Target)
  /** Two comets running along the outline. */
  | ({ kind: "trace" } & Target);

type Box = { cx: number; cy: number; w: number; h: number; r?: number };

const TAU = Math.PI * 2;
/* Alpha steps the particles are drawn in, so each frame is a few fills. */
const LEVELS = 6;
/* Top speed in px/s: unhurried enough to follow with the eye. */
const CRUISE = 1100;
/* The comet's tail: how far back in time it reaches, and in how many steps. */
const TRAIL_SECONDS = 0.42;
const TRAIL_BINS = 32;

const ease = (x: number) => {
  const v = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - v, 3);
};
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export class Swarm {
  private back: CanvasRenderingContext2D;
  private front: CanvasRenderingContext2D;
  private n: number;
  /* Position, velocity, and per-particle constants, in flat arrays. */
  private px: Float32Array;
  private py: Float32Array;
  private pz: Float32Array;
  private vx: Float32Array;
  private vy: Float32Array;
  private vz: Float32Array;
  private ux: Float32Array; // direction on the unit sphere
  private uy: Float32Array;
  private uz: Float32Array;
  private k: Float32Array; // spring stiffness
  private phase: Float32Array;
  private speed: Float32Array;
  private band: Float32Array; // -1 to 1
  private q: Float32Array; // 0 to 1: where the particle sits in a shape
  private group: Float32Array; // below `share`: the second group
  private shade: Uint8Array;
  private thin: Uint8Array;
  /* How fine each particle is drawn, 0 to 1, easing towards its target:
     a particle never jumps from dust to full size or back. */
  private fine: Float32Array;
  /* The flock's centre: on the finger while it touches, otherwise easing
     back onto its wandering path. */
  private fx = -1;
  private fy = -1;
  private formation: Formation = { kind: "sphere", els: "#tour-orb" };
  private second: Formation | null = null;
  private mainSince = 0;
  private secondSince = 0;
  private share = 0;
  /* The share of the main group that is drawn, and where it is heading:
     away from the home page only a small sphere stays, the rest wait
     unseen and come back particle by particle. */
  private visible = 1;
  private visibleGoal = 1;
  private raf = 0;
  private last = 0;
  private t = 0;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private pulse = 0;
  /* How loud Sagomak is speaking right now, 0 to 1, and where it is
     heading: it opens quickly and settles a little slower, like a voice. */
  private voice = 0;
  private voiceGoal = 0;
  private scrollY: number | null = null;
  private reduced: boolean;
  private colors: [string, string] = ["232,160,32", "204,128,16"];
  private placed = false;
  /* Where the comet's point has been: x, y and time, newest last. */
  private hist: { x: number; y: number; t: number }[] = [];
  /* The trail sampled at evenly spaced delays, rebuilt every frame. */
  private trailX = new Float32Array(TRAIL_BINS);
  private trailY = new Float32Array(TRAIL_BINS);
  /* The target being worked out, without allocating per particle. */
  private tx = 0;
  private ty = 0;
  private tz = 0;

  constructor(back: HTMLCanvasElement, front: HTMLCanvasElement, reduced: boolean) {
    this.back = back.getContext("2d")!;
    this.front = front.getContext("2d")!;
    this.reduced = reduced;
    const small = window.innerWidth < 768;
    this.n = small ? 1700 : 3400;
    const n = this.n;
    this.px = new Float32Array(n);
    this.py = new Float32Array(n);
    this.pz = new Float32Array(n);
    this.vx = new Float32Array(n);
    this.vy = new Float32Array(n);
    this.vz = new Float32Array(n);
    this.ux = new Float32Array(n);
    this.uy = new Float32Array(n);
    this.uz = new Float32Array(n);
    this.k = new Float32Array(n);
    this.phase = new Float32Array(n);
    this.speed = new Float32Array(n);
    this.band = new Float32Array(n);
    this.q = new Float32Array(n);
    this.group = new Float32Array(n);
    this.shade = new Uint8Array(n);
    this.thin = new Uint8Array(n);
    this.fine = new Float32Array(n);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      /* Fibonacci sphere: an even spread of directions. */
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const a = golden * i;
      this.ux[i] = Math.cos(a) * r;
      this.uy[i] = y;
      this.uz[i] = Math.sin(a) * r;
      this.k[i] = 5 + Math.random() * 16;
      this.phase[i] = Math.random() * TAU;
      /* Most circle one way, a few the other: livelier rings. */
      this.speed[i] = (0.35 + Math.random() * 0.45) * (Math.random() < 0.14 ? -1 : 1);
      this.band[i] = (Math.random() - 0.5) * 2;
      this.q[i] = Math.random();
      this.group[i] = Math.random();
      this.shade[i] = Math.random() < 0.3 ? 1 : 0;
    }
    this.readColors();
    this.resize(back, front);
  }

  /** Re-read the palette, after a theme switch. */
  readColors() {
    const cs = getComputedStyle(document.documentElement);
    const hex = (v: string, fb: string) => {
      const m = /#([0-9a-f]{6})/i.exec(cs.getPropertyValue(v));
      if (!m) return fb;
      const n = parseInt(m[1], 16);
      return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
    };
    this.colors = [hex("--amber", "232,160,32"), hex("--amber-dim", "204,128,16")];
  }

  resize(back: HTMLCanvasElement, front: HTMLCanvasElement) {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    /* The canvas's own size, not window.innerWidth: that one counts the
       scrollbar, so the drawing came out squeezed toward the left. */
    this.w = back.clientWidth || document.documentElement.clientWidth;
    this.h = back.clientHeight || document.documentElement.clientHeight;
    for (const c of [back, front]) {
      c.width = Math.round(this.w * this.dpr);
      c.height = Math.round(this.h * this.dpr);
    }
    this.back.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.front.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  set(f: Formation) {
    if (f !== this.formation) this.mainSince = 0;
    this.formation = f;
  }

  /** Send a share of the particles (0 to 1) to a second formation, or call them back with null. */
  setSecond(f: Formation | null, share = 0.08) {
    if (f !== this.second) this.secondSince = 0;
    this.second = f;
    this.share = f ? share : 0;
  }

  /** How much of the main group shows, 0 to 1; it gets there gradually. */
  setVisible(v: number, now = false) {
    this.visibleGoal = clamp(v, 0, 1);
    if (now) this.visible = this.visibleGoal;
  }

  /** The loudness of the voice this frame, 0 to 1 (0 when silent). */
  speak(level: number) {
    this.voiceGoal = clamp(level, 0, 1);
  }

  /** A small burst, as a word is spoken. */
  kick(amount = 1) {
    this.pulse = Math.min(1.6, this.pulse + amount);
  }

  /** Where the main group is, on screen: the tour scrolls the page after it. */
  centroid() {
    let x = 0;
    let y = 0;
    let c = 0;
    for (let i = 0; i < this.n; i++) {
      if (this.second && this.group[i] < this.share) continue;
      x += this.px[i];
      y += this.py[i];
      c++;
    }
    return c ? { x: x / c, y: y / c } : { x: this.w / 2, y: this.h / 2 };
  }

  start() {
    if (this.raf) return;
    this.last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.step(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private boxes(f: Formation): Box[] {
    if (f.kind === "comet") return [{ cx: f.at.x, cy: f.at.y, w: 0, h: 0 }];
    if (f.kind === "flock") return [{ cx: this.fx, cy: this.fy, w: 0, h: 0 }];
    if (f.kind === "sphere" && f.at) return [{ cx: f.at.x, cy: f.at.y, w: 0, h: 0, r: f.at.r }];
    const out: Box[] = [];
    const add = (el: Element) => {
      const r = el.getBoundingClientRect();
      if (r.width || r.height) out.push({ cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height });
    };
    if (f.el) {
      if (f.el.isConnected) add(f.el);
    } else if (f.els) document.querySelectorAll(f.els).forEach(add);
    return out;
  }

  /** Where particle i belongs in formation f, around box b. */
  private place(f: Formation, b: Box, bi: number, sub: number, i: number, t: number, since: number) {
    const q = this.q[i];
    const band = this.band[i];
    const L = b.cx - b.w / 2;
    const T = b.cy - b.h / 2;
    switch (f.kind) {
      case "flock": {
        const a0 = this.phase[i];
        if (f.at.on) {
          /* Round the finger, close and quick, each at its own distance
             and in its own plane: a swarm, not a ring. */
          const a = a0 + t * this.speed[i] * 3.4;
          const r = 20 + 48 * q + 7 * Math.sin(t * 3.1 + a0 * 2);
          this.tx = b.cx + Math.cos(a) * r;
          this.ty = b.cy + Math.sin(a) * r * (0.7 + 0.3 * Math.sin(a0 * 5));
          this.tz = 170 + Math.sin(a) * 70;
        } else {
          /* A loose cloud, slowly turning and breathing as it drifts. */
          const a = a0 + t * this.speed[i] * 0.55;
          const r = 18 + 58 * q;
          this.tx = b.cx + Math.cos(a) * r + 14 * Math.sin(t * 0.8 + a0 * 3);
          this.ty = b.cy + Math.sin(a) * r * 0.75 + 12 * Math.cos(t * 0.7 + a0 * 2);
          this.tz = 160 + Math.cos(a) * 80;
        }
        return;
      }
      case "comet":
        this.tx = b.cx;
        this.ty = b.cy;
        this.tz = 200;
        return;
      case "sphere": {
        const R = f.r ?? b.r ?? Math.min(b.w, b.h) * 0.46;
        const x0 = this.ux[i];
        const y0 = this.uy[i];
        const z0 = this.uz[i];
        /* Breathing: slow waves over the surface. While it speaks the
           voice runs through it as tight, strong ripples spreading from
           its middle outwards. Every particle at the same spot moves the
           same way, so the waves stay compact instead of scattering. */
        const v = this.voice;
        const wave =
          1 +
          0.06 * Math.sin(y0 * 4 + t * 1.6 + this.phase[i] * 0.2) +
          0.05 * Math.sin(x0 * 3 - t * 1.1) +
          0.12 * this.pulse * Math.sin(y0 * 8 - t * 12) +
          v * (0.24 + 0.34 * Math.sin(Math.abs(y0) * 10 - t * 15) + 0.16 * Math.sin(x0 * 6 + z0 * 5 + t * 11));
        /* The sphere turns slowly about a tilted axis. */
        const ry = t * 0.32;
        const x1 = x0 * Math.cos(ry) + z0 * Math.sin(ry);
        const z1 = -x0 * Math.sin(ry) + z0 * Math.cos(ry);
        const y2 = y0 * 0.913 - z1 * 0.408;
        const z2 = y0 * 0.408 + z1 * 0.913;
        this.tx = b.cx + x1 * R * wave;
        this.ty = b.cy + y2 * R * wave;
        /* On the cursor it always floats above the page. */
        this.tz = z2 * R * wave + (b.r !== undefined || f.lift ? 280 : 0);
        return;
      }
      case "orbit": {
        const pad = f.pad ?? 26;
        const a = this.phase[i] + t * this.speed[i];
        /* Small elements get a tight ring, big ones a wide one. */
        const spread = Math.min(14, 4 + b.h * 0.12) + 10 * this.pulse + 26 * this.voice;
        const open = 1 + 0.5 * (1 - ease(since / 0.8));
        const rx = (b.w / 2 + pad + band * spread) * open;
        const rr = (b.h / 2 + pad * 0.8 + band * spread * 0.7) * open;
        const depth = clamp(b.w * 0.35, 40, 220);
        this.tx = b.cx + Math.cos(a) * rx;
        /* The ring's lower half is nearer than its upper half. */
        this.ty = b.cy + Math.sin(a) * rr + Math.sin(t * 2.1 + i) * Math.min(3, b.h * 0.05);
        this.tz = Math.sin(a) * depth + Math.cos(t * 1.3 + this.phase[i]) * 18 + (f.lift ? 260 : 0);
        return;
      }
      case "arrows": {
        const count = b.w > 220 ? 8 : 5;
        const j = sub % count;
        const pad = f.pad ?? 18;
        /* They fly in from far out, then bob towards the element, each a
           beat after the one before, slowly turning around it. */
        const off = pad + 8 + 9 * Math.sin(t * 4.2 - j * 0.9) + 160 * (1 - ease((since - j * 0.06) / 0.9));
        const a = (j / count) * TAU + t * 0.12 - Math.PI / 2;
        const ax = b.cx + Math.cos(a) * (b.w / 2 + off);
        const ay = b.cy + Math.sin(a) * (b.h / 2 + off);
        let dx = b.cx - ax;
        let dy = b.cy - ay;
        const dl = Math.hypot(dx, dy) || 1;
        dx /= dl;
        dy /= dl;
        const size = clamp(Math.min(b.w, b.h) * 0.16, 9, 24) * (1 + 0.25 * this.pulse + 0.7 * this.voice);
        let bx: number;
        let by: number;
        if (q < 0.56) {
          /* The two arms of the head. */
          const side = q < 0.28 ? -1 : 1;
          const s = (q % 0.28) / 0.28;
          bx = -dx * s * size * 0.75 - dy * side * s * size * 0.65;
          by = -dy * s * size * 0.75 + dx * side * s * size * 0.65;
        } else {
          /* The shaft. */
          const s = (q - 0.56) / 0.44;
          bx = -dx * s * size * 1.7;
          by = -dy * s * size * 1.7;
        }
        this.tx = ax + bx + band * 0.6;
        this.ty = ay + by + Math.sin(this.phase[i]) * 0.6;
        this.tz = 10 + band * 10;
        return;
      }
      case "brackets": {
        /* Four corners that close in like a camera finding focus. */
        const gap = (f.pad ?? 10) + 3 * Math.sin(t * 3 + bi) + 70 * (1 - ease(since / 0.7)) + 18 * this.voice;
        if (q < 0.8) {
          const c = sub % 4;
          const sx = c & 1 ? 1 : -1;
          const sy = c & 2 ? 1 : -1;
          const arm = clamp(Math.min(b.w, b.h) * 0.22, 10, 56);
          const kx = b.cx + sx * (b.w / 2 + gap);
          const ky = b.cy + sy * (b.h / 2 + gap);
          const u = q / 0.8;
          if (u < 0.5) {
            this.tx = kx - sx * (u / 0.5) * arm;
            this.ty = ky + band * 1.1;
          } else {
            this.tx = kx + band * 1.1;
            this.ty = ky - sy * ((u - 0.5) / 0.5) * arm;
          }
          this.tz = 60;
        } else {
          /* A line that sweeps up and down inside, reading it. */
          const s = (q - 0.8) / 0.2;
          const sweep = 0.5 - 0.5 * Math.cos(t * 1.7 + bi * 0.8);
          this.tx = L + 6 + s * (b.w - 12);
          this.ty = T + 6 + sweep * (b.h - 12) + band * 1.2;
          this.tz = 30;
        }
        return;
      }
      case "underline": {
        /* Drawn left to right; what is not drawn yet crowds at the pen. */
        const drawn = ease((since - 0.15) / 1.4);
        const y0 = T + b.h + (f.pad ?? 14);
        if (q < 0.82) {
          const s = q / 0.82;
          const at = Math.min(s, drawn);
          const x = L + at * b.w;
          this.tx = x + (s > drawn ? band * 6 : 0);
          this.ty = y0 + Math.sin(at * 14 - t * 2.4) * (4 + 14 * this.voice) + band * (s > drawn ? 6 : 1.6 + 10 * this.voice);
        } else {
          /* A small cloud hovering at the pen tip, then along the line. */
          const s = (q - 0.82) / 0.18;
          const px = L + drawn * b.w;
          const a = this.phase[i] + t * 3;
          this.tx = px + Math.cos(a) * 10 * s - (drawn >= 1 ? s * 30 * Math.sin(t + i) : 0);
          this.ty = y0 - 10 + Math.sin(a) * 10 * s;
        }
        this.tz = 50 + band * 20;
        return;
      }
      case "trace": {
        /* Two comets chasing each other round the outline. */
        const pad = f.pad ?? 10;
        const comet = sub % 2;
        const head = (t * 0.12 + comet * 0.5 + bi * 0.17) % 1;
        const tail = Math.pow(q, 2.2) * 0.2 * ease(since / 0.6);
        let s = head - tail;
        if (s < 0) s += 1;
        const W = b.w + pad * 2;
        const H = b.h + pad * 2;
        const x0 = L - pad;
        const y0 = T - pad;
        let d = s * (2 * W + 2 * H);
        let x: number;
        let y: number;
        if (d < W) {
          x = x0 + d;
          y = y0;
        } else if ((d -= W) < H) {
          x = x0 + W;
          y = y0 + d;
        } else if ((d -= H) < W) {
          x = x0 + W - d;
          y = y0 + H;
        } else {
          d -= W;
          x = x0;
          y = y0 + H - d;
        }
        const spread = 0.8 + q * 4 + 16 * this.voice * q;
        this.tx = x + band * spread;
        this.ty = y + Math.sin(this.phase[i]) * spread;
        /* Always in front of the card, the head nearest. */
        this.tz = 120 - q * 100;
        return;
      }
    }
  }

  private buildTrail(at: Point, t: number) {
    const h = this.hist;
    h.push({ x: at.x, y: at.y, t });
    while (h.length > 2 && h[1].t < t - TRAIL_SECONDS - 0.05) h.shift();
    let j = h.length - 1;
    for (let b = 0; b < TRAIL_BINS; b++) {
      const when = t - (b / (TRAIL_BINS - 1)) * TRAIL_SECONDS;
      while (j > 0 && h[j].t > when) j--;
      const a = h[j];
      const c = h[Math.min(j + 1, h.length - 1)];
      const span = c.t - a.t;
      const u = span > 0 ? Math.max(0, Math.min(1, (when - a.t) / span)) : 0;
      this.trailX[b] = a.x + (c.x - a.x) * u;
      this.trailY[b] = a.y + (c.y - a.y) * u;
    }
  }

  private step(dt: number) {
    this.t += dt;
    this.mainSince += dt;
    this.secondSince += dt;
    this.pulse *= Math.exp(-dt * 3.2);
    const dvo = this.voiceGoal - this.voice;
    this.voice += dvo * (1 - Math.exp(-dt * (dvo > 0 ? 28 : 9)));
    const dv = this.visibleGoal - this.visible;
    this.visible += Math.sign(dv) * Math.min(Math.abs(dv), dt * 1.4);
    const t = this.t;
    const n = this.n;
    const { px, py, pz, vx, vy, vz } = this;
    const mainF = this.formation;
    const secF = this.second;
    /* The flock's centre. While touched it sits on the finger; once let go
       it eases back onto a slow wandering path, from where it was, so
       nothing jumps. The path stays clear of the bar at the top. */
    if (secF && secF.kind === "flock") {
      const { w, h } = this;
      const px0 = w * (0.5 + 0.3 * Math.sin(t * 0.11) + 0.08 * Math.sin(t * 0.29 + 1.3));
      const py0 = h * (0.52 + 0.26 * Math.sin(t * 0.083 + 0.7) + 0.06 * Math.sin(t * 0.23));
      if (this.fx < 0) {
        this.fx = px0;
        this.fy = py0;
      }
      if (secF.at.on) {
        this.fx = secF.at.x;
        this.fy = secF.at.y;
      } else {
        const e = 1 - Math.exp(-dt * 0.6);
        this.fx += (px0 - this.fx) * e;
        this.fy += (py0 - this.fy) * e;
      }
    }

    const mainB = this.boxes(mainF);
    const secB = secF ? this.boxes(secF) : [];

    /* The comet's trail: record the point, then sample where it was at
       each delay along the tail. */
    if (secF && secF.kind === "comet") this.buildTrail(secF.at, t);
    const cosR = Math.cos(t * 0.6);
    const sinR = Math.sin(t * 0.6);

    /* Page space: when the page scrolls, everything scrolls with it. */
    const sy = window.scrollY;
    const shift = this.scrollY === null ? 0 : sy - this.scrollY;
    this.scrollY = sy;

    for (let i = 0; i < n; i++) {
      if (shift) py[i] -= shift;
      const second = secF !== null && this.group[i] < this.share;
      const f = second ? secF! : mainF;
      const boxes = second ? secB : mainB;
      /* Fine dust for the small spheres (the cursor's, the one resting on
         the menu button), so they read as a halo and not a blob. */
      this.thin[i] =
        (second && (f.kind === "comet" || f.kind === "flock")) || ("lift" in f && f.lift) ? 1 : 0;
      /* Gradual, except on the first frame: nothing to blend from yet. */
      this.fine[i] = this.placed ? this.fine[i] + (this.thin[i] - this.fine[i]) * Math.min(1, dt * 2.5) : this.thin[i];

      if (f.kind === "comet" && this.placed && !this.reduced) {
        /* Its place on a small turning sphere, like the big one... */
        const R = f.at.r;
        const x0 = this.ux[i];
        const y0 = this.uy[i];
        const z0 = this.uz[i];
        const x1 = x0 * cosR + z0 * sinR;
        const z1 = -x0 * sinR + z0 * cosR;
        const y2 = y0 * 0.913 - z1 * 0.408;
        /* ...centred on where the cursor was `lag` seconds ago. Most lag
           a little, a few a lot: the head stays full, the tail thins out
           and narrows towards its end. */
        const lag = Math.pow(this.q[i], 2.4);
        const bin = Math.min(TRAIL_BINS - 1, Math.round(lag * (TRAIL_BINS - 1)));
        const narrow = 1 - 0.75 * lag;
        const tx = this.trailX[bin] + x1 * R * narrow;
        const ty = this.trailY[bin] + y2 * R * narrow;
        /* Stiff and critically damped: it sticks to its spot without
           swinging, so tight bends stay tight. */
        const k = 260 + this.k[i] * 8;
        const c = 2 * Math.sqrt(k);
        vx[i] += ((tx - px[i]) * k - vx[i] * c) * dt;
        vy[i] += ((ty - py[i]) * k - vy[i] * c) * dt;
        px[i] += vx[i] * dt;
        py[i] += vy[i] * dt;
        pz[i] += (200 - pz[i]) * Math.min(1, dt * 4);
        continue;
      }

      if (!boxes.length) {
        /* Nothing to gather on: drift and slow down. */
        vx[i] *= 1 - dt * 1.5;
        vy[i] *= 1 - dt * 1.5;
        vz[i] *= 1 - dt * 1.5;
        px[i] += vx[i] * dt;
        py[i] += vy[i] * dt;
        pz[i] += vz[i] * dt;
        continue;
      }

      const bi = i % boxes.length;
      const sub = Math.floor(i / boxes.length);
      this.place(f, boxes[bi], bi, sub, i, t, second ? this.secondSince : this.mainSince);
      const { tx, ty, tz } = this;

      if (!this.placed || this.reduced) {
        px[i] = tx;
        py[i] = ty;
        pz[i] = tz;
        vx[i] = vy[i] = vz[i] = 0;
        continue;
      }

      /* A damped spring to the target, plus turbulence that bends the
         paths so the swarm never flies in straight lines. Strong while
         travelling, faint once in place: the shape stays crisp, the
         flight stays wild. */
      /* The flock is lazy while it wanders and quick round a finger. */
      const k = !second
        ? /* Stiffer while it speaks, so the particles keep up with the
             ripples instead of trailing behind them. */
          f.kind === "sphere"
          ? this.k[i] * (1 + 5 * this.voice)
          : this.k[i]
        : f.kind === "flock"
          ? this.k[i] * (f.at.on ? 3.4 : 1.3)
          : this.k[i] * 2.2;
      const c = 2 * Math.sqrt(k) * 0.62;
      const s = this.phase[i];
      const nx = Math.sin(py[i] * 0.012 + t * 1.3 + s) + Math.sin(pz[i] * 0.02 + t * 0.7);
      const ny = Math.cos(px[i] * 0.011 - t * 1.1 + s) + Math.sin(pz[i] * 0.017 - t);
      const nz = Math.sin((px[i] + py[i]) * 0.008 + t * 1.7 + s);
      const far = Math.hypot(tx - px[i], ty - py[i]);
      const turb = 10 + 150 * Math.min(1, far / 160);
      vx[i] += ((tx - px[i]) * k - vx[i] * c + nx * turb) * dt;
      vy[i] += ((ty - py[i]) * k - vy[i] * c + ny * turb) * dt;
      vz[i] += ((tz - pz[i]) * k - vz[i] * c + nz * turb) * dt;
      const top = second ? 3200 : CRUISE;
      const sp = Math.hypot(vx[i], vy[i]);
      if (sp > top) {
        vx[i] *= top / sp;
        vy[i] *= top / sp;
      }
      px[i] += vx[i] * dt;
      py[i] += vy[i] * dt;
      pz[i] += vz[i] * dt;
    }
    this.placed = true;
    this.draw();
  }

  private draw() {
    const { back, front, w, h, n, px, py, pz } = this;
    back.clearRect(0, 0, w, h);
    front.clearRect(0, 0, w, h);
    /* One path per canvas, shade and alpha step: a handful of fills per
       frame instead of one per particle. */
    const paths: Path2D[] = [];
    for (let j = 0; j < 4 * LEVELS; j++) paths.push(new Path2D());
    const share = this.second ? this.share : 0;
    const shown = Math.max(this.visible, share);
    for (let i = 0; i < n; i++) {
      if (this.group[i] >= shown) continue;
      const x = px[i];
      const y = py[i];
      if (x < -20 || y < -20 || x > w + 20 || y > h + 20) continue;
      const z = pz[i];
      let size: number;
      let level: number;
      /* Nearer: bigger and brighter. The small groups (cursor, finger,
         the halo on the menu button) are fine dust instead, and a particle
         passing from one to the other changes size gradually. */
      const near = Math.max(0, Math.min(1, (z + 260) / 520));
      const f = this.fine[i];
      size = (0.9 + near * 1.6) * (1 - f) + 1.15 * f;
      level = Math.round(Math.min(LEVELS - 1, Math.floor(near * LEVELS)) * (1 - f) + 3 * f);
      const j = ((z > 0 ? 2 : 0) + this.shade[i]) * LEVELS + level;
      paths[j].rect(x - size / 2, y - size / 2, size, size);
    }
    for (let j = 0; j < paths.length; j++) {
      const layer = Math.floor(j / LEVELS);
      const ctx = layer >= 2 ? front : back;
      const alpha = 0.22 + (((j % LEVELS) + 0.5) / LEVELS) * 0.72;
      ctx.fillStyle = `rgba(${this.colors[layer % 2]},${alpha.toFixed(2)})`;
      ctx.fill(paths[j]);
    }
  }
}
