/**
 * A particle field for the link preview, echoing the home page's Cosmic
 * Odyssey: amber dots and short streaks swirling in a wide vortex, thinning
 * towards the middle so the mantra stays readable. Drawn as an SVG with a
 * fixed seed, so every build produces the same image.
 */

const W = 1200;
const H = 630;
const CX = W / 2;
const CY = H / 2;
const TAU = Math.PI * 2;

/* Amber scale from tailwind.config.ts, umber to gold. */
const AMBERS = ["#603206", "#844809", "#A8620C", "#CC8010", "#E8A020", "#F0C44A"];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => n.toFixed(1);

export function particleFieldSvg(seed = 7) {
  const rand = mulberry32(seed);
  const parts: string[] = [];

  /* The vortex: six arms of streaks spiralling out from an elliptical eye
     around the text. Streaks lengthen and thicken with distance, as if the
     camera were flying into the tunnel. */
  const ARMS = 6;
  for (let arm = 0; arm < ARMS; arm++) {
    for (let i = 0; i < 170; i++) {
      const t = rand();
      const r = 0.9 + t * 0.85 + (rand() - 0.5) * 0.06; // in eye radii
      const theta = (arm / ARMS) * TAU + t * 2.1 + (rand() - 0.5) * 0.18;
      const rx = 360 * r;
      const ry = 175 * r;
      const x = CX + Math.cos(theta) * rx;
      const y = CY + Math.sin(theta) * ry;
      if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
      const depth = Math.min(1, (r - 0.88) / 0.85);
      const len = 3 + depth * 16;
      /* Tangent of the ellipse at theta, for the streak direction. */
      const tx = -Math.sin(theta) * rx;
      const ty = Math.cos(theta) * ry;
      const tl = Math.hypot(tx, ty) || 1;
      const dx = (tx / tl) * len * 0.5;
      const dy = (ty / tl) * len * 0.5;
      const color = AMBERS[Math.floor(1 + rand() * 4)];
      const op = 0.35 + depth * 0.5;
      parts.push(
        `<line x1="${f(x - dx)}" y1="${f(y - dy)}" x2="${f(x + dx)}" y2="${f(y + dy)}" stroke="${color}" stroke-width="${f(1 + depth * 2.2)}" stroke-linecap="round" opacity="${op.toFixed(2)}"/>`,
      );
    }
  }

  /* Loose dust across the frame, sparse inside the eye. */
  for (let i = 0; i < 520; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const e = Math.hypot((x - CX) / 360, (y - CY) / 180);
    if (e < 1 && rand() > 0.12) continue;
    const size = 0.6 + rand() * rand() * 2.6;
    const color = AMBERS[Math.floor(rand() * AMBERS.length)];
    const op = 0.25 + rand() * 0.55;
    parts.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(size)}" fill="${color}" opacity="${op.toFixed(2)}"/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join("")}</svg>`;
}

export function particleFieldDataUri(seed?: number) {
  return `data:image/svg+xml;base64,${Buffer.from(particleFieldSvg(seed)).toString("base64")}`;
}
