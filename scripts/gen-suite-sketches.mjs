/* Draws the four suite sketches in pencil and writes them to
   components/suiteSketches.ts.

   Every contour is gone over two or three times with thin, slightly
   misaligned strokes that run past the corners; the shaded parts are
   hatched. The hatching is cut to each shape here, line by line, so the
   page can draw it one stroke at a time when a card is hovered.

   The strokes are random but seeded: running this again gives the same
   drawings. Run with: node scripts/gen-suite-sketches.mjs */

import { writeFileSync } from "node:fs";

let seed = 5;
const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = (a) => (r() - 0.5) * 2 * a;
const f = (n) => n.toFixed(1);
const dstr = (p) => p.map((q, i) => (i ? "L" : "M") + f(q[0]) + " " + f(q[1])).join("");

function sub(pts) {
  const o = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9));
    for (let k = 0; k < n; k++) o.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  o.push(pts[pts.length - 1]);
  return o;
}

function sketch() {
  const lines = [];
  const hatch = [];

  function stroke(pts, cls, passes = 3) {
    const ws = [0.95, 0.6, 0.45],
      os = [0.9, 0.55, 0.45];
    for (let k = 0; k < passes; k++) {
      const sx = R(0.9),
        sy = R(0.9);
      const p = sub(pts).map((q) => [q[0] + sx + R(0.55), q[1] + sy + R(0.55)]);
      const a = p[0], b = p[1], y = p[p.length - 1], z = p[p.length - 2];
      const e1 = 1 + r() * 2.5, e2 = 1 + r() * 2.5;
      const l1 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      const l2 = Math.hypot(y[0] - z[0], y[1] - z[1]) || 1;
      p.unshift([a[0] + ((a[0] - b[0]) / l1) * e1, a[1] + ((a[1] - b[1]) / l1) * e1]);
      p.push([y[0] + ((y[0] - z[0]) / l2) * e2, y[1] + ((y[1] - z[1]) / l2) * e2]);
      lines.push(`<path class="${cls}" d="${dstr(p)}" stroke-width="${ws[k]}" opacity="${os[k]}"/>`);
    }
  }
  const poly = (pts, cls, close) => stroke(close ? pts.concat([pts[0], pts[1]]) : pts, cls);
  function circ(cx, cy, rx, ry, cls) {
    for (let k = 0; k < 2; k++) {
      const a0 = r() * 6.28, sw = 6.28 + 0.5, p = [];
      const n = Math.max(14, Math.round((rx + ry) / 2));
      for (let i = 0; i <= n; i++) {
        const a = a0 + (sw * i) / n;
        p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
      }
      stroke(p, cls, k ? 1 : 2);
    }
  }

  /* Where a line crosses the shape: pairs of [t0, t1] along it. */
  function cut(p0, p1, shape) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    if (shape.c) {
      const [cx, cy, rx, ry] = shape.c;
      const ox = (p0[0] - cx) / rx, oy = (p0[1] - cy) / ry, vx = dx / rx, vy = dy / ry;
      const A = vx * vx + vy * vy, B = 2 * (ox * vx + oy * vy), C = ox * ox + oy * oy - 1;
      const disc = B * B - 4 * A * C;
      if (disc <= 0) return [];
      const s = Math.sqrt(disc);
      return [[(-B - s) / (2 * A), (-B + s) / (2 * A)]];
    }
    const ts = [], P = shape.p;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      const ex = b[0] - a[0], ey = b[1] - a[1];
      const den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((a[0] - p0[0]) * ey - (a[1] - p0[1]) * ex) / den;
      const u = ((a[0] - p0[0]) * dy - (a[1] - p0[1]) * dx) / den;
      if (u >= 0 && u < 1) ts.push(t);
    }
    ts.sort((x, y) => x - y);
    const o = [];
    for (let i = 0; i + 1 < ts.length; i += 2) o.push([ts[i], ts[i + 1]]);
    return o;
  }

  /* Hatching, stroke by stroke and back and forth as a hand would. Each
     stroke carries its place in the sweep (--i, 0 to 1) so the page can
     shade the shape from one side to the other. */
  function hatchIn(shape, cls, gap, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pts = shape.c ? [[shape.c[0], shape.c[1]]] : shape.p;
    const cx = pts.reduce((s, q) => s + q[0], 0) / pts.length;
    const cy = pts.reduce((s, q) => s + q[1], 0) / pts.length;
    const out = [];
    let flip = false;
    for (let d = -90; d < 90; d += gap + R(0.6)) {
      const x0 = cx - sa * d, y0 = cy + ca * d;
      const p0 = [x0 - ca * 120 + R(2), y0 - sa * 120 + R(2)];
      const p1 = [x0 + ca * 120 + R(2), y0 + sa * 120 + R(2)];
      for (const [t0, t1] of cut(p0, p1, shape)) {
        const L = 240 * (t1 - t0);
        if (L < 1.2) continue;
        const a = t0 + R(0.8) / 240, b = t1 + R(1.2) / 240;
        let s = [p0[0] + (p1[0] - p0[0]) * a, p0[1] + (p1[1] - p0[1]) * a];
        let e = [p0[0] + (p1[0] - p0[0]) * b, p0[1] + (p1[1] - p0[1]) * b];
        if (flip) [s, e] = [e, s];
        flip = !flip;
        out.push({ cls, d: dstr([s, e]), o: (0.55 + R(0.15)).toFixed(2) });
      }
    }
    out.forEach((h, i) => {
      const at = out.length > 1 ? i / (out.length - 1) : 0;
      hatch.push(
        `<path class="${h.cls}" d="${h.d}" stroke-width="0.5" opacity="${h.o}" pathLength="1" style="--i:${at.toFixed(2)}"/>`,
      );
    });
  }

  return { stroke, poly, circ, hatchIn, lines, hatch };
}

