"use client";

import { charsAt, clipFor, type VoiceClip } from "./voice";
import { usePathname, useRouter } from "next/navigation";
import { sitePath, stripBase, withBase } from "@/lib/version";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";

import { ACTION_LINES, FALLBACK, GREETING, INTENTS, START, findIntent, pagePrompt, pointsHere, type ActionKey, type Intent } from "./script";
import type { OrbSignal } from "./TalkingOrb";

/**
 * Sagomak, the agent, for the whole site. It lives in the root layout, so
 * the conversation outlives every page change: the home page shows it in
 * full, every other page is a sheet Sagomak opens on top of it, with the
 * conversation carried on in a dock (see AgentStage).
 *
 * The conversation is also kept in sessionStorage, so a reload or a page
 * opened directly finds it where it was.
 */

export type Msg = {
  id: number;
  role: "user" | "agent";
  text: string;
  /** Characters on screen; equal to text.length once typed. */
  shown: number;
  intent?: string;
};

type Agent = {
  msgs: Msg[];
  thinking: boolean;
  suggest: string[];
  busy: boolean;
  composer: string;
  setComposer: (v: string) => void;
  ask: (intent: Intent, typed?: string) => Promise<void>;
  restart: () => void;
  /* TEST ONLY: Sagomak's recorded voice (see voice.ts). */
  voice: boolean;
  setVoice: (on: boolean) => void;
  signal: MutableRefObject<OrbSignal>;
  reduced: boolean;
};

const AgentContext = createContext<Agent | null>(null);

export function useAgent() {
  const ctx = useContext(AgentContext);
  if (!ctx) throw new Error("useAgent outside AgentProvider");
  return ctx;
}

const STORE = "sagomak-chat-v1";
const VOICE_KEY = "sagomak-voice-test";
const CPS = 52; // Sagomak's typing speed, characters per second
const SHEET_OPEN_MS = 650; // the sheet's opening, before Sagomak speaks about the page

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(q.matches);
    update();
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);
  return reduced;
}

/* Up to three suggestions: the intent's own follow-ups first, then anything
   not yet asked. */
export function suggestionsAfter(next: string[], asked: Set<string>) {
  const here = sitePath();
  const pool = [...next, ...START, ...INTENTS.filter((i) => !i.navigate).map((i) => i.id)];
  const out: string[] = [];
  for (const id of pool) {
    if (out.includes(id)) continue;
    const it = findIntent(id);
    if (!it || (asked.has(id) && !it.navigate) || pointsHere(it, here)) continue;
    out.push(id);
    if (out.length === 3) break;
  }
  return out.length ? out : START;
}

