"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "sending" | "done" | "invalid" | "error";

const MESSAGES: Record<Exclude<Status, "idle" | "sending" | "done">, string> = {
  invalid: "That email address doesn't look right. Please check it and try again.",
  error: "Something went wrong on our side. Please try again in a moment.",
};

/**
 * The waitlist under the studio line: one sentence, an email field and a
 * button, posting to /api/waitlist. The hidden `website` field is a honeypot
 * for bots; people never see or reach it.
 */
export function Waitlist() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    const website = new FormData(event.currentTarget).get("website");
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      if (response.ok) {
        setStatus("done");
        setEmail("");
      } else {
        setStatus(response.status === 400 ? "invalid" : "error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="reveal-up mt-10 flex w-full max-w-xl flex-col items-center" style={{ animationDelay: "320ms" }}>
      <p id="waitlist-label" className="text-[0.9375rem] text-ink-600 text-balance">
        Join our waitlist to be the first to try our new products.
      </p>

      {status === "done" ? (
        /* Confirmation card: a plain 1px rule-coloured border, the same line
           as under the header, rather than the ink cards with hard shadows. */
        <div
          role="status"
          className="mt-5 w-full rounded-[14px] border border-rule bg-surface/70 px-6 py-5 text-center backdrop-blur-sm"
        >
          <p className="font-sans text-xl font-semibold text-ink">You&rsquo;re on the list.</p>
          <p className="mt-1.5 font-sans text-base font-semibold text-ink-600 text-balance">
            We&rsquo;ll write to you as soon as there&rsquo;s something new to try.
          </p>
        </div>
      ) : (
        <form
          onSubmit={submit}
          aria-labelledby="waitlist-label"
          className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row"
          noValidate
        >
          <label htmlFor="waitlist-email" className="sr-only">
            Email address
          </label>
          <input
            id="waitlist-email"
            type="email"
            name="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status !== "idle" && status !== "sending") setStatus("idle");
            }}
            aria-invalid={status === "invalid" || undefined}
            aria-describedby={status === "invalid" || status === "error" ? "waitlist-message" : undefined}
            className="min-h-12 w-full flex-1 rounded-[2px] border border-ink-200 bg-surface/80 px-4 font-sans text-[0.9375rem] text-ink placeholder:text-ink-400 backdrop-blur-sm transition focus:border-amber focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
          />
          {/* Honeypot: off-screen, out of the tab order, ignored by people. */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute -left-[9999px] h-px w-px opacity-0"
          />
          <button
            type="submit"
            disabled={status === "sending"}
            className="btn-ink min-h-12 justify-center disabled:cursor-wait disabled:opacity-70"
          >
            {status === "sending" ? "Joining…" : "Join the waitlist"}
          </button>
        </form>
      )}

      <p
        id="waitlist-message"
        aria-live="polite"
        className="mt-3 min-h-5 text-sm text-amber-deep"
      >
        {status === "invalid" ? MESSAGES.invalid : status === "error" ? MESSAGES.error : ""}
      </p>
    </div>
  );
}
