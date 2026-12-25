export interface Progress {
  /** A short sentence for the reader, such as "Reading comments, page 3". */
  step: string;
  /** 0 to 1, or nothing when the total is not known. */
  done?: number;
}

export interface SourceOptions {
  onProgress?: (progress: Progress) => void;
  signal?: AbortSignal;
  /** Optional GitHub token of the reader. Never stored. */
  token?: string;
  /** Names of the people who hold the keys, for sources that do not say who they are. */
  keepers?: string[];
  /** How to fetch an archive address. Browsers have to go through the Worker. */
  archive?: (url: string, signal?: AbortSignal) => Promise<Response>;
}

/** An error whose message is written for the person using the product. */
export class SourceError extends Error {}

export type Source =
  | { kind: "github"; repo: string; thread?: number }
  | { kind: "mail-archive"; list: string }
  | { kind: "pipermail"; base: string; list: string }
  | { kind: "hyperkitty"; base: string; list: string };
