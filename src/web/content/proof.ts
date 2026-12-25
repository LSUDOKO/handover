/**
 * Every number the site states about how well Handover works. A value that is null has not been
 * measured yet, and the pages say so.
 */
export interface Method {
  /** Share of the messages it marked that people had marked too, 0 to 1. */
  precision: number | null;
  /** Share of the messages people had marked that it found, 0 to 1. */
  recall: number | null;
  /** Held-out ordinary projects on which it reached the highest level. */
  falseAlarms: number | null;
}

export interface Proof {
  /** YYYY-MM-DD */
  measuredOn: string | null;
  xz: {
    /** The first day the level reached "slow down", YYYY-MM-DD. */
    warnedOn: string | null;
    daysBeforeKeys: number | null;
    daysBeforeDisclosure: number | null;
  };
  ordinary: {
    projects: number | null;
    messages: number | null;
    /** Projects that reached "watch" but went no higher. */
    watch: number | null;
    /** Projects that reached "slow down". */
    slow: number | null;
  };
  methods: { model: Method; keywords: Method };
}

const open: Method = { precision: null, recall: null, falseAlarms: null };

export const PROOF: Proof = {
  measuredOn: null,
  xz: { warnedOn: null, daysBeforeKeys: null, daysBeforeDisclosure: null },
  ordinary: { projects: null, messages: null, watch: null, slow: null },
  methods: { model: open, keywords: open },
};
