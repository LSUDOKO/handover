import type { KeyHistory } from "../../engine/keys";
import type { Conversation, Reading } from "../../engine/types";

/** What the pages may call. The pages never fetch anything by themselves. */

export interface Progress {
  /** A short sentence for the reader, such as "Reading comments, page 3". */
  step: string;
  /** 0 to 1, or nothing when the total is not known. */
  done?: number;
}

export interface ScanOptions {
  onProgress?: (progress: Progress) => void;
  signal?: AbortSignal;
  /** Optional GitHub token of the visitor. Kept in memory only. */
  token?: string;
  /** Names of the people who hold the keys, for sources that do not say who they are. */
  keepers?: string[];
}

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

export interface Backend {
  /** Accepts "owner/repo", a GitHub link, or the address of a supported mailing-list archive. */
  scan(source: string, options?: ScanOptions): Promise<Conversation>;
  /** Accepts an mbox file or a pasted thread. Throws an Error with a readable message. */
  parse(text: string, options?: ScanOptions): Conversation;
  read(conversation: Conversation): Reading;
  help(reading: Reading): Promise<Help>;
  /** Stores a report and returns its id. Reports expire after 30 days. */
  share(reading: Reading): Promise<string>;
  open(id: string): Promise<Reading>;
  /** Who has published an npm package over the years. Accepts a name or an npmjs.com address. */
  keys(name: string, signal?: AbortSignal): Promise<KeyHistory>;
}
