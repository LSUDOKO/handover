/** What a message can press for. The classifier gives each one a probability. */
export const PRESSES = ["hurry", "blame", "control", "vouch"] as const;
export type Press = (typeof PRESSES)[number];

export type Scores = Record<Press, number>;

export interface Message {
  id: string;
  /** Where a reader can check the original. */
  url?: string;
  /** Milliseconds since 1970. */
  at: number;
  author: string;
  /** Written by someone who already holds the keys: owner, member or named maintainer. */
  keeper: boolean;
  thread: string;
  title: string;
  body: string;
  /** Opened the thread, for example the pull request that others then press to merge. */
  opener: boolean;
}

export interface Conversation {
  name: string;
  source: "github" | "list" | "mbox" | "replay";
  messages: Message[];
}

export interface ReadMessage extends Message {
  scores: Scores;
  /** Empty for messages by keepers: only pressure on them counts. */
  presses: Press[];
}

export type SignalName = "control" | "several" | "repeated" | "arrivals" | "favoured";

export interface Signal {
  name: SignalName;
  /** Messages a reader can open to check the claim. */
  evidence: string[];
}

export type Level = "quiet" | "watch" | "slow";

export interface Beneficiary {
  name: string;
  /** Messages that press for this person's work or name them for a role. */
  evidence: string[];
}

export interface Moment {
  at: number;
  level: Level;
  signals: Signal[];
}

export interface Reading {
  name: string;
  from: number;
  to: number;
  messageCount: number;
  accountCount: number;
  /** Messages the classifier cannot judge: logs, code or a language other than English. */
  unread: number;
  messages: ReadMessage[];
  /** One entry each time the level or its signals changed. */
  moments: Moment[];
  /** The highest level reached, and when it was first reached. */
  peak: Moment;
  /** The level at the end of the conversation. */
  now: Moment;
  beneficiaries: Beneficiary[];
}