export function AgentProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = stripBase(usePathname() ?? "/");
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  const [msgs, setMsgs] = useState<Msg[]>([]);
  const msgsRef = useRef<Msg[]>([]);
  msgsRef.current = msgs;
  const [thinking, setThinking] = useState(false);
  const [suggest, setSuggest] = useState<string[]>([]);
  const [busy, setBusy] = useState(true);
  const busyRef = useRef(true);
  const [composer, setComposerRaw] = useState("");
  const asked = useRef(new Set<string>());
  const nextId = useRef(1);
  const alive = useRef(true);
  const ready = useRef(false);
  const prompted = useRef<string | null>(null);
  const signal = useRef<OrbSignal>({ typedChars: 0, thinking: false });

  /* TEST ONLY: the recorded voice. Off until the visitor turns it on (a
     browser plays sound only after a tap), remembered for the visit. */
  const [voice, setVoiceState] = useState(false);
  const voiceRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    try {
      if (sessionStorage.getItem(VOICE_KEY) === "on") {
        voiceRef.current = true;
        setVoiceState(true);
      }
    } catch {
      /* No storage: the voice starts off. */
    }
  }, []);
  const setVoice = useCallback((on: boolean) => {
    voiceRef.current = on;
    setVoiceState(on);
    if (!on && audioRef.current) audioRef.current.pause();
    /* Turned on while idle: Sagomak says so, out loud. */
    if (on) reactRef.current("voice");
    try {
      sessionStorage.setItem(VOICE_KEY, on ? "on" : "off");
    } catch {
      /* Not remembered: fine for this page. */
    }
  }, []);

  const setBusyBoth = (v: boolean) => {
    busyRef.current = v;
    setBusy(v);
  };

  /* With the voice on and a clip for the line, the words appear as they
     are said. If the clip can't play, the line is typed as usual. */
  const speakOut = useCallback((id: number, text: string, clip: VoiceClip) => {
    return new Promise<boolean>((resolve) => {
      audioRef.current?.pause();
      const audio = new Audio(clip.src);
      audioRef.current = audio;
      let last = 0;
      let done = false;
      const show = (n: number) => {
        if (n === last) return;
        signal.current.typedChars += Math.max(0, n - last);
        last = n;
        setMsgs((m) => m.map((x) => (x.id === id ? { ...x, shown: n } : x)));
      };
      const finish = () => {
        if (done) return;
        done = true;
        show(text.length);
        resolve(true);
      };
      const tick = () => {
        if (done) return;
        if (!alive.current) return finish();
        /* Turned off mid-line, or paused by the browser: show the rest. */
        if (!voiceRef.current || audio.paused || audio.ended) return finish();
        show(charsAt(text, clip, audio.currentTime));
        requestAnimationFrame(tick);
      };
      audio.addEventListener("ended", finish);
      audio
        .play()
        .then(() => requestAnimationFrame(tick))
        .catch(() => {
          done = true;
          resolve(false);
        });
    });
  }, []);

  /* Types an agent message out on time, feeding the sphere as it goes. */
  const typeOut = useCallback((id: number, length: number) => {
    if (reducedRef.current) {
      setMsgs((m) => m.map((x) => (x.id === id ? { ...x, shown: length } : x)));
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      const start = performance.now();
      let last = 0;
      const tick = (now: number) => {
        if (!alive.current) return resolve();
        const n = Math.min(length, Math.max(0, Math.floor(((now - start) / 1000) * CPS)));
        if (n !== last) {
          signal.current.typedChars += n - last;
          last = n;
          setMsgs((m) => m.map((x) => (x.id === id ? { ...x, shown: n } : x)));
        }
        if (n < length) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }, []);

  const pushAgent = useCallback(
    async (text: string, intent: string) => {
      const id = nextId.current++;
      setMsgs((m) => [...m, { id, role: "agent", text, shown: 0, intent }]);
      const clip = clipFor(intent);
      if (voiceRef.current && clip && (await speakOut(id, text, clip))) return;
      await typeOut(id, text.length);
    },
    [typeOut, speakOut],
  );

  /* A short reply to something the visitor did around the site (switched
     the theme, opened the App Store...). Only when Sagomak is free, and
     never the same reply twice in a row. */
  const react = useCallback(
    (action: ActionKey) => {
      if (busyRef.current || !ready.current) return;
      const last = msgsRef.current[msgsRef.current.length - 1];
      if (last?.intent === `action:${action}`) return;
      setBusyBoth(true);
      void (async () => {
        await pushAgent(ACTION_LINES[action], `action:${action}`);
        if (alive.current) setBusyBoth(false);
      })();
    },
    [pushAgent],
  );
  const reactRef = useRef(react);
  reactRef.current = react;

  /* What the visitor does outside the chat: the theme switch, and links
     that leave the site (App Store, an app's site, mail, LinkedIn). */
  useEffect(() => {
    const onTheme = (e: Event) => reactRef.current((e as CustomEvent).detail === "dark" ? "dark" : "light");
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.href;
      if (href.startsWith("mailto:")) reactRef.current("mail");
      else if (/apps\.apple\.com/.test(href)) reactRef.current("appstore");
      else if (/linkedin\.com/.test(href)) reactRef.current("linkedin");
      else if (a.target === "_blank" && a.origin !== window.location.origin) reactRef.current("site");
    };
    window.addEventListener("sagomak:theme", onTheme);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("sagomak:theme", onTheme);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  /* Sagomak speaks about the page it has just opened. */
  const speakAboutPage = useCallback(
    async (path: string) => {
      const prompt = pagePrompt(path);
      prompted.current = path;
      setBusyBoth(true);
      setSuggest([]);
      await sleep(reducedRef.current ? 0 : SHEET_OPEN_MS);
      if (!alive.current) return;
      await pushAgent(prompt.text, `page:${path}`);
      if (!alive.current) return;
      setSuggest(suggestionsAfter(prompt.next, asked.current));
      setBusyBoth(false);
    },
    [pushAgent],
  );

  /* Arrival: restore this session's conversation, or start one. */
  useEffect(() => {
    alive.current = true;
    let restored = false;
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "null");
      if (saved && Array.isArray(saved.msgs) && saved.msgs.length) {
        const list: Msg[] = saved.msgs.map((m: Msg) => ({ ...m, shown: m.text.length }));
        nextId.current = Math.max(...list.map((m) => m.id)) + 1;
        list.forEach((m) => m.intent && asked.current.add(m.intent));
        setMsgs(list);
        setSuggest(Array.isArray(saved.suggest) && saved.suggest.length ? saved.suggest : START);
        prompted.current = typeof saved.prompted === "string" ? saved.prompted : null;
        setBusyBoth(false);
        restored = true;
      }
    } catch {
      /* Storage blocked or unreadable: start fresh. */
    }
    ready.current = true;
    if (!restored) {
      /* Arrived straight on a page: this arrival speaks about it, so the
         page effect below must not do it a second time. */
      if (sitePath() !== "/") prompted.current = sitePath();
      (async () => {
        await sleep(reducedRef.current ? 0 : 500);
        if (!alive.current) return;
        await pushAgent(GREETING, "greeting");
        if (!alive.current) return;
        const path = sitePath();
        if (path !== "/") {
          /* Arrived straight on a page: say something about it too. */
          await speakAboutPage(path);
        } else {
          setSuggest(START);
          setBusyBoth(false);
        }
      })();
    }
    return () => {
      alive.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* A page opened, by Sagomak or by a link: speak about it once. Back on
     the home page, offer what is left to ask. */
  useEffect(() => {
    if (!ready.current) return;
    if (pathname === "/") {
      prompted.current = null;
      if (busyRef.current && !thinking && !msgs.some((m) => m.shown < m.text.length)) {
        setSuggest(suggestionsAfter(FALLBACK.next, asked.current));
        setBusyBoth(false);
      } else if (!busyRef.current) {
        /* Suggestions made for a page that is now closed. */
        setSuggest((cur) =>
          cur.some((id) => findIntent(id)?.navigate === "/" || id.startsWith("open-"))
            ? suggestionsAfter(FALLBACK.next, asked.current)
            : cur,
        );
        react("back");
      }
      return;
    }
    if (prompted.current === pathname) return;
    void speakAboutPage(pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  /* Keep the conversation for the session, between turns. */
  useEffect(() => {
    if (busy || !msgs.length) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ msgs, suggest, prompted: prompted.current }));
    } catch {
      /* Not saved: the chat still works for this visit. */
    }
  }, [busy, msgs, suggest]);

  const ask = useCallback(
    async (intent: Intent, typed?: string) => {
      if (busyRef.current) return;
      setBusyBoth(true);
      setSuggest([]);
      const question = typed ?? intent.question;

      if (!alive.current) return;
      setMsgs((m) => [...m, { id: nextId.current++, role: "user", text: question, shown: question.length }]);

      setThinking(true);
      signal.current.thinking = true;
      await sleep(reducedRef.current ? 0 : 750);
      setThinking(false);
      signal.current.thinking = false;
      if (!alive.current) return;

      await pushAgent(intent.answer, intent.id);
      if (!alive.current) return;
      /* The follow-up question offers buttons: skip it when they would only
         lead to the page already open. */
      if (intent.ask && !pointsHere(intent, sitePath())) {
        await sleep(reducedRef.current ? 0 : 350);
        if (!alive.current) return;
        await pushAgent(intent.ask, `ask:${intent.id}`);
        if (!alive.current) return;
      }
      if (intent.id !== "fallback" && !intent.navigate) asked.current.add(intent.id);

      if (intent.navigate) {
        await sleep(reducedRef.current ? 0 : 450);
        if (!alive.current) return;
        if (intent.navigate === sitePath()) {
          setSuggest(suggestionsAfter(FALLBACK.next, asked.current));
          setBusyBoth(false);
          return;
        }
        /* Busy until the page has opened; the pathname effect takes over. */
        router.push(withBase(intent.navigate, window.location.pathname), { scroll: false });
        return;
      }
      setSuggest(suggestionsAfter(intent.next, asked.current));
      setBusyBoth(false);
    },
    [pushAgent, router],
  );

  const restart = useCallback(() => {
    if (busyRef.current) return;
    try {
      sessionStorage.removeItem(STORE);
    } catch {
      /* Nothing saved. */
    }
    asked.current.clear();
    setMsgs([]);
    setSuggest([]);
    setBusyBoth(true);
    (async () => {
      await sleep(reducedRef.current ? 0 : 250);
      if (!alive.current) return;
      await pushAgent(ACTION_LINES.restart, "action:restart");
      if (!alive.current) return;
      setSuggest(START);
      setBusyBoth(false);
    })();
  }, [pushAgent]);

  const setComposer = useCallback((v: string) => {
    if (!busyRef.current) setComposerRaw(v);
  }, []);

  return (
    <AgentContext.Provider
      value={{ msgs, thinking, suggest, busy, composer, setComposer, ask, restart, voice, setVoice, signal, reduced }}
    >
      {children}
    </AgentContext.Provider>
  );
}
