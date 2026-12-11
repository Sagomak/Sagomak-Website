"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { charsAt } from "@/components/chat/voice";
import { useSitePath } from "@/components/VLink";
import { HOME, TOUR } from "./script";
import { Swarm, type Formation, type Point } from "./swarm";

type TourState = "idle" | "playing" | "paused" | "done";

type TourCtx = {
  state: TourState;
  start: () => void;
};

/* Where the swarm rests. On the home page, the big sphere in the hero.
   Elsewhere only a small sphere stays, on the menu button (phones) or the
   logo (wider screens), and the rest of the particles wait unseen. */
function rest(): { f: Formation; visible: number } {
  if (document.getElementById("tour-orb")) return { f: HOME, visible: 1 };
  const burger = document.getElementById("nav-burger");
  const el = burger?.getClientRects().length ? burger : document.getElementById("nav-logo");
  /* On a touch screen the wandering flock is Sagomak away from home, so
     the small sphere stays out of sight (it is still where the menu's
     particles come from). */
  const touch = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  return { f: { kind: "sphere", el: el ?? undefined, r: 31, lift: true }, visible: touch ? 0 : 0.16 };
}

const Ctx = createContext<TourCtx | null>(null);

/* Listens to the voice while it plays, so the sphere can move with it.
   Built once, inside the click that starts the tour (browsers only let
   audio start there). Without it the sphere follows a made up rhythm. */
type Ear = { ctx: AudioContext; an: AnalyserNode; buf: Uint8Array<ArrayBuffer> };

function makeEar(a: HTMLAudioElement): Ear | null {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    const an = ctx.createAnalyser();
    an.fftSize = 512;
    an.smoothingTimeConstant = 0.5;
    ctx.createMediaElementSource(a).connect(an);
    an.connect(ctx.destination);
    return { ctx, an, buf: new Uint8Array(an.fftSize) };
  } catch {
    return null;
  }
}

/* How loud the voice is now, 0 to 1: the waveform's RMS, lifted so that
   ordinary speech reaches the top of the range. */
function loudness(ear: Ear) {
  ear.an.getByteTimeDomainData(ear.buf);
  let sum = 0;
  for (let i = 0; i < ear.buf.length; i++) {
    const d = (ear.buf[i] - 128) / 128;
    sum += d * d;
  }
  const rms = Math.sqrt(sum / ear.buf.length);
  return clamp((rms - 0.012) * 7, 0, 1);
}

/* A voice-like rhythm for when there is nothing to listen to (sound off,
   or the recording did not load): syllables on top of a slower phrase. */
function fakeLoudness(t: number) {
  const syl = 0.5 + 0.5 * Math.sin(t * 17);
  const phrase = 0.55 + 0.45 * Math.sin(t * 4.3 + 1);
  return 0.9 * syl * phrase;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/* The scroll position that shows the element whole in the space left
   between the bar and the captions (which cover the bottom of a phone):
   centred if it fits, from its top if it is taller. */
function frame(el: Element) {
  const r = el.getBoundingClientRect();
  const top = 64 + 12;
  const caption = document.querySelector(".tour-caption")?.getBoundingClientRect();
  const bottom = (caption && caption.height ? caption.top : window.innerHeight) - 12;
  const room = bottom - top;
  const at = r.height <= room ? top + (room - r.height) / 2 : top;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return clamp(window.scrollY + r.top - at, 0, max);
}

/* An app card inside a sideways row: the row glides until the card sits
   at its start, so the swarm, which follows the card, slides with it. */
function slideTo(el: Element) {
  const row = el.closest<HTMLElement>("[data-slider]");
  if (!row) return;
  const pad = parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
  const from = row.scrollLeft;
  const off = el.getBoundingClientRect().left - row.getBoundingClientRect().left;
  const goal = clamp(from + off - pad, 0, row.scrollWidth - row.clientWidth);
  if (Math.abs(goal - from) < 2) return;
  /* Snapping would cut the glide short; it comes back once the row rests. */
  row.style.scrollSnapType = "none";
  const t0 = performance.now();
  const dur = clamp(Math.abs(goal - from) * 0.9, 500, 1100);
  const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const tick = (now: number) => {
    const k = Math.min(1, (now - t0) / dur);
    row.scrollLeft = from + (goal - from) * ease(k);
    if (k < 1) requestAnimationFrame(tick);
    else row.style.scrollSnapType = "";
  };
  requestAnimationFrame(tick);
}

export function useTour() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTour outside TourProvider");
  return c;
}

