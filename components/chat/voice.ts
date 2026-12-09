/**
 * TEST ONLY. Sagomak's spoken lines, generated with ElevenLabs (voice
 * "Christian", model eleven_v4) to try the idea of a voice that guides the
 * visit. Every line Sagomak says has a clip: the greeting and the four
 * first answers are below, the rest (answers, questions, pages and replies
 * to what the visitor does) are in voice-lines.json. Before the site goes live these clips must
 * come from a plan with a commercial licence, regenerated once the copy is
 * final.
 *
 * `starts` are the seconds at which each word of the line begins, as
 * ElevenLabs returned them, so the text can appear word by word in time
 * with the voice. A line's words are its text split on spaces.
 */
import { pageVoiceKey } from "./script";
import MORE from "./voice-lines.json";

export type VoiceClip = { src: string; duration: number; starts: number[] };

const FIRST: Record<string, VoiceClip> = {
  greeting: {
    src: "/voice-test/greeting.mp3",
    duration: 4.56,
    starts: [0, 0.6, 0.8, 1.84, 1.96, 2.08, 2.4, 2.88, 3, 3.2, 3.36, 3.56, 3.72, 4],
  },
  what: {
    src: "/voice-test/what.mp3",
    duration: 14.08,
    starts: [
      0, 0.28, 0.48, 1.04, 1.16, 1.28, 1.52, 1.92, 2.08, 2.72, 3, 3.12, 3.4, 4.08, 4.24, 4.8, 4.96,
      5.36, 5.84, 6.4, 6.8, 7.04, 7.36, 7.6, 8.68, 8.88, 9.24, 9.48, 10, 10.24, 10.52, 10.64,
      10.92, 11.04, 11.2, 11.52, 12, 12.16, 12.56, 12.96, 13.28,
    ],
  },
  suites: {
    src: "/voice-test/suites.mp3",
    duration: 8.48,
    starts: [
      0, 0.32, 0.52, 1.12, 1.44, 2.32, 2.64, 2.8, 3.2, 3.52, 3.68, 4.16, 4.48, 4.72, 5.12, 5.44,
      5.68, 5.84, 6, 6.8, 7.12, 7.36, 7.52, 7.88,
    ],
  },
  who: {
    src: "/voice-test/who.mp3",
    duration: 10.72,
    starts: [
      0, 0.16, 0.48, 1.04, 1.36, 1.6, 2.48, 2.72, 3.68, 4.08, 4.24, 5.28, 5.48, 5.64, 5.72, 5.84,
      6.08, 6.32, 6.44, 6.56, 6.96, 7.24, 7.44, 7.6, 7.76, 8.52, 8.8, 9.08, 9.28, 9.6, 9.84,
      10.16,
    ],
  },
  goal: {
    src: "/voice-test/goal.mp3",
    duration: 15.2,
    starts: [
      0, 0.28, 0.72, 1.2, 1.52, 1.72, 1.84, 3.12, 3.44, 3.6, 4.08, 4.24, 5.12, 5.32, 5.48, 5.56,
      5.68, 6.32, 6.48, 6.76, 6.88, 7.2, 7.52, 7.76, 8, 8.6, 8.8, 8.96, 9.28, 10.08, 10.4, 10.64,
      11.12, 11.48, 11.72, 11.92, 12.08, 12.24, 12.96, 13.12, 13.36, 13.76, 13.92, 14.08, 14.4,
      14.72, 14.88,
    ],
  },
};

export const VOICE_CLIPS: Record<string, VoiceClip> = { ...FIRST, ...(MORE as Record<string, VoiceClip>) };

/* The clip for a line, by the intent it was said under. A page's line is
   stored as "page:<path>" and shares its clip with similar pages. */
export function clipFor(intent: string | undefined): VoiceClip | undefined {
  if (!intent) return undefined;
  if (intent.startsWith("page:")) return VOICE_CLIPS[pageVoiceKey(intent.slice(5))];
  return VOICE_CLIPS[intent];
}

/** How many characters of `text` are on screen at `t` seconds: every word
    that has started, the one being said filling in across its time. */
export function charsAt(text: string, clip: VoiceClip, t: number) {
  const words = text.split(" ");
  let shown = 0;
  for (let i = 0; i < words.length; i++) {
    const start = clip.starts[i] ?? clip.duration;
    const end = clip.starts[i + 1] ?? clip.duration;
    const wordEnd = shown + words[i].length;
    if (t < start) return shown;
    if (t < end) {
      const part = Math.max(0, Math.min(1, (t - start) / Math.max(0.05, end - start)));
      return Math.min(text.length, shown + Math.ceil(words[i].length * part));
    }
    shown = Math.min(text.length, wordEnd + 1);
  }
  return text.length;
}
