"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { STUDIO_DESCRIPTION } from "@/lib/site";
import { useAgent } from "./AgentProvider";
import { AgentMessage, RestartButton, Suggestions, VoiceToggle, TypingDots, UserBubble, useAgentStatus } from "./parts";
import { TalkingOrb } from "./TalkingOrb";

/**
 * The conversation in full: the base layer of the whole site. On the home
 * page it is all there is; on every other page it waits underneath the
 * sheet Sagomak opened (`covered`), its sphere paused.
 *
 * Before the first question the sphere is the hero on phones and tablets,
 * with the greeting centred under it; on a desktop the sphere stays large in
 * the middle and the messages run either side.
 */
export function ChatHome({ covered = false }: { covered?: boolean }) {
  const { msgs, thinking, suggest, signal, reduced } = useAgent();
  const status = useAgentStatus();

  const scrollerRef = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const [faded, setFaded] = useState(false);

  /* Follow the newest message, unless the visitor scrolled up to reread. */
  useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [msgs, thinking, suggest]);


  /* Stay on the newest line when the space changes too: suggestions
     arriving below, buttons appearing under a reply. */
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (stick.current) el.scrollTop = el.scrollHeight;
    });
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);

  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    setFaded(el.scrollTop > 4);
  };

  const hero = !reduced && msgs.length <= 1;
  const greetingUp = msgs.length === 1 && msgs[0].intent === "greeting";

  return (
    <section
      aria-labelledby="home-title"
      className={`chat-home fixed inset-0 ${covered ? "is-covered" : ""}`}
      inert={covered}
    >
      <h1 id="home-title" className="sr-only">
        Sagomak: human-to-machine interaction software
      </h1>
      <p className="sr-only">{STUDIO_DESCRIPTION}</p>

      <div className="relative flex h-full flex-col overflow-hidden pt-[var(--nav-h)]">
        <div
          className={`relative flex shrink-0 flex-col items-center transition-[padding] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-36 lg:top-[var(--nav-h)] lg:justify-center lg:pt-0 ${
            hero ? "pt-[6svh]" : "pt-3 md:pt-5"
          }`}
        >
          <div
            className="chat-orb-glow pointer-events-none absolute left-1/2 top-1/2 size-[46svh] max-h-[520px] max-w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full lg:size-[min(92svh,62vw)] lg:max-h-none lg:max-w-none"
            aria-hidden
          />
          <TalkingOrb
            signal={signal}
            paused={covered}
            className={`relative transition-[width,height] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:size-[min(54svh,34vw)] ${
              hero ? "size-[min(80vw,40svh)]" : "size-[clamp(130px,20svh,240px)]"
            }`}
          />
          <p className="relative mt-1 flex items-center gap-2 font-mono text-xs text-muted" aria-hidden>
            <span className="font-medium text-ink">Sagomak</span>
            <span
              className={`size-1.5 rounded-full transition-colors duration-300 ${
                status === "online" ? "bg-emerald-500" : "bg-amber"
              }`}
            />
            <span className="w-14">{status}</span>
          </p>
          <VoiceToggle className="z-20 mt-2 lg:pointer-events-auto" />
          {greetingUp && (
            <div className="relative mt-5 w-full max-w-md px-4 lg:pointer-events-auto">
              <AgentMessage msg={msgs[0]} centered />
            </div>
          )}
        </div>

        <div className="relative min-h-0 flex-1">
          <div
            ref={scrollerRef}
            onScroll={onScroll}
            role="log"
            aria-live="polite"
            aria-label="Conversation with Sagomak"
            className={`chat-scroll chat-sides absolute inset-0 overflow-y-auto overscroll-contain ${faded ? "chat-fade" : ""}`}
          >
            <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col gap-5 px-4 py-4 sm:px-6 lg:max-w-7xl lg:px-10">
              {(greetingUp ? [] : msgs).map((m) =>
                m.role === "user" ? (
                  <UserBubble key={m.id} text={m.text} animate={!reduced} />
                ) : (
                  <AgentMessage key={m.id} msg={m} />
                ),
              )}
              {thinking && <TypingDots />}
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-2xl shrink-0 px-4 pb-4 sm:px-6 sm:pb-6">
          <Suggestions className="-mx-4 mb-2 sm:-mx-6 lg:mx-[calc(50%-min(48rem,50vw-2.5rem))]" />
          <RestartButton />
        </div>
      </div>
    </section>
  );
}
