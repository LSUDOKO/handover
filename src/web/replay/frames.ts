import type { Conversation, Press, Reading, ReadMessage } from "../../engine/types";
import { DAY, fromIso, monthName } from "../content/format";
import { STORY } from "../content/story";
import { type Change, levelChanges } from "../report/derive";

export type Frame =
  | { kind: "month"; at: number }
  | { kind: "message"; at: number; message: ReadMessage }
  | { kind: "level"; at: number; change: Change; first: boolean }
  | { kind: "keys" | "found"; at: number };

const WINDOW = 90 * DAY;

/** Messages, changes of level and silent months, in the order they happened. */
export function toFrames(reading: Reading, real: boolean): Frame[] {
  const seen = new Set<string>();
  const frames: Frame[] = [
    ...reading.messages.map((message) => ({ kind: "message" as const, at: message.at, message })),
    ...levelChanges(reading.moments).map((change) => {
      const first = !seen.has(change.level) && change.level !== "quiet";
      seen.add(change.level);
      return { kind: "level" as const, at: change.at, change, first };
    }),
  ];
  if (real) {
    if (STORY.keys) frames.push({ kind: "keys", at: fromIso(STORY.keys) });
    frames.push({ kind: "found", at: fromIso(STORY.disclosure) });
  }
  const month = (at: number) => new Date(at).toISOString().slice(0, 7);
  const busy = new Set(frames.map((frame) => month(frame.at)));
  const last = Math.max(...frames.map((frame) => frame.at));
  const start = new Date(reading.from);
  for (let i = 1; ; i++) {
    const at = Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i, 1);
    if (at > last) break;
    if (!busy.has(month(at))) frames.push({ kind: "month", at });
  }
  // The sort is stable, so a change of level stays behind the message that caused it.
  return frames.sort((a, b) => a.at - b.at);
}

/** Pressing messages of the last 90 days: what weighs on the maintainer at that moment. */
export const weight = (reading: Reading, at: number): ReadMessage[] =>
  reading.messages.filter((m) => m.presses.length > 0 && m.at <= at && m.at > at - WINDOW);

/** How long a frame stays at normal speed, in milliseconds. */
export function stay(frame: Frame): number {
  if (frame.kind === "month") return 500;
  if (frame.kind === "message") {
    const { presses, body } = frame.message;
    return presses.length > 0 ? 2200 + Math.min(body.length * 9, 3800) : 800;
  }
  return frame.kind === "level" && !frame.first ? 2200 : 5000;
}

export function tell(frame: Frame): string {
  const date = new Date(frame.at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  switch (frame.kind) {
    case "month":
      return `${monthName(frame.at)} ${new Date(frame.at).getUTCFullYear()}, nothing new`;
    case "message":
      return `${date}, message by ${frame.message.author}`;
    case "level":
      return `${date}, the level is now ${{ quiet: "quiet", watch: "watch", slow: "slow down" }[frame.change.level]}`;
    case "keys":
      return `${date}, the keys changed hands`;
    case "found":
      return `${date}, the backdoor was reported`;
  }
}

/** How tall a frame stands on the strip above the slider, 0 to 1. */
export function height(frame: Frame): number {
  if (frame.kind === "month") return 0.12;
  if (frame.kind === "message") return 0.22 + frame.message.presses.length * 0.22;
  return 1;
}

export const isKey = (frame: Frame): boolean =>
  frame.kind === "keys" ||
  (frame.kind === "message" && frame.message.presses.includes("control" satisfies Press));

function isConversation(value: unknown): value is Conversation {
  const { name, messages } = (value ?? {}) as Partial<Conversation>;
  return (
    typeof name === "string" &&
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.every((m) => typeof m.body === "string" && Number.isFinite(m.at))
  );
}

/** The XZ messages, or nothing while the file is missing: the server then sends the page itself. */
export async function loadStory(): Promise<Conversation | undefined> {
  try {
    const story: unknown = await (await fetch("/replay/xz.json")).json();
    return isConversation(story) ? story : undefined;
  } catch {
    return undefined;
  }
}
