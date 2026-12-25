import type { Press } from "../../engine/types";

/**
 * Every number the site states about how well Handover works. They come from model/results and
 * model/cross-validation.json, and e2e/proof.spec.ts fails when the two differ.
 */
export interface Score {
  /** Share of the messages it marked that the annotators had marked too, 0 to 1. */
  precision: number;
  /** Share of the messages the annotators had marked that it found, 0 to 1. */
  recall: number;
}

/** One project can be alerted on several times, so both are counted. */
export interface Alarms {
  times: number;
  projects: number;
}

export interface Method {
  /** The first day of each level on XZ, YYYY-MM-DD, or nothing when it was never reached. */
  xz: { watch: string; slow?: string };
  /** On the held-out ordinary projects. */
  slow: Alarms;
  any: Alarms;
  labels: Record<Press, Score>;
}

const model: Method = {
  xz: { watch: "2022-06-21" },
  slow: { times: 3, projects: 2 },
  any: { times: 17, projects: 9 },
  labels: {
    hurry: { precision: 0.715, recall: 0.601 },
    blame: { precision: 0.478, recall: 0.587 },
    control: { precision: 0.727, recall: 0.785 },
    vouch: { precision: 0.7, recall: 0.614 },
  },
};

const keywords: Method = {
  xz: { watch: "2022-06-07", slow: "2022-06-21" },
  slow: { times: 23, projects: 11 },
  any: { times: 45, projects: 14 },
  labels: {
    hurry: { precision: 0.403, recall: 0.571 },
    blame: { precision: 0.442, recall: 0.475 },
    control: { precision: 0.555, recall: 0.604 },
    vouch: { precision: 0.205, recall: 0.316 },
  },
};

export const PROOF = {
  measuredOn: "2026-12-25",
  /** Counted from the day the model first reached "watch", the lower of the two alert levels. */
  xz: { daysBeforeKeys: 192, daysBeforeDisclosure: 647 },
  ordinary: { projects: 15, messages: 28_491, months: 816 },
  labelled: { messages: 2210, repositories: 1368 },
  /** How far the limits were lowered after cross-validation. */
  sensitivity: 0.85,
  firstVersion:
    "Our first frozen version gave no alert on XZ. Its limits came from single messages. We then set one sensitivity factor on ten other ordinary projects, inside a budget that was set after the first scoring but before any factor was tried, left the rules alone, and scored once more. We had seen the XZ result by then, so XZ is a case study, not a blind test.",
  model,
  keywords,
};

/** What /keys would have marked on popular npm packages, from model/results/publishers.json. */
export const PUBLISHERS = { packages: 176, newPublishers: 225, worthALook: 39 };
