import { suites } from "@/lib/products";
import { CONTACT_EMAIL, LINKEDIN_URL } from "@/lib/site";

/**
 * What Sagomak knows. Each intent is a question the visitor can ask, from a
 * suggestion button or typed in the composer, and the reply Sagomak types
 * back. Edit the words here; ChatHome plays them.
 *
 * - `next`: the suggestions offered after this reply.
 * - `links`: buttons under the reply.
 * - `cards`: a rich block under the reply ("suites" lists the suites).
 * - `ask`: when the reply offers buttons, the short question Sagomak asks
 *   right after it; the buttons go under the question.
 * - `navigate`: once the reply is typed, Sagomak opens this page.
 * - `keywords`: words that pick this intent from typed text. A typed word
 *   matches when it starts with the keyword, so "app" also catches "apps".
 */

export type ChatLink = { href: string; label: string };

export type Intent = {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  next: string[];
  links?: ChatLink[];
  ask?: string;
  cards?: "suites";
  navigate?: string;
};

export const GREETING =
  "Hi, I'm Sagomak. Pick a question below and I'll tell you about the studio.";

/* The suggestions under the greeting. */
export const START = ["what", "suites", "who", "goal"];

export const INTENTS: Intent[] = [
  {
    id: "what",
    question: "What do you do?",
    answer:
      "We build software for the way people and machines talk to each other. " +
      "In practice that means focused iPhone apps, grouped into four suites: " +
      "seven apps so far, from selling the things you no longer use to building better daily habits.",
    keywords: ["do", "build", "make", "software", "studio", "sagomak"],
    next: ["suites", "goal", "who"],
  },
  {
    id: "suites",
    question: "Show me your apps",
    answer:
      "Here they are: four suites, each a small family of iPhone apps built around one part of your day. Tap one to look inside.",
    keywords: ["app", "suite", "product", "iphone", "ios", "download"],
    cards: "suites",
    next: ["open-suites", "games", "journal"],
  },
  {
    id: "who",
    question: "Who's behind Sagomak?",
    answer:
      "A small studio of five founders, covering design, engineering and product. " +
      "We work on a few things at a time and ship them with care, so every app does one job well.",
    keywords: ["who", "team", "founder", "people", "behind", "about"],
    links: [{ href: "/about", label: "Meet the studio" }],
    ask: "Want to meet the team?",
    next: ["goal", "contact", "journal"],
  },
  {
    id: "goal",
    question: "What's your goal?",
    answer:
      "To make technology feel like a conversation. Instead of menus and settings, " +
      "you talk to an assistant that knows the app and acts for you, right on your device. " +
      "Every new Sagomak app is built on that idea, and this chat is a small taste of it.",
    keywords: ["goal", "why", "mission", "purpose", "vision", "future"],
    next: ["suites", "journal", "contact"],
  },
  {
    id: "journal",
    question: "What do you write about?",
    answer: "We keep a journal: one series per suite, plus notes on how we build.",
    ask: "Want to read it?",
    keywords: ["blog", "journal", "read", "article", "write", "post"],
    links: [{ href: "/blog", label: "Read the journal" }],
    next: ["open-journal", "suites", "contact"],
  },
  {
    id: "games",
    question: "Do you make games?",
    answer: "Small ones, playable right in the browser. The first are on their way.",
    ask: "Want a peek?",
    keywords: ["game", "play", "minigame", "fun"],
    links: [{ href: "/minigames", label: "See the minigames" }],
    next: ["suites", "contact", "what"],
  },
  {
    id: "contact",
    question: "How can I reach you?",
    answer: "Write to us, or find us on LinkedIn. We read everything.",
    ask: "Which works for you?",
    keywords: ["contact", "email", "mail", "reach", "linkedin", "hire", "talk"],
    links: [
      { href: `mailto:${CONTACT_EMAIL}`, label: "Send an email" },
      { href: LINKEDIN_URL, label: "LinkedIn" },
      { href: "/contact", label: "All contacts" },
    ],
    next: ["who", "suites", "journal"],
  },
  {
    id: "open-suites",
    question: "Take me to the suites",
    answer: "Opening the suites.",
    keywords: ["open suite", "go to suite", "take me to the suite", "show me the suite"],
    navigate: "/suites",
    next: [],
  },
  {
    id: "open-journal",
    question: "Take me to the journal",
    answer: "Opening the journal.",
    keywords: ["open journal", "go to journal", "open blog", "take me to the journal", "take me to the blog"],
    navigate: "/blog",
    next: [],
  },
  {
    id: "home",
    question: "Back to our chat",
    answer: "Sure, back to our chat.",
    keywords: ["back", "close", "home", "chat"],
    navigate: "/",
    next: [],
  },
  /* One "open" per suite, from lib/products. */
  ...suites.map(
    (s): Intent => ({
      id: `open-${s.id}`,
      question: `Open ${s.name}`,
      answer: `Opening ${s.name}.`,
      keywords: [s.name.toLowerCase(), s.id],
      navigate: `/suites/${s.id}`,
      next: [],
    }),
  ),
];