const P = "p", A = "a";
const out = {};

/* MySmartMates: a hand touching a small network. */
{
  const { stroke, poly, circ, hatchIn, lines, hatch } = sketch();
  const cuff = [[18, 70], [46, 66], [50, 104], [20, 108]];
  poly(cuff, P, true);
  hatchIn({ p: cuff }, P, 3, -0.9);
  poly([[48, 72], [70, 65], [96, 61], [146, 57], [151, 59], [152, 64], [147, 67], [100, 70]], P);
  poly([[100, 70], [104, 75], [103, 81], [96, 83], [88, 82]], P);
  poly([[88, 82], [93, 87], [91, 93], [82, 94], [76, 92]], P);
  poly([[76, 92], [80, 97], [76, 102], [64, 102], [50, 103]], P);
  poly([[70, 69], [90, 71], [99, 75], [96, 79], [84, 77]], P);
  hatchIn({ p: [[50, 90], [76, 92], [80, 97], [76, 102], [50, 103]] }, P, 2.6, -0.9);
  const nd = [[178, 38], [206, 28], [218, 58], [192, 72], [168, 64]];
  for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 3], [1, 3]]) stroke([nd[i], nd[j]], P, 2);
  stroke([[152, 61], [168, 64]], A, 2);
  nd.forEach((q, i) => {
    circ(q[0], q[1], 5, 5, i === 4 ? A : P);
    hatchIn({ c: [q[0], q[1], 5, 5] }, i === 4 ? A : P, i === 4 ? 1.6 : 2.2, 0.8);
  });
  out.mysmartmates = { lines, hatch };
}

/* MyCameraRoll: the camera, its lens shaded dark. */
{
  const { stroke, poly, circ, hatchIn, lines, hatch } = sketch();
  poly([[66, 50], [174, 48], [176, 112], [68, 114]], P, true);
  poly([[92, 50], [100, 38], [132, 37], [140, 48]], P);
  poly([[76, 44], [90, 43], [90, 49], [76, 50]], P, true);
  hatchIn({ p: [[66, 50], [84, 50], [84, 113], [68, 114]] }, P, 2.8, -0.8);
  hatchIn({ p: [[158, 49], [175, 48], [176, 112], [158, 113]] }, P, 2.8, -0.8);
  circ(121, 81, 25, 25, P);
  circ(121, 81, 17, 17, P);
  circ(121, 81, 9, 9, P);
  hatchIn({ c: [121, 81, 9, 9] }, P, 1.5, 0.7);
  hatchIn({ c: [121, 81, 9, 9] }, P, 1.8, -0.7);
  circ(152, 58, 4.5, 4, A);
  hatchIn({ c: [152, 58, 4.5, 4] }, A, 1.4, 0.6);
  stroke([[112, 74], [116, 71]], A, 2);
  out.mycameraroll = { lines, hatch };
}

/* MyDailySuccess: bars that grow, and the line climbing over them. */
{
  const { stroke, poly, hatchIn, lines, hatch } = sketch();
  stroke([[40, 22], [40, 118], [206, 118]], P);
  for (const [x, y] of [[56, 96], [88, 82], [120, 64], [152, 46]]) {
    const q = [[x, y], [x + 22, y], [x + 22, 117], [x, 117]];
    poly(q, P, true);
    hatchIn({ p: q }, P, 3, -0.85);
  }
  stroke([[50, 88], [78, 76], [100, 80], [132, 54], [150, 58], [192, 24]], A);
  stroke([[178, 26], [193, 23], [189, 38]], A);
  out.mydailysuccess = { lines, hatch };
}

/* MyFreeTime: a die in perspective. */
{
  const { stroke, poly, circ, hatchIn, lines, hatch } = sketch();
  const F = [[82, 58], [136, 62], [134, 116], [80, 112]];
  const T = [[82, 58], [108, 40], [160, 44], [136, 62]];
  const S = [[136, 62], [160, 44], [158, 96], [134, 116]];
  poly(F, P, true);
  poly(T, P, true);
  poly(S, P, true);
  hatchIn({ p: S }, P, 2.4, -0.95);
  hatchIn({ p: T }, P, 4, 0.1);
  for (const [x, y] of [[95, 72], [108, 86], [121, 100], [95, 100], [121, 72]]) {
    circ(x, y, 4, 4, A);
    hatchIn({ c: [x, y, 4, 4] }, A, 1.3, 0.7);
  }
  for (const [x, y] of [[121, 51], [134, 52]]) circ(x, y, 4, 2.5, P);
  for (const [x, y] of [[146, 66], [148, 88]]) circ(x, y, 2.6, 4, P);
  stroke([[60, 122], [180, 120]], P, 2);
  out.myfreetime = { lines, hatch };
}

const body = Object.entries(out)
  .map(([id, { lines, hatch }]) => `  ${id}: {\n    lines: ${JSON.stringify(lines.join(""))},\n    hatch: ${JSON.stringify(hatch.join(""))},\n  },`)
  .join("\n");

writeFileSync(
  new URL("../components/suiteSketches.ts", import.meta.url),
  `/* Generated by scripts/gen-suite-sketches.mjs: do not edit by hand.
   Pencil sketches for the suite cards, in a 240 by 140 box: the contours
   (lines) and the shading (hatch), as SVG markup. */

export const suiteSketches: Record<string, { lines: string; hatch: string }> = {
${body}
};
`,
);
console.log(Object.entries(out).map(([k, v]) => `${k}: ${v.lines.length} lines, ${v.hatch.length} hatch`).join("\n"));
