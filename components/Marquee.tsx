"use client";

// Marquee: a row of items drifting sideways in a seamless loop, that a
// finger (or the mouse) can also grab and throw.
//
// The track holds the items twice. Moving it by the width of one copy lands
// the second copy exactly where the first began, so the loop never jumps.
// The copy is aria-hidden, and its links are taken out of the Tab order, so
// screen readers and the keyboard meet each item once.
//
// Not `inert`, which the original used: an inert copy ignores the mouse too,
// and at any moment half of what is on screen is the copy, so a click on a
// card that had drifted in from the second copy did nothing.
//
// The drift is driven from JavaScript rather than a CSS animation so a drag
// can take over from wherever the row is and hand back to it afterwards,
// with a little momentum. Vertical swipes still scroll the page
// (touch-action: pan-y). Hover or keyboard focus pauses the row so a moving
// link can be clicked; prefers-reduced-motion shows one static, wrapping
// row instead (globals.css).
import { useEffect, useRef } from "react";

const FOCUSABLE = "a[href], button, input, select, textarea, [tabindex]";

/* How far a press may travel and still count as a tap on a link. */
const TAP_SLOP = 6;

export function Marquee({
  children,
  duration = 30,
  reverse = false,
  repeat = 1,
  className = "",
}: {
  children: React.ReactNode;
  /** Seconds for one full loop. Longer is calmer. */
  duration?: number;
  /** Drift left-to-right instead of right-to-left. */
  reverse?: boolean;
  /** Repeat the items inside each copy so one copy is wider than the viewport. */
  repeat?: number;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // Every focusable element inside a copy leaves the Tab order. Done after
  // render because the children are arbitrary: the copy holds whatever the
  // caller passed, and only the DOM knows which of it is focusable.
  useEffect(() => {
    rootRef.current
      ?.querySelectorAll<HTMLElement>(`[aria-hidden="true"] :is(${FOCUSABLE})`)
      .forEach((el) => el.setAttribute("tabindex", "-1"));
  });

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* Where the row is, in pixels, always within one copy's width. */
    let x = 0;
    /* Extra speed from a throw, in px/s; it fades back to the drift. */
    let fling = 0;
    let hovered = false;
    let focused = false;
    let drag: { id: number; startX: number; startOffset: number; lastX: number; lastT: number; v: number; moved: boolean } | null = null;
    let suppressClick = false;
    let raf = 0;
    let last = performance.now();

    const copy = () => track.scrollWidth / 2 || 1;
    const wrap = (v: number) => {
      const w = copy();
      return ((v % w) + w) % w;
    };
    const paint = () => {
      track.style.transform = `translate3d(${-x}px,0,0)`;
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!drag) {
        const drift = hovered || focused ? 0 : (copy() / duration) * (reverse ? -1 : 1);
        fling *= Math.exp(-dt * 3);
        if (Math.abs(fling) < 2) fling = 0;
        x = wrap(x + (drift + fling) * dt);
        paint();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      drag = { id: e.pointerId, startX: e.clientX, startOffset: x, lastX: e.clientX, lastT: e.timeStamp, v: 0, moved: false };
      fling = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.startX;
      if (!drag.moved && Math.abs(dx) > TAP_SLOP) {
        drag.moved = true;
        root.setPointerCapture?.(e.pointerId);
        root.classList.add("is-dragging");
      }
      if (!drag.moved) return;
      const dt = Math.max(1, e.timeStamp - drag.lastT) / 1000;
      /* Speed of the finger, smoothed, for the throw on release. */
      drag.v = drag.v * 0.6 + (-(e.clientX - drag.lastX) / dt) * 0.4;
      drag.lastX = e.clientX;
      drag.lastT = e.timeStamp;
      x = wrap(drag.startOffset - dx);
      paint();
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved) {
        suppressClick = true;
        /* A finger that stopped before lifting throws nothing. */
        fling = e.timeStamp - drag.lastT > 80 ? 0 : Math.max(-2500, Math.min(2500, drag.v));
      }
      drag = null;
      root.classList.remove("is-dragging");
    };
    /* A drag is not a click on the card it started on. */
    const onClick = (e: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    };
    /* Links and images would otherwise start the browser's own drag. */
    const onDragStart = (e: DragEvent) => e.preventDefault();
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovered = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovered = false;
    };
    const onFocusIn = () => (focused = true);
    const onFocusOut = (e: FocusEvent) => {
      if (!root.contains(e.relatedTarget as Node | null)) focused = false;
    };

    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);
    root.addEventListener("click", onClick, true);
    root.addEventListener("dragstart", onDragStart);
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      root.removeEventListener("click", onClick, true);
      root.removeEventListener("dragstart", onDragStart);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      track.style.transform = "";
    };
  }, [duration, reverse]);

  const group = Array.from({ length: repeat }, (_, i) => (
    <MarqueeSet key={i} hidden={i > 0}>
      {children}
    </MarqueeSet>
  ));

  return (
    <div ref={rootRef} className={`marquee ${className}`}>
      <div ref={trackRef} className="marquee-track">
        <div className="marquee-group">{group}</div>
        <div className="marquee-group" aria-hidden="true">
          {group}
        </div>
      </div>
    </div>
  );
}

function MarqueeSet({
  hidden,
  children,
}: {
  hidden: boolean;
  children: React.ReactNode;
}) {
  return hidden ? (
    <div className="marquee-set" aria-hidden="true">
      {children}
    </div>
  ) : (
    <div className="marquee-set">{children}</div>
  );
}
