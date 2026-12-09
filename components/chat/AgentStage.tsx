"use client";

import { usePathname, useRouter } from "next/navigation";
import { stripBase, versionBase } from "@/lib/version";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { useAgent } from "./AgentProvider";
import { ChatHome } from "./ChatHome";
import { AgentMessage, Suggestions, VoiceToggle, TypingDots, UserBubble, useAgentStatus } from "./parts";

/**
 * The stage: the conversation is always underneath, and every page other
 * than the home page is a sheet Sagomak opens on top of it. As it opens the
 * chat shrinks towards the side where it goes on, and the page comes in
 * piece by piece. While a sheet is open the
 * conversation goes on beside it, never over it: in a side panel on wide
 * screens, in a bar under the sheet on narrow ones.
 */
export function AgentStage({ children }: { children: ReactNode }) {
  const fullPath = usePathname() ?? "/";
  const pathname = stripBase(fullPath);
  const router = useRouter();
  const open = pathname !== "/";
  const [closing, setClosing] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (open) setClosing(false);
  }, [open]);

  /* A new page in the same sheet starts at its top, and what is in view
     comes in piece by piece, top to bottom. */
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    sheet.scrollTo({ top: 0 });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const page = sheet.querySelector(".agent-sheet-page");
    if (!page) return;
    const limit = window.innerHeight * 1.1;
    const picked: Element[] = [];
    page.querySelectorAll("h1, h2, h3, p, figure, img, li, .grid > *").forEach((el) => {
      if (picked.length >= 14) return;
      if (picked.some((p) => p.contains(el))) return;
      const r = el.getBoundingClientRect();
      if (r.height === 0 || r.top > limit) return;
      picked.push(el);
    });
    const base = sheet.classList.contains("is-closing") ? 0 : 260;
    picked.forEach((el, i) => {
      const node = el as HTMLElement;
      node.style.animationDelay = `${base + i * 55}ms`;
      node.classList.add("sheet-rise");
    });
    return () => {
      picked.forEach((el) => {
        (el as HTMLElement).style.animationDelay = "";
        el.classList.remove("sheet-rise");
      });
    };
  }, [pathname]);

  const close = () => {
    if (closing) return;
    setClosing(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => router.push(versionBase(fullPath) || "/", { scroll: false }), reduce ? 0 : 320);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <ChatHome covered={open} />
      {open && (
        <>
          <div
            aria-hidden
            onClick={close}
            className={`agent-backdrop fixed inset-0 z-30 ${closing ? "is-closing" : ""}`}
          />
          <div
            ref={sheetRef}
            className={`agent-sheet fixed inset-x-0 bottom-[var(--dock-h,0px)] top-[calc(4rem+8px)] z-40 overflow-y-auto overscroll-contain rounded-[28px] border border-rule bg-canvas md:inset-x-4 lg:bottom-4 lg:left-4 lg:right-[calc(var(--panel-w)+2rem)] ${
              closing ? "is-closing" : ""
            }`}
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close and go back to the chat"
              className="sticky top-3 z-20 float-right mr-3 mt-3 grid size-10 place-items-center rounded-full border border-rule bg-surface/90 text-ink backdrop-blur transition-colors hover:border-amber hover:text-amber-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <div key={pathname} className="agent-sheet-page">
              {children}
            </div>
          </div>
          <AgentDock closing={closing} />
        </>
      )}
    </>
  );
}

/* True from the width where the conversation moves into a side panel. */
function useWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

function AgentDock({ closing }: { closing: boolean }) {
  const wide = useWide();
  return wide ? <AgentPanel closing={closing} /> : <AgentBar closing={closing} />;
}

function StatusLine() {
  const status = useAgentStatus();
  return (
    <p className="flex items-center gap-2 font-mono text-[11px] text-muted" aria-hidden>
      <span className="font-medium text-ink">Sagomak</span>
      <span className={`size-1.5 rounded-full ${status === "online" ? "bg-emerald-500" : "bg-amber"}`} />
      <span>{status}</span>
    </p>
  );
}

/* Wide screens: the whole conversation in a column beside the sheet. The
   sheet is narrowed to leave room for it, so nothing on the page sits
   under the chat. */
function AgentPanel({ closing }: { closing: boolean }) {
  const { msgs, thinking, reduced } = useAgent();
  const logRef = useRef<HTMLDivElement>(null);
  const last = msgs[msgs.length - 1];

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [msgs.length, last?.shown, thinking, reduced]);

  /* Stay on the newest line when the space changes too: suggestions
     arriving below, buttons appearing under a reply. */
  useEffect(() => {
    const el = logRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (true) el.scrollTop = el.scrollHeight;
    });
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);

  return (
    <aside
      aria-label="Sagomak"
      className={`agent-dock agent-panel fixed bottom-4 right-4 top-[calc(4rem+8px)] z-50 flex w-[var(--panel-w)] flex-col rounded-[28px] border border-rule bg-surface/90 shadow-[0_12px_40px_rgba(5,9,15,0.18)] backdrop-blur-xl ${
        closing ? "is-closing" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-rule py-2 pl-5 pr-3">
        <StatusLine />
        <VoiceToggle />
      </div>
      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        className="chat-scroll agent-log flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-4"
      >
        {msgs.map((m) =>
          m.role === "user" ? (
            <UserBubble key={m.id} text={m.text} animate={!reduced} />
          ) : (
            <AgentMessage key={m.id} msg={m} />
          ),
        )}
        {thinking && <TypingDots />}
      </div>
      <div className="border-t border-rule px-3 py-4">
        <Suggestions className="-mx-3" />
      </div>
    </aside>
  );
}

/* Narrow screens: a bar under the sheet. Its height is handed to the sheet
   (--dock-h), which ends where the bar starts, so the bar never covers the
   page. It starts folded to leave the page as much room as possible. */
function AgentBar({ closing }: { closing: boolean }) {
  const { msgs, thinking } = useAgent();
  const [folded, setFolded] = useState(true);
  const barRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const root = document.documentElement;
    const set = () => root.style.setProperty("--dock-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--dock-h");
    };
  }, []);

  const lastAgent = [...msgs].reverse().find((m) => m.role === "agent");
  const last = msgs[msgs.length - 1];
  const pendingQuestion = last && last.role === "user" ? last : undefined;

  return (
    <div
      ref={barRef}
      role="region"
      aria-label="Sagomak"
      className={`agent-dock fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 md:px-4 ${
        closing ? "is-closing" : ""
      }`}
    >
      <div className="mx-auto max-w-2xl rounded-[24px] border border-rule bg-surface p-3">
        <div className="flex items-start gap-3 px-1">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <StatusLine />
              <VoiceToggle className="min-h-8 px-2.5" />
            </div>
            <div className={`mt-1 ${folded ? "line-clamp-2" : "chat-scroll max-h-28 overflow-y-auto"}`}>
              {pendingQuestion && !folded && (
                <p className="mb-1 text-right text-sm text-muted">
                  <span className="sr-only">You: </span>
                  {pendingQuestion.text}
                </p>
              )}
              {thinking ? <TypingDots /> : lastAgent && <AgentMessage msg={lastAgent} compact />}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFolded((f) => !f)}
            aria-expanded={!folded}
            aria-label={folded ? "Talk to Sagomak" : "Fold the conversation"}
            className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <svg
              viewBox="0 0 24 24"
              className={`size-4 transition-transform duration-300 ${folded ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </div>
        {!folded && (
          <div className="mt-3">
            <Suggestions className="-mx-3" />
          </div>
        )}
      </div>
    </div>
  );
}
