/* Hand-drawn shapes, as SVG path data.

   Everything here is seeded: the same seed and size give the same strokes,
   so a card does not change its outline between renders, and two cards
   side by side are never quite the same. The look follows Excalidraw: one
   slightly irregular line, gone over twice, the second pass a little off
   the first and running past where it started. */

export type Pt = [number, number];

/** A small seeded generator (Park and Miller). */
export function rng(seed: number) {
  let s = Math.abs(Math.floor(seed)) % 2147483646 || 1;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return { r, R: (a: number) => (r() - 0.5) * 2 * a };
}

/** A number from a string, to seed a shape by its text or id. */
export function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0) % 2147483646 || 7;
}

const f = (n: number) => (Math.round(n * 10) / 10).toString();

/** A smooth curve through the points (Catmull-Rom as cubic Béziers). */
export function smooth(p: Pt[], closed = false) {
  if (p.length < 2) return "";
  const at = (i: number): Pt =>
    closed ? p[(i + p.length) % p.length] : p[Math.max(0, Math.min(p.length - 1, i))];
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  const n = closed ? p.length : p.length - 1;
  const t = 1 / 6;
  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    d += `C${f(p1[0] + (p2[0] - p0[0]) * t)} ${f(p1[1] + (p2[1] - p0[1]) * t)} ${f(p2[0] - (p3[0] - p1[0]) * t)} ${f(p2[1] - (p3[1] - p1[1]) * t)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? d + "Z" : d;
}

/** The outline of a rounded rectangle as points, each side bowed a touch. */
function roundRectPoints(x: number, y: number, w: number, h: number, r: number, R: (a: number) => number): Pt[] {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  const pts: Pt[] = [];
  const side = (a: Pt, b: Pt) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(len / 46));
    const bow = R(Math.min(1.8, 0.4 + len * 0.004));
    const nx = -(b[1] - a[1]) / (len || 1), ny = (b[0] - a[0]) / (len || 1);
    for (let i = 0; i < n; i++) {
      const t = i / n, k = Math.sin(Math.PI * t) * bow;
      pts.push([a[0] + (b[0] - a[0]) * t + nx * k + R(0.3), a[1] + (b[1] - a[1]) * t + ny * k + R(0.3)]);
    }
  };
  const corner = (cx: number, cy: number, a0: number) => {
    const rr = r * (1 + R(0.12));
    if (rr < 1) return;
    for (let i = 0; i < 3; i++) {
      const a = a0 + (Math.PI / 2) * (i / 3);
      pts.push([cx + Math.cos(a) * rr + R(0.25), cy + Math.sin(a) * rr + R(0.25)]);
    }
  };
  side([x + r, y], [x + w - r, y]);
  corner(x + w - r, y + r, -Math.PI / 2);
  side([x + w, y + r], [x + w, y + h - r]);
  corner(x + w - r, y + h - r, 0);
  side([x + w - r, y + h], [x + r, y + h]);
  corner(x + r, y + h - r, Math.PI / 2);
  side([x, y + h - r], [x, y + r]);
  corner(x + r, y + r, Math.PI);
  return pts;
}

/**
 * A hand-drawn rounded rectangle: `fill`, a closed shape to paint, and
 * `strokes`, two passes of open line. The second pass starts somewhere
 * else and overshoots, as a pen going round twice would.
 */
export function roughRect(w: number, h: number, radius: number, seed: number, inset = 0) {
  const { r, R } = rng(seed);
  const x = inset, y = inset, W = w - inset * 2, H = h - inset * 2;
  const base = roundRectPoints(x, y, W, H, radius, R);
  const fill = smooth(base, true);
  const strokes: string[] = [];
  for (let pass = 0; pass < 2; pass++) {
    const pts = roundRectPoints(x + R(0.6), y + R(0.6), W + R(0.8), H + R(0.8), radius, R);
    const start = Math.floor(r() * pts.length);
    const loop = pts.slice(start).concat(pts.slice(0, start));
    /* Run on past the start: a third of a side, give or take. */
    const extra = 1 + Math.floor(r() * 2);
    for (let i = 0; i < extra; i++) loop.push([loop[i][0] + R(0.7), loop[i][1] + R(0.7)]);
    strokes.push(smooth(loop));
  }
  return { fill, strokes };
}

/** A loose ellipse drawn in one and a bit turns, as around a word. */
export function roughEllipse(cx: number, cy: number, rx: number, ry: number, seed: number, turns = 1.15) {
  const { r, R } = rng(seed);
  const pts: Pt[] = [];
  const a0 = -Math.PI * (0.6 + r() * 0.3);
  const n = Math.round(14 * turns);
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = a0 + Math.PI * 2 * turns * t;
    const grow = 1 + t * 0.08 + R(0.025);
    pts.push([cx + Math.cos(a) * rx * grow, cy + Math.sin(a) * ry * grow]);
  }
  return smooth(pts);
}

/** A line from a to b with a slight bow and wobble. */
export function roughLine(a: Pt, b: Pt, seed: number) {
  const { R } = rng(seed);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(2, Math.round(len / 40));
  const nx = -(b[1] - a[1]) / (len || 1), ny = (b[0] - a[0]) / (len || 1);
  const bow = R(Math.min(2, len * 0.01));
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, k = Math.sin(Math.PI * t) * bow;
    pts.push([a[0] + (b[0] - a[0]) * t + nx * k + R(0.4), a[1] + (b[1] - a[1]) * t + ny * k + R(0.4)]);
  }
  return smooth(pts);
}

/**
 * Hatching inside a set of axis-aligned boxes: short parallel strokes at
 * 45 degrees, cut to each box, back and forth. Each stroke carries its
 * place in the sweep (0 to 1), so the page can colour the area in.
 */
export function hatchBoxes(boxes: [number, number, number, number][], gap: number, seed: number) {
  const { R } = rng(seed);
  const out: { d: string; at: number }[] = [];
  const all: { d: string; key: number }[] = [];
  for (const [bx, by, bw, bh] of boxes) {
    /* Lines x + y = c, for c across the box. */
    for (let c = bx + by + gap * 0.5; c < bx + bw + by + bh; c += gap + R(gap * 0.18)) {
      const xs = Math.max(bx, c - (by + bh)), xe = Math.min(bx + bw, c - by);
      if (xe - xs < 0.8) continue;
      let s: Pt = [xs + R(0.4), c - xs + R(0.4)], e: Pt = [xe + R(0.4), c - xe + R(0.4)];
      if (all.length % 2) [s, e] = [e, s];
      all.push({ d: `M${f(s[0])} ${f(s[1])}L${f(e[0])} ${f(e[1])}`, key: c });
    }
  }
  const lo = Math.min(...all.map((a) => a.key)), hi = Math.max(...all.map((a) => a.key));
  for (const a of all) out.push({ d: a.d, at: hi > lo ? (a.key - lo) / (hi - lo) : 0 });
  return out;
}

/**
 * A sheet of paper, like a sticky note, with its bottom right corner
 * folded over. Returns the sheet (fill and two pencil passes along its
 * edge) and the flap (fill and outline), all in the box 0..w, 0..h.
 */
export function roughNote(w: number, h: number, fold: number, seed: number) {
  const { R } = rng(seed);
  const F = Math.min(fold, w / 3, h / 3);
  const edge = (a: Pt, b: Pt, j: number): Pt[] => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(len / 45));
    const out: Pt[] = [];
    for (let i = 0; i < n; i++) {
      const t = i / n;
      out.push([a[0] + (b[0] - a[0]) * t + (i ? R(j) : 0), a[1] + (b[1] - a[1]) * t + (i ? R(j) : 0)]);
    }
    return out;
  };
  const corners = (j: number): Pt[] => [
    [R(j), R(j)],
    [w + R(j), R(j)],
    [w + R(j), h - F + R(j)],
    [w - F + R(j), h + R(j)],
    [R(j), h + R(j)],
  ];
  const outline = (j: number) => {
    const c = corners(j);
    const pts: Pt[] = [];
    for (let i = 0; i < c.length; i++) pts.push(...edge(c[i], c[(i + 1) % c.length], 0.5));
    return pts;
  };
  const fill = smooth(outline(0.3), true);
  const strokes = [0, 1].map(() => {
    const pts = outline(0.8);
    pts.push([pts[0][0] + R(0.6), pts[0][1] + R(0.6)], [pts[1][0] + R(0.6), pts[1][1] + R(0.6)]);
    return smooth(pts);
  });
  /* The flap: the corner turned back over the sheet, its tip a little
     curled away from the paper. */
  const tip: Pt = [w - F * 0.92 + R(0.8), h - F * 0.92 + R(0.8)];
  const a: Pt = [w, h - F];
  const b: Pt = [w - F, h];
  const flap = `M${a[0]} ${a[1]} Q${(a[0] + tip[0]) / 2 + 1.5} ${(a[1] + tip[1]) / 2 - 0.5} ${tip[0]} ${tip[1]} Q${(b[0] + tip[0]) / 2 - 0.5} ${(b[1] + tip[1]) / 2 + 1.5} ${b[0]} ${b[1]} Z`;
  const flapLine = `M${a[0] + R(0.5)} ${a[1] + R(0.5)} Q${(a[0] + tip[0]) / 2 + 1.5} ${(a[1] + tip[1]) / 2 - 0.5} ${tip[0]} ${tip[1]} Q${(b[0] + tip[0]) / 2 - 0.5} ${(b[1] + tip[1]) / 2 + 1.5} ${b[0] + R(0.5)} ${b[1] + R(0.5)}`;
  return { fill, strokes, flap, flapLine };
}

/**
 * Any straight-sided shape drawn by hand: the corners as given, each side
 * a little wavy. Returns a fill and two pencil passes along the edge.
 */
export function roughPoly(corners: Pt[], seed: number, closed = true) {
  const { R } = rng(seed);
  const outline = (j: number) => {
    const pts: Pt[] = [];
    const n = closed ? corners.length : corners.length - 1;
    for (let i = 0; i < n; i++) {
      const a = corners[i], b = corners[(i + 1) % corners.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const k = Math.max(1, Math.round(len / 45));
      for (let s = 0; s < k; s++) {
        const t = s / k;
        pts.push([a[0] + (b[0] - a[0]) * t + R(s ? j : j * 0.6), a[1] + (b[1] - a[1]) * t + R(s ? j : j * 0.6)]);
      }
    }
    if (!closed) pts.push([corners[corners.length - 1][0] + R(j), corners[corners.length - 1][1] + R(j)]);
    return pts;
  };
  const fill = smooth(outline(0.3), closed);
  const strokes = [0, 1].map(() => {
    const pts = outline(0.8);
    if (closed) pts.push([pts[0][0] + R(0.6), pts[0][1] + R(0.6)], [pts[1][0] + R(0.6), pts[1][1] + R(0.6)]);
    return smooth(pts);
  });
  return { fill, strokes };
}
