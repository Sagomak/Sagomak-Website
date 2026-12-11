"use client";

import { useEffect } from "react";
import { hash, hatchBoxes, roughNote, roughPoly, roughRect } from "@/lib/sketch";

/**
 * The hand that goes over the page. Mounted once in the tour version, it
 * finds the elements that should look drawn (cards, buttons, badges, and
 * anything marked `data-sketch`) and gives each an outline of its own,
 * measured to its size: a hand-drawn fill and border in the Excalidraw
 * spirit and, for cards, an offset shadow that is coloured in with
 * hatching when the card is hovered.
 *
 * The drawing is an SVG behind the element's content (see .sk in
 * globals.css); the element's own background and border are switched off
 * under data-look="sketch", so what you see is the drawn shape. It also
 * marks hand-drawn accents (.sk-draw) as drawn once they scroll into view.
 *
 * `data-sketch` values: "card" (border and shadow), "soft" (border only),
 * "pill", "note" (a sheet of paper with a folded corner), "folder" (a
 * folder with a tab and a sheet inside that rises on hover). Buttons and badges are found by class.
 */

type Kind = "card" | "soft" | "pill" | "btn" | "note" | "folder";

const TARGETS: [string, Kind][] = [
  /* First: a note may also carry a card class for the other versions. */
  ['[data-sketch="note"]', "note"],
  ['[data-sketch="folder"]', "folder"],
  [".card-ink, .card-edge", "card"],
  ['[data-sketch="card"]', "card"],
  ['[data-sketch="soft"]', "soft"],
  ['[data-sketch="pill"]', "pill"],
  [".badge-live, .badge-soon", "pill"],
  [".btn-amber, .btn-outline, .btn-ink, [data-sketch='btn']", "btn"],
];

const NS = "http://www.w3.org/2000/svg";
const PAD = 10;
const SHADOW = 6;
/* The folder's tab, and how far below it the front panel starts. Kept in
   step with the padding in globals.css ([data-sketch="folder"]). */
const TAB = 24;
const LIP = 12;

function radiusOf(el: HTMLElement, kind: Kind, w: number, h: number) {
  const attr = el.dataset.sketchRadius;
  if (attr) return Number(attr);
  if (kind === "pill") return h / 2;
  if (kind === "btn") return Math.min(12, h / 2.6);
  const css = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 14;
  return Math.min(css, 22, w / 4, h / 4);
}

function path(d: string, cls: string, extra: Record<string, string> = {}) {
  const p = document.createElementNS(NS, "path");
  p.setAttribute("d", d);
  p.setAttribute("class", cls);
  for (const k in extra) p.setAttribute(k, extra[k]);
  return p;
}

