"use client";

import Link from "@/components/VLink";
import { useSitePath } from "@/components/VLink";

import { suites } from "@/lib/products";
import { useAgent, type Msg } from "./AgentProvider";
import { findIntent, pointsHere, type ChatLink } from "./script";

/* The pieces of the conversation, shared by the full chat on the home page
   and the dock under the pages Sagomak opens. */

export function AgentMessage({
  msg,
  centered = false,
  compact = false,
}: {
  msg: Msg;
  centered?: boolean;
  compact?: boolean;
}) {
  const done = msg.shown >= msg.text.length;
  /* An intent with a question after its reply puts its buttons under the
     question ("ask:<id>"), not under the reply. */
  const isAsk = msg.intent?.startsWith("ask:") ?? false;
  const intent = msg.intent ? findIntent(isAsk ? msg.intent.slice(4) : msg.intent) : undefined;
  const withLinks = intent?.links && (intent.ask ? isAsk : true);
  return (
    <div className={centered ? "mx-auto w-fit max-w-full" : compact ? "min-w-0" : "max-w-[88%] self-start"}>
      <p
        aria-hidden
        className={
          compact
            ? "text-[15px] leading-relaxed text-ink"
            : `rounded-3xl border border-rule bg-surface px-4 py-2.5 text-[15px] leading-relaxed text-ink sm:text-[16px] ${
                centered ? "text-center" : "rounded-bl-md"
              }`
        }
      >
        {msg.text.slice(0, msg.shown)}
        {!done && <span className="chat-dot" />}
        {msg.shown === 0 && <span className="invisible">{msg.text.slice(0, 1)}</span>}
      </p>
      {done && <p className="sr-only">Sagomak: {msg.text}</p>}
      {done && !compact && intent?.cards === "suites" && <SuiteCards />}
      {done && !compact && withLinks && intent?.links && <Links links={intent.links} />}
    </div>
  );
}

export function Links({ links: all }: { links: ChatLink[] }) {
  /* A button to the page already open would do nothing: leave it out. */
  const pathname = useSitePath();
  const links = all.filter((l) => l.href !== pathname);
  if (!links.length) return null;
  const cls =
    "nav-glow relative inline-flex min-h-11 items-center rounded-full border border-rule bg-surface px-4 text-sm font-medium text-ink transition-colors duration-200 hover:text-amber-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber";
  return (
    <div className="chat-links mt-4 flex flex-wrap gap-2">
      {links.map((l) =>
        l.href.startsWith("/") ? (
          <Link key={l.href} href={l.href} scroll={false} className={cls}>
            {l.label}
          </Link>
        ) : (
          <a
            key={l.href}
            href={l.href}
            className={cls}
            {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
          >
            {l.label}
          </a>
        ),
      )}
    </div>
  );
}

export function SuiteCards() {
  return (
    <div className="chat-links mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
      {suites.map((s) => (
        <Link
          key={s.id}
          href={`/suites/${s.id}`}
          scroll={false}
          className="group rounded-2xl border border-rule bg-surface px-4 py-3 transition-colors duration-200 hover:border-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
        >
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-serif text-lg font-semibold text-ink">{s.name}</span>
            <span className="shrink-0 font-mono text-xs text-muted">
              {s.products.length} {s.products.length === 1 ? "app" : "apps"}
            </span>
          </span>
          <span className="mt-0.5 block text-sm text-muted group-hover:text-ink">{s.description}</span>
        </Link>
      ))}
    </div>
  );
}

export function UserBubble({ text, animate }: { text: string; animate: boolean }) {
  return (
    <div className={`grid self-end ${animate ? "chat-grow" : ""}`}>
      <div className="min-h-0">
        <p
          className={`max-w-[80vw] rounded-3xl rounded-br-md bg-ink px-4 py-2.5 text-[15px] leading-snug text-canvas sm:max-w-md sm:text-[16px] ${
            animate ? "chat-pop" : ""
          }`}
        >
          <span className="sr-only">You: </span>
          {text}
        </p>
      </div>
    </div>
  );
}

export function TypingDots() {
  return (
    <div aria-hidden className="chat-dots flex h-6 items-center gap-1.5 self-start">
      <span />
      <span />
      <span />
    </div>
  );
}

/** One row of suggestions: centred when it fits, scrolling sideways when
    it does not (the inner row is as wide as its buttons, so auto margins
    centre it until it overflows). */
export function Suggestions({ className = "" }: { className?: string }) {
  const { suggest, busy, ask, msgs } = useAgent();
  const pathname = useSitePath();
  /* Never offer what would only lead to the page that is already open. */
  const ids = suggest.filter((id) => {
    const it = findIntent(id);
    return it && !pointsHere(it, pathname);
  });
  return (
    <div className={`chat-suggest overflow-x-auto ${className}`}>
      <div className="mx-auto flex min-h-11 w-max gap-2 px-4 sm:px-6">
        {ids.map((id, i) => {
          const it = findIntent(id);
          if (!it) return null;
          return (
            <button
              key={`${id}-${msgs.length}`}
              type="button"
              disabled={busy}
              onClick={() => void ask(it)}
              style={{ animationDelay: `${i * 70}ms` }}
              className="chat-chip nav-glow relative inline-flex min-h-11 shrink-0 items-center rounded-full border border-rule bg-surface px-4 text-sm font-medium text-ink transition-[color,transform] duration-200 hover:text-amber-deep active:scale-[0.97] disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
            >
              {it.question}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* The conversation is made of the questions above: there is no free text
   box, so Sagomak never has to guess. Starting over is the one other move. */
export function RestartButton() {
  const { busy, restart, msgs } = useAgent();
  if (msgs.length <= 2 || busy) return null;
  return (
    <div className="flex justify-center">
      <button
        type="button"
        onClick={restart}
        className="min-h-11 rounded-full px-4 font-mono text-xs text-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
      >
        Start over
      </button>
    </div>
  );
}

/* TEST ONLY: turns Sagomak's recorded voice on and off (see voice.ts). */
export function VoiceToggle({ className = "" }: { className?: string }) {
  const { voice, setVoice } = useAgent();
  return (
    <button
      type="button"
      onClick={() => setVoice(!voice)}
      aria-pressed={voice}
      className={`nav-glow relative inline-flex min-h-9 items-center gap-1.5 rounded-full border border-rule bg-surface px-3 font-mono text-[11px] transition-colors hover:text-amber-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber ${
        voice ? "text-ink" : "text-muted"
      } ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M11 5L6 9H3v6h3l5 4V5z" />
        {voice ? <path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" /> : <path d="M22 9l-6 6M16 9l6 6" />}
      </svg>
      {voice ? "Voice on" : "Voice off"}
      <span className="sr-only"> (test)</span>
    </button>
  );
}

export function useAgentStatus() {
  const { msgs, thinking } = useAgent();
  const typing = msgs.some((m) => m.role === "agent" && m.shown < m.text.length);
  return thinking ? "thinking" : typing ? "typing" : "online";
}
