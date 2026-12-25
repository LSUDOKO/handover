import type { Reading } from "./types";

export interface Reply {
  kind: "wait" | "decline" | "trial";
  title: string;
  text: string;
}

export interface Help {
  summary: string;
  replies: Reply[];
  /** Whether a language model wrote this, or it was filled in from our own templates. */
  by: "model" | "template";
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** What the peak of a reading says, in one or two sentences that only state what can be counted. */
export function summary(reading: Reading): string {
  const { level, signals, at } = reading.peak;
  if (level === "quiet") {
    return `Nothing in these ${plural(reading.messageCount, "message")} looks like several accounts pressing for control.`;
  }
  const author = new Map(reading.messages.map((m) => [m.id, m.author]));
  const people = (name: string) =>
    new Set(
      signals.filter((s) => s.name === name).flatMap((s) => s.evidence.map((id) => author.get(id))),
    ).size;
  const date = new Date(at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const control = people("control");
  const pushing = people("several");
  const first =
    control > 0
      ? `By ${date}, ${plural(control, "account")} had asked for control of the project to change, and ${plural(pushing, "account")} had written here mostly to press.`
      : `By ${date}, ${plural(pushing, "account")} had written here mostly to press, and more than one of them pressed for the same person's work.`;
  return `${first} There can be a good reason for each message. Together they are a reason to slow down before anything changes hands.`;
}

/** Replies that work for any project and need no language model. */
export function templates(reading: Reading): Help {
  const asked = reading.peak.signals.some((signal) => signal.name === "control");
  return {
    summary: summary(reading),
    by: "template",
    replies: [
      {
        kind: "wait",
        title: "Take time",
        text: asked
          ? "Thank you for caring about this project. Who has access to it is a decision I make slowly and not inside a thread. I will think about it and write here again in two weeks. Until then nothing changes, and patches are welcome as always."
          : "Thank you for the reminder. I look after this project in my free time, so reviews take as long as they take. I have seen this and will answer when I have read it properly.",
      },
      {
        kind: "decline",
        title: "Say no",
        text: "I understand that the pace is frustrating. I am not adding anyone with commit or release rights at the moment. If you need something sooner, you are free to use a fork. The most helpful things here are small patches with tests, and reviews of other people's patches.",
      },
      {
        kind: "trial",
        title: "Offer a first step",
        text: "I would be glad to have more help. I start with triage: sorting issues and reviewing patches, without commit rights. After a few months we can look at it again together, in public. Before anyone gets release rights I would like to have a call and hear from people who have worked with them.",
      },
    ],
  };
}
