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
import { HOME, TOUR } from "./script";
import { Swarm, type Point } from "./swarm";

type TourState = "idle" | "playing" | "paused" | "done";

type TourCtx = {
  state: TourState;
  start: () => void;
};

const Ctx = createContext<TourCtx | null>(null);

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function useTour() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTour outside TourProvider");
  return c;
}

/**
 * The tour version's home: the swarm canvases around the page, the spoken
 * tour with its captions and controls, and the small Sagomak that stays in
 * the corner once the tour is over.
 */
export function TourProvider({ children }: { children: ReactNode }) {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const swarm = useRef<Swarm | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const run = useRef(0);
  const paused = useRef(false);
  const skip = useRef(false);
  const [state, setState] = useState<TourState>("idle");
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const [muted, setMuted] = useState(false);
  /* Where the small Sagomak sits after the tour: on the cursor. */
  const pointer = useRef<Point>({ x: -100, y: -100, r: 22 });
  /* The scroll position the page is following the swarm to, if any. */
  const camera = useRef<number | null>(null);

  /* The swarm lives as long as the page. */
  useEffect(() => {
    const back = backRef.current;
    const front = frontRef.current;
    if (!back || !front) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = new Swarm(back, front, reduced);
    swarm.current = s;
    s.set(HOME);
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
    s?.set(step.swarm);
    /* The page does not jump: it is told where the swarm is heading, and
       follows it there (see the camera below). */
    if (step.focus === "#tour-orb") camera.current = 0;
    else if (step.focus !== "body") {
      const el = document.querySelector(step.focus);
      if (el) {
        const r = el.getBoundingClientRect();
        const max = document.documentElement.scrollHeight - window.innerHeight;
        camera.current = clamp(window.scrollY + r.top + r.height / 2 - window.innerHeight / 2, 0, max);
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
        if (skip.current || over) {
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
    paused.current = false;
    camera.current = null;
    swarm.current?.set(HOME);
    setState("done");
  }, []);

  const start = useCallback(() => {
    /* Created inside the click, so the browser lets it play. */
    if (!audio.current) audio.current = new Audio();
    audio.current.muted = muted;
    const id = ++run.current;
    paused.current = false;
    swarm.current?.setSecond(null);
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

  /* Know where the cursor is from the start, so the small sphere appears
     under it rather than flying in from a corner. */
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = e.clientX;
      pointer.current.y = e.clientY;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  /* After the tour a few particles leave the big sphere and follow the
     cursor; over a link or a button they circle it instead. Only with a
     real pointer: on touch screens there is no cursor to follow. */
  useEffect(() => {
    const s = swarm.current;
    if (!s || state !== "done") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const cursor = { kind: "sphere" as const, at: pointer.current };
    let over: Element | null = null;
    s.setSecond(cursor);
    const onMove = (e: PointerEvent) => {
      pointer.current.x = e.clientX;
      pointer.current.y = e.clientY;
      const hit = (e.target as Element | null)?.closest?.("a, button, [role='button']") ?? null;
      if (hit === over) return;
      over = hit;
      /* A different gesture each time, as if it had a mood. */
      const kinds = ["orbit", "brackets", "arrows", "trace"] as const;
      s.setSecond(hit ? { kind: kinds[Math.floor(Math.random() * kinds.length)], el: hit, pad: 8 } : cursor);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      s.setSecond(null);
    };
  }, [state]);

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
      <div className="tour-page relative z-[1]">{children}</div>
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
          state === "done" ? "opacity-100" : "pointer-events-none opacity-0"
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
      <button type="button" onClick={start} className="btn-amber">
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
          <path d="M7 5v14l12-7z" />
        </svg>
        {state === "done" ? "Replay the tour" : "Start the tour"}
      </button>
      <a href="#tour-mission" className="btn-outline">
        Explore on your own
      </a>
    </div>
  );
}
