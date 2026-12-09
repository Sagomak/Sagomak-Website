import type { VoiceClip } from "@/components/chat/voice";
import type { Formation } from "./swarm";
import CLIPS from "./clips.json";

/**
 * The spoken tour, step by step: what Sagomak says, the recording (TEST
 * ONLY, see components/chat/voice.ts), and where the swarm goes while the
 * line plays. Each `focus` is the element the page scrolls to.
 */
export type TourStep = {
  id: keyof typeof CLIPS;
  text: string;
  clip: VoiceClip;
  swarm: Formation;
  focus: string;
};

const clip = (id: keyof typeof CLIPS) => CLIPS[id] as VoiceClip & { text: string };

const step = (id: keyof typeof CLIPS, swarm: Formation, focus: string): TourStep => ({
  id,
  text: clip(id).text,
  clip: clip(id),
  swarm,
  focus,
});

/* Each line gets its own gesture, so the swarm reads as something that
   chooses how to show a thing rather than a screensaver. */
export const TOUR: TourStep[] = [
  step("intro", { kind: "sphere", els: "#tour-orb" }, "#tour-orb"),
  step("mission", { kind: "underline", els: "#tour-mission-title", pad: 16 }, "#tour-mission-title"),
  step("idea", { kind: "brackets", els: "#tour-pillars > *", pad: 10 }, "#tour-pillars"),
  step("sellingmate", { kind: "arrows", els: "#tour-app-mysellingmate", pad: 16 }, "#tour-app-mysellingmate"),
  step("growth", { kind: "orbit", els: "#tour-app-mygrowth", pad: 22 }, "#tour-app-mygrowth"),
  step("suites", { kind: "trace", els: "#suites .grid > *", pad: 18 }, "#suites .grid"),
  step("end", { kind: "brackets", els: "header nav ul", pad: 8 }, "body"),
];

/** Where Sagomak rests, before and after the tour. */
export const HOME: Formation = { kind: "sphere", els: "#tour-orb" };
