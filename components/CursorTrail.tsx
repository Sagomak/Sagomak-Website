"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A pen line that follows the pointer and fades, after keithmancuso.com.
 *
 * Points live in page coordinates, so the line stays where it was drawn while
 * the page scrolls. Each point fades over LIFETIME ms; as it fades the stroke
 * thins and its alpha drops, and consecutive points are joined with quadratic
 * curves through their midpoints so the line reads as one smooth stroke.
 *
 * Off for touch and coarse pointers, for reduced motion, while a button is
 * held, and over links and controls so it never sits on top of what is being
 * clicked. The frame loop only runs while there is something to draw.
 */
const LIFETIME = 420;
const MAX_POINTS = 48;
const MIN_STEP = 3;
const INTERACTIVE = 'a, button, input, textarea, select, label, [role="button"]';

export function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(fine.matches && !reduce.matches);
    update();
    fine.addEventListener("change", update);
    reduce.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!enabled || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    /* Read per frame so the trail follows a theme switch. */
    const inkColor = () =>
      getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() ||
      "#0a0f1e";

    type Point = { x: number; y: number; t: number };
    let points: Point[] = [];
    let frame = 0;
    let width = 0;
    let height = 0;
    let overControl = false;

    const draw = (now: number) => {
      frame = 0;
      const ink = inkColor();
      while (points.length > 0 && now - points[0].t > LIFETIME) points.shift();
      ctx.clearRect(0, 0, width, height);

      if (points.length > 1) {
        const sx = window.scrollX;
        const sy = window.scrollY;
        ctx.strokeStyle = ink;
        ctx.lineCap = "round";
        for (let i = 1; i < points.length; i++) {
          const prev = points[i - 1];
          const cur = points[i];
          const next = points[i + 1];
          const life = 1 - Math.min(1, Math.max(0, (now - cur.t) / LIFETIME));
          ctx.globalAlpha = 0.34 * Math.pow(life, 1.5);
          ctx.lineWidth = 0.6 + 1.7 * life;
          const fromX = i === 1 ? prev.x : (prev.x + cur.x) / 2;
          const fromY = i === 1 ? prev.y : (prev.y + cur.y) / 2;
          const toX = next ? (cur.x + next.x) / 2 : cur.x;
          const toY = next ? (cur.y + next.y) / 2 : cur.y;
          ctx.beginPath();
          ctx.moveTo(fromX - sx, fromY - sy);
          ctx.quadraticCurveTo(cur.x - sx, cur.y - sy, toX - sx, toY - sy);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      if (points.length > 0) frame = requestAnimationFrame(draw);
    };

    const kick = () => {
      if (!frame && points.length > 0) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      kick();
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target;
      overControl = target instanceof Element && target.closest(INTERACTIVE) !== null;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || overControl || event.buttons !== 0 || document.hidden) return;
      const now = performance.now();
      const sx = window.scrollX;
      const sy = window.scrollY;
      const coalesced = typeof event.getCoalescedEvents === "function" ? event.getCoalescedEvents() : [];
      for (const e of coalesced.length > 0 ? coalesced : [event]) {
        const x = e.clientX + sx;
        const y = e.clientY + sy;
        const last = points[points.length - 1];
        if (last && Math.hypot(x - last.x, y - last.y) < MIN_STEP) continue;
        points.push({ x, y, t: now });
      }
      if (points.length > MAX_POINTS) points.splice(0, points.length - MAX_POINTS);
      kick();
    };

    const onVisibility = () => {
      if (!document.hidden) return;
      points = [];
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      ctx.clearRect(0, 0, width, height);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
    />
  );
}