/* What each suite's page says: the suite, then its apps in a few words. */
const SUITE_LINES: Record<string, string> = {
  mysmartmates: "MySmartMates. MySellingMate turns one photo into a price and a place to sell it.",
  mycameraroll: "MyCameraRoll. MyLooper sorts and loops your videos, MyTwinLens mirrors your iPhone when you travel solo.",
  mydailysuccess: "MyDailySuccess. MyGrowth tracks habits that compound, MySuccess reminds you how good you are.",
  myfreetime: "MyFreeTime. MyMoodLab scores your mood with honest feedback, MyYahtzee is Yahtzee with friends, no paper.",
};

/* What each journal series says. */
const SERIES_LINES: Record<string, string> = {
  sagomak: "Notes from the studio, on how we build our apps.",
  mysmartmates: "The MySmartMates series: smarter ways to sell what you own.",
  mycameraroll: "The MyCameraRoll series: getting more out of your videos.",
  mydailysuccess: "The MyDailySuccess series: habits, checked against research.",
  myfreetime: "The MyFreeTime series: games, and how to enjoy them.",
};

/**
 * What Sagomak says when a page opens, by path. The first match wins, so
 * the more specific paths come first. Short on purpose: one line, then the
 * page speaks for itself.
 */
const PAGE_PROMPTS: { match: (path: string) => boolean; text: (path: string) => string; next: string[] }[] = [
  {
    match: (p) => p.startsWith("/suites/"),
    text: (p) => SUITE_LINES[p.split("/")[2]] ?? "Here you go. Tap an app to get it.",
    next: ["open-suites", "journal", "home"],
  },
  {
    match: (p) => p === "/suites",
    text: () => "Here are the four suites. Tap one to see its apps.",
    next: ["what", "journal", "home"],
  },
  {
    match: (p) => /^\/blog\/[^/]+\/[^/]+/.test(p),
    text: () => "Enjoy the read.",
    next: ["open-journal", "suites", "home"],
  },
  {
    match: (p) => p.startsWith("/blog/"),
    text: (p) => SERIES_LINES[p.split("/")[2]] ?? "Pick a post to start reading.",
    next: ["open-journal", "suites", "home"],
  },
  {
    match: (p) => p === "/blog",
    text: () => "Our journal. Pick a series or a post.",
    next: ["journal", "suites", "home"],
  },
  {
    match: (p) => p === "/about",
    text: () => "Meet the studio behind the apps.",
    next: ["goal", "contact", "home"],
  },
  {
    match: (p) => p === "/contact",
    text: () => "Every way to reach us, all our apps, and the fine print.",
    next: ["who", "suites", "home"],
  },
  {
    match: (p) => p === "/minigames",
    text: () => "The games are on their way. Check back soon.",
    next: ["suites", "contact", "home"],
  },
];

/* Sagomak's replies to what the visitor does around the site. */
export const ACTION_LINES = {
  restart: "Fresh start. Pick a question.",
  back: "Back to our chat. What's next?",
  dark: "Lights down.",
  light: "Lights up.",
  voice: "Voice on. I'll talk you through it.",
  appstore: "Off to the App Store. Enjoy the app.",
  site: "Opening the app's website in a new tab.",
  mail: "Opening your mail app. Talk soon.",
  linkedin: "See you on LinkedIn.",
} as const;
export type ActionKey = keyof typeof ACTION_LINES;

/* Which recorded clip a page's line uses (see voice.ts). */
export function pageVoiceKey(path: string) {
  const found = PAGE_PROMPTS.find((p) => p.match(path));
  if (!found) return "page:default";
  if (/^\/blog\/[^/]+\/[^/]+/.test(path)) return "page:post";
  if (path.startsWith("/suites/") && !SUITE_LINES[path.split("/")[2]]) return "page:default";
  if (path.startsWith("/blog/") && !SERIES_LINES[path.split("/")[2]]) return "page:default";
  return `page:${path.replace(/\/$/, "")}`;
}

export function pagePrompt(path: string) {
  const found = PAGE_PROMPTS.find((p) => p.match(path));
  return found
    ? { text: found.text(path), next: found.next }
    : { text: "Here you go.", next: ["suites", "contact", "home"] };
}

/* When nothing typed matches. */
export const FALLBACK: Intent = {
  id: "fallback",
  question: "",
  answer:
    "I'm a simple assistant for now and only know about the studio. Try one of these.",
  keywords: [],
  next: ["what", "suites", "who", "contact"],
};

export const findIntent = (id: string) => INTENTS.find((i) => i.id === id);

/* True when an intent would only take the visitor to the page they are
   already on: Sagomak does not offer it there. */
export function pointsHere(intent: Intent, path: string) {
  if (intent.navigate) return intent.navigate === path;
  return !!intent.links?.length && intent.links.every((l) => l.href === path);
}

/* Typed text to an intent, by keyword hits. A phrase keyword ("open
   journal") counts double, so a request to go somewhere beats a question
   about it. */
export function matchIntent(text: string): Intent {
  const clean = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
  const words = clean.split(/\s+/).filter(Boolean);
  let best: Intent = FALLBACK;
  let bestScore = 0;
  for (const intent of INTENTS) {
    let score = 0;
    for (const kw of intent.keywords) {
      if (kw.includes(" ")) {
        if (clean.includes(kw)) score += 2;
      } else if (words.some((w) => w.startsWith(kw))) {
        score += 1;
      }
    }
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  }
  return best;
}