/**
 * The tour version's swarm, on every page of it (it lives in the layout,
 * so it flies from page to page): the canvases around the page, the spoken
 * tour on the home page with its captions and controls, the swarm on the
 * cursor or under the finger, and around the phone menu when it opens.
 */
export function TourProvider({ children }: { children: ReactNode }) {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const swarm = useRef<Swarm | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const ear = useRef<Ear | null>(null);
  const run = useRef(0);
  const paused = useRef(false);
  const skip = useRef(false);
  const [state, setState] = useState<TourState>("idle");
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const [muted, setMuted] = useState(false);
  /* Where the small swarm gathers after the tour: on the cursor. */
  const pointer = useRef<Point>({ x: -100, y: -100, r: 22 });
  /* The scroll position the page is following the swarm to, if any. */
  const camera = useRef<number | null>(null);
  const pathname = useSitePath();
  const menuOpen = useRef(false);
  /* What the small group does when nothing else needs it: the comet on
     the cursor, or the flock on a touch screen. The menu hands it back. */
  const idle = useRef<{ f: Formation; share: number } | null>(null);

  /* A new page always opens at its top, even if the menu link or the one
     clicked asked to keep the scroll. A link to an anchor still lands on
     it. The first render is the visit itself and is left to the browser. */
  const firstPath = useRef(true);
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    if (window.location.hash) return;
    camera.current = null;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  /* The swarm lives as long as the page. */
  useEffect(() => {
    const back = backRef.current;
    const front = frontRef.current;
    if (!back || !front) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = new Swarm(back, front, reduced);
    swarm.current = s;
    const r = rest();
    s.set(r.f);
    s.setVisible(r.visible, true);
    s.start();
    const onResize = () => s.resize(back, front);
    const onTheme = () => requestAnimationFrame(() => s.readColors());
    window.addEventListener("resize", onResize);
    window.addEventListener("sagomak:theme", onTheme);
    return () => {
      s.stop();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("sagomak:theme", onTheme);
      audio.current?.pause();
      run.current++;
    };
  }, []);

  /* One step: the swarm moves, the page follows it, the line is said with
     its words appearing in time. Without sound (blocked, or a failed load)
     the same words run on a clock. */
  const playStep = useCallback(async (i: number, id: number) => {
    const step = TOUR[i];
    const s = swarm.current;
    setIndex(i);
    setShown(0);
    /* The closing words point at the sections. On a phone they are in the
       menu, so the swarm circles the menu button instead. */
    const burger = document.getElementById("nav-burger");
    const f: Formation =
      step.id === "end" && burger?.getClientRects().length ? { kind: "orbit", el: burger, pad: 7, lift: true } : step.swarm;
    s?.set(f);
    /* Around a button that small, a third of the swarm is a halo; all of
       it would be a blob. */
    s?.setVisible(f === step.swarm ? 1 : 0.34);
    /* The page does not jump: it is told where the swarm is heading, and
       follows it there (see the camera below). */
    if (step.focus === "#tour-orb") camera.current = 0;
    else if (step.focus !== "body") {
      const el = document.querySelector(step.focus);
      if (el) {
        camera.current = frame(el);
        slideTo(el);
      }
    }

    const a = audio.current!;
    a.src = step.clip.src;
    a.currentTime = 0;
    let voiced = true;
    try {
      await a.play();
    } catch {
      voiced = false;
    }
    let clock = 0;
    let prevWords = 0;
    let lastNow = performance.now();
    skip.current = false;
    await new Promise<void>((resolve) => {
      const tick = (now: number) => {
        if (run.current !== id) return resolve();
        const dt = (now - lastNow) / 1000;
        lastNow = now;
        if (!paused.current) clock += dt;
        const t = voiced ? a.currentTime : clock;
        const n = charsAt(step.text, step.clip, t);
        const words = step.text.slice(0, n).split(" ").length;
        if (n > 0 && words !== prevWords) {
          prevWords = words;
          s?.kick(0.55);
        }
        setShown(n);
        const over = voiced ? a.ended : clock >= step.clip.duration + 0.15;
        /* The sphere speaks with the voice: its real loudness when it can
           be heard, a rhythm in time with the words when it cannot. */
        if (paused.current || over) s?.speak(0);
        else if (voiced && !a.muted && ear.current && ear.current.ctx.state === "running") s?.speak(loudness(ear.current));
        else s?.speak(fakeLoudness(t));
        if (skip.current || over) {
          s?.speak(0);
          a.pause();
          setShown(step.text.length);
          return resolve();
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, []);

  const finish = useCallback(() => {
    run.current++;
    audio.current?.pause();
    swarm.current?.speak(0);
    paused.current = false;
    camera.current = null;
    const r = rest();
    swarm.current?.set(r.f);
    swarm.current?.setVisible(r.visible);
    setState("done");
  }, []);

  /* A new page: the tour, if it was playing, stops, and the swarm finds
     where it rests here. The new page is in place a frame later. */
  useEffect(() => {
    if (run.current && (state === "playing" || state === "paused")) finish();
    const raf = requestAnimationFrame(() => {
      const s = swarm.current;
      if (!s || state === "playing" || state === "paused") return;
      const r = rest();
      s.set(r.f);
      s.setVisible(r.visible);
    });
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  /* Rotating a phone or widening the window can swap button and logo. */
  useEffect(() => {
    const onResize = () => {
      if (state === "playing" || state === "paused") return;
      const r = rest();
      swarm.current?.set(r.f);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [state]);

  const start = useCallback(() => {
    /* Created inside the click, so the browser lets it play. */
    if (!audio.current) {
      audio.current = new Audio();
      ear.current = makeEar(audio.current);
    }
    void ear.current?.ctx.resume().catch(() => {});
    audio.current.muted = muted;
    const id = ++run.current;
    paused.current = false;
    swarm.current?.setSecond(null);
    swarm.current?.setVisible(1);
    setState("playing");
    void (async () => {
      for (let i = 0; i < TOUR.length; i++) {
        await playStep(i, id);
        if (run.current !== id) return;
        await new Promise((r) => setTimeout(r, 380));
        while (paused.current && run.current === id) await new Promise((r) => setTimeout(r, 120));
        if (run.current !== id) return;
      }
      await new Promise((r) => setTimeout(r, 900));
      if (run.current === id) finish();
    })();
  }, [finish, muted, playStep]);

  const togglePause = useCallback(() => {
    const a = audio.current;
    if (paused.current) {
      paused.current = false;
      if (a && a.src && !a.ended) void a.play().catch(() => {});
      setState("playing");
    } else {
      paused.current = true;
      a?.pause();
      setState("paused");
    }
  }, []);

  /* Know where the cursor is from the start, so the small swarm appears
     under it rather than flying in from a corner. */
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = e.clientX;
      pointer.current.y = e.clientY;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  /* Whenever the tour is not playing (before it starts and after it ends)
     a few particles leave the big sphere and follow the cursor; over a link or a button they circle it instead. Only with a
     real pointer: on touch screens there is no cursor to follow. */
  useEffect(() => {
    const s = swarm.current;
    if (!s || state === "playing" || state === "paused") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const cursor = { kind: "comet" as const, at: pointer.current };
    let over: Element | null = null;
    idle.current = { f: cursor, share: 0.08 };
    s.setSecond(cursor);
    const aim = (target: Element | null) => {
      if (menuOpen.current) return;
      const hit = target?.closest?.("a, button, [role='button']") ?? null;
      if (hit === over) return;
      over = hit;
      /* A different gesture each time, as if it had a mood. */
      const kinds = ["orbit", "brackets", "arrows", "trace"] as const;
      s.setSecond(hit ? { kind: kinds[Math.floor(Math.random() * kinds.length)], el: hit, pad: 8 } : cursor);
    };
    const onMove = (e: PointerEvent) => {
      pointer.current.x = e.clientX;
      pointer.current.y = e.clientY;
      aim(e.target as Element | null);
    };
    /* Scrolling with a trackpad or a wheel moves the page under a cursor
       that stays still, and the browser sends no pointer event for that:
       so on every scroll, look again at what is under the cursor now. */
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const { x, y } = pointer.current;
        if (x < 0 || y < 0) return;
        aim(document.elementFromPoint(x, y));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => {
      idle.current = null;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll, { capture: true });
      s.setSecond(null);
    };
  }, [state]);

  /* On a touch screen a small flock is always about, wandering over the
     page. A finger on the glass draws it in: it swirls round the finger,
     quickly, and follows it while it scrolls; when the finger lifts the
     flock drifts off again from there. */
  useEffect(() => {
    const s = swarm.current;
    if (!s || state === "playing" || state === "paused") return;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const finger: Point = { x: -100, y: -100, r: 0, on: false };
    const flock: Formation = { kind: "flock", at: finger };
    idle.current = { f: flock, share: 0.2 };
    if (!menuOpen.current) s.setSecond(flock, 0.2);
    const onTouch = (e: TouchEvent) => {
      const p = e.touches[0];
      if (!p || menuOpen.current) return;
      finger.x = p.clientX;
      finger.y = p.clientY;
      finger.on = true;
    };
    const onEnd = (e: TouchEvent) => {
      if (!e.touches.length) finger.on = false;
    };
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    window.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      idle.current = null;
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [state]);

  /* The phone menu: a third of the swarm leaves what it was doing and runs
     around the open menu, the others fade; on closing all come back. */
  useEffect(() => {
    const onMenu = (e: Event) => {
      const open = (e as CustomEvent<{ open: boolean }>).detail.open;
      const s = swarm.current;
      if (open === menuOpen.current) return;
      menuOpen.current = open;
      if (!s) return;
      const el = document.getElementById("nav-menu");
      if (open && el) s.setSecond({ kind: "trace", el, pad: 7 }, 0.34);
      else s.setSecond(idle.current?.f ?? null, idle.current?.share);
      /* The rest fade while it is open, so nothing crosses the menu. */
      s.setVisible(open ? 0 : rest().visible);
    };
    window.addEventListener("sagomak:menu", onMenu);
    return () => window.removeEventListener("sagomak:menu", onMenu);
  }, []);

  /* The camera: while the tour plays, the page scrolls after the swarm,
     keeping it near the middle of the screen, and stops where the element
     it is heading to sits centred. The swarm leads, the page follows. */
  useEffect(() => {
    if (state !== "playing") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const goal = camera.current;
      const s = swarm.current;
      if (goal !== null && s) {
        const y = window.scrollY;
        const dir = Math.sign(goal - y);
        if (Math.abs(goal - y) < 1) camera.current = null;
        else {
          const lead = y + (s.centroid().y - window.innerHeight / 2);
          /* Only ever towards the goal, never past it. */
          const want = dir > 0 ? clamp(lead, y, goal) : clamp(lead, goal, y);
          const next = y + (want - y) * (1 - Math.exp(-dt * 5));
          window.scrollTo({ top: Math.abs(goal - next) < 1 ? goal : next, behavior: "instant" });
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  /* Scrolling by hand pauses the tour: the visitor has taken over. */
  useEffect(() => {
    if (state !== "playing") return;
    const onUser = () => togglePause();
    window.addEventListener("wheel", onUser, { passive: true, once: true });
    window.addEventListener("touchmove", onUser, { passive: true, once: true });
    return () => {
      window.removeEventListener("wheel", onUser);
      window.removeEventListener("touchmove", onUser);
    };
  }, [state, togglePause]);

  const toggleMute = () => {
    setMuted((m) => {
      if (audio.current) audio.current.muted = !m;
      return !m;
    });
  };

  const step = TOUR[index];
  const live = state === "playing" || state === "paused";

  return (
    <Ctx.Provider value={{ state, start }}>
      <canvas ref={backRef} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
      <div className="tour-page relative z-[1]">
        {children}
        {/* While the captions are up they cover the bottom of the screen:
            room below the last section, so it can still be shown whole.
            It closes slowly afterwards, so the page does not jump. */}
        <div
          aria-hidden
          className="transition-[height] duration-700 ease-out"
          style={{ height: live ? "clamp(180px, 28svh, 260px)" : 0 }}
        />
      </div>
      <canvas ref={frontRef} aria-hidden className="pointer-events-none fixed inset-0 z-[60] h-full w-full" />

      {live && (
        <div
          role="region"
          aria-label="Tour"
          className="tour-caption fixed inset-x-3 bottom-4 z-[70] mx-auto max-w-xl rounded-[24px] border border-rule bg-surface/90 px-5 pb-3 pt-4 shadow-[0_12px_40px_rgba(5,9,15,0.18)] backdrop-blur-xl sm:bottom-6"
        >
          <p aria-live="polite" className="min-h-[3.2em] text-[17px] leading-snug text-ink">
            <span className="sr-only">{step.text}</span>
            <span aria-hidden>
              {step.text.slice(0, shown)}
              <span className="opacity-0">{step.text.slice(shown)}</span>
            </span>
          </p>
          <div className="mt-3 flex items-center gap-2">
            <ol className="flex flex-1 items-center gap-1.5" aria-label={`Step ${index + 1} of ${TOUR.length}`}>
              {TOUR.map((s, i) => (
                <li
                  key={s.id}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    i === index ? "w-6 bg-amber" : i < index ? "w-2 bg-amber/60" : "w-2 bg-rule"
                  }`}
                />
              ))}
            </ol>
            <TourButton onClick={togglePause} label={state === "paused" ? "Resume" : "Pause"}>
              {state === "paused" ? <path d="M7 5v14l12-7z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}
            </TourButton>
            <TourButton onClick={toggleMute} label={muted ? "Sound on" : "Sound off"}>
              <path d="M4 9v6h4l5 4V5L8 9z" />
              {muted ? (
                <path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M16.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </TourButton>
            <TourButton onClick={() => (skip.current = true)} label="Next">
              <path d="M6 5v14l9-7zM16 5h2.5v14H16z" />
            </TourButton>
            <TourButton onClick={finish} label="End the tour">
              <path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </TourButton>
          </div>
        </div>
      )}

      {/* Once the tour is over, a way to hear it again. */}
      <div
        className={`fixed bottom-4 right-4 z-[70] flex items-center gap-2 transition-opacity duration-700 sm:bottom-6 sm:right-6 ${
          state === "done" && pathname === "/" ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <button
          type="button"
          onClick={start}
          className="nav-glow relative inline-flex min-h-11 items-center rounded-full border border-rule bg-surface/90 px-4 text-sm font-medium text-ink backdrop-blur-xl hover:text-amber-deep"
        >
          Replay the tour
        </button>
      </div>
    </Ctx.Provider>
  );
}

function TourButton({ onClick, label, children }: { onClick: () => void; label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="nav-glow relative inline-grid size-10 place-items-center rounded-full border border-rule text-ink hover:text-amber-deep"
    >
      <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

/** The two ways in, on the landing: the tour, or the page as it is. */
export function TourStart() {
  const { state, start } = useTour();
  return (
    <div
      className={`mt-9 flex flex-wrap items-center justify-center gap-3 transition-opacity duration-500 ${
        state === "playing" || state === "paused" ? "pointer-events-none opacity-0" : ""
      }`}
    >
      <button type="button" onClick={start} className="btn-amber !min-h-14 !gap-3 !px-9 !text-lg">
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
          <path d="M7 5v14l12-7z" />
        </svg>
        {state === "done" ? "Replay the tour" : "Start the tour"}
      </button>
    </div>
  );
}