function draw(el: HTMLElement, kind: Kind, index: number) {
  const w = el.offsetWidth, h = el.offsetHeight;
  if (w < 4 || h < 4) return;
  const key = `${w}x${h}`;
  if (el.dataset.skSize === key) return;
  el.dataset.skSize = key;

  const seed = hash((el.textContent ?? "").slice(0, 48) + kind) + index * 7919;
  const rad = radiusOf(el, kind, w, h);
  const shadow = kind === "card" && el.dataset.sketchShadow !== "off";

  let svg = el.querySelector<SVGSVGElement>(":scope > svg.sk");
  if (!svg) {
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", `sk sk-${kind}`);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    el.prepend(svg);
    el.classList.add("sk-host");
  }
  svg.setAttribute("width", String(w + PAD * 2));
  svg.setAttribute("height", String(h + PAD * 2));
  svg.setAttribute("viewBox", `${-PAD} ${-PAD} ${w + PAD * 2} ${h + PAD * 2}`);
  svg.replaceChildren();

  if (kind === "folder") {
    const front = TAB + LIP;
    const tw = Math.min(Math.max(w * 0.42, 86), 140);
    const back = roughPoly(
      [[0, 3], [3, 0], [tw - 12, 0], [tw + 6, TAB - 2], [tw + 12, TAB], [w - 3, TAB], [w, TAB + 3], [w, h], [0, h]],
      seed,
    );
    svg.append(path(back.fill, "sk-fill sk-folder-back"));
    svg.append(path(back.strokes[0], "sk-line", { "stroke-width": "1.5" }));

    /* The tab colours in on hover. */
    const id = `sk-clip-${el.dataset.skIndex ?? index}`;
    const defs = document.createElementNS(NS, "defs");
    const clip = document.createElementNS(NS, "clipPath");
    clip.setAttribute("id", id);
    clip.append(path(back.fill, ""));
    defs.append(clip);
    svg.append(defs);
    const hatch = document.createElementNS(NS, "g");
    hatch.setAttribute("class", "sk-hatch");
    hatch.setAttribute("clip-path", `url(#${id})`);
    for (const l of hatchBoxes([[0, 0, tw + 14, front]], 2.2, seed + 5))
      hatch.append(path(l.d, "sk-hatch-line", { pathLength: "1", style: `--i:${l.at.toFixed(2)}` }));
    svg.append(hatch);

    /* A sheet of paper inside, its top showing above the front. */
    const sheet = document.createElementNS(NS, "g");
    sheet.setAttribute("class", "sk-sheet");
    /* To the right of the tab, so it never covers the tab's label. */
    const sx = tw - 4, ex = w - Math.min(16, w * 0.07), sy = TAB + 3;
    const paper = roughPoly([[sx, sy + 2], [ex - 2, sy], [ex, sy + 70], [sx + 1, sy + 70]], seed + 9);
    sheet.append(path(paper.fill, "sk-paper"));
    sheet.append(path(paper.strokes[0], "sk-line", { "stroke-width": "1.2" }));
    for (let i = 0; i < 2; i++) {
      const y = sy + 9 + i * 7;
      sheet.append(path(`M${sx + 10} ${y} L${sx + 10 + (ex - sx - 20) * (i ? 0.55 : 0.8)} ${y + (i ? 0.6 : -0.4)}`, "sk-sheet-rule"));
    }
    svg.append(sheet);

    const f = roughPoly([[0, front], [w, front - 1], [w, h], [0, h]], seed + 13);
    svg.append(path(f.fill, "sk-fill"));
    svg.append(path(f.strokes[0], "sk-line", { "stroke-width": "1.7" }));
    svg.append(path(f.strokes[1], "sk-line sk-line-2", { "stroke-width": "1" }));
    return;
  }

  if (kind === "note") {
    const n = roughNote(w, h, 30, seed);
    svg.append(path(n.fill, "sk-fill sk-paper"));
    svg.append(path(n.strokes[0], "sk-line", { "stroke-width": "1.4" }));
    svg.append(path(n.strokes[1], "sk-line sk-line-2", { "stroke-width": "0.9" }));
    svg.append(path(n.flap, "sk-fold"));
    svg.append(path(n.flapLine, "sk-line sk-fold-line", { "stroke-width": "1.2" }));
    return;
  }

  if (shadow) {
    const s = roughRect(w, h, rad, seed + 3);
    const g = document.createElementNS(NS, "g");
    g.setAttribute("transform", `translate(${SHADOW} ${SHADOW})`);
    g.append(path(s.strokes[0], "sk-shadow-line", { "stroke-width": "1.2" }));
    svg.append(g);
    /* The shadow's visible part, hatched: the strips under the card and
       down its right side, wide enough to take in the rounded corners,
       then cut to the shadow's own curved outline so the colouring
       follows the line. The card's fill covers the rest. */
    const id = `sk-clip-${el.dataset.skIndex ?? index}`;
    const defs = document.createElementNS(NS, "defs");
    const clip = document.createElementNS(NS, "clipPath");
    clip.setAttribute("id", id);
    clip.append(path(s.fill, "", { transform: `translate(${SHADOW} ${SHADOW})` }));
    defs.append(clip);
    svg.append(defs);
    const hatch = document.createElementNS(NS, "g");
    hatch.setAttribute("class", "sk-hatch");
    hatch.setAttribute("clip-path", `url(#${id})`);
    const strokes = hatchBoxes(
      [
        [0, h - rad, w + SHADOW + 2, rad + SHADOW + 2],
        [w - rad, 0, rad + SHADOW + 2, h - rad],
      ],
      2.6,
      seed + 5,
    );
    for (const s of strokes)
      hatch.append(path(s.d, "sk-hatch-line", { pathLength: "1", style: `--i:${s.at.toFixed(2)}` }));
    svg.append(hatch);
  }

  const shape = roughRect(w, h, rad, seed);
  svg.append(path(shape.fill, "sk-fill"));
  svg.append(path(shape.strokes[0], "sk-line", { "stroke-width": kind === "card" ? "1.7" : "1.5" }));
  svg.append(path(shape.strokes[1], "sk-line sk-line-2", { "stroke-width": "1" }));
}

export function SketchLayer() {
  useEffect(() => {
    if (document.documentElement.dataset.look !== "sketch") return;

    const tracked = new Map<HTMLElement, Kind>();
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        const kind = tracked.get(el);
        if (kind) draw(el, kind, Number(el.dataset.skIndex ?? 0));
      }
    });

    /* Accents that draw themselves on when they come into view. */
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-drawn");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.4, rootMargin: "0px 0px -6% 0px" },
    );

    let count = 0;
    const scan = () => {
      for (const [el] of tracked) {
        if (!el.isConnected) {
          ro.unobserve(el);
          tracked.delete(el);
        }
      }
      for (const [sel, kind] of TARGETS) {
        document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
          if (tracked.has(el) || el.closest("[data-sketch='none']")) return;
          el.dataset.skIndex = String(count++);
          tracked.set(el, kind);
          /* Drawn now, measured on the spot; the observer only redraws on
             a change of size. Waiting for its first report left cards bare
             in tabs that were not painting yet. */
          draw(el, kind, count - 1);
          ro.observe(el);
        });
      }
      document.querySelectorAll<HTMLElement>(".sk-draw:not(.is-drawn)").forEach((el) => io.observe(el));
    };

    scan();
    let queued = 0;
    const mo = new MutationObserver((records) => {
      /* Our own drawing changes the tree too; only new elements count. */
      if (records.every((r) => r.addedNodes.length === 0 || [...r.addedNodes].every((n) => n instanceof SVGElement)))
        return;
      if (queued) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(queued);
    };
  }, []);

  return null;
}
