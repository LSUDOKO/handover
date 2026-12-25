import type { Press } from "../../engine/types";

/** The words for each press, used wherever one is named. The samples are invented. */
export const PRESS: Record<Press, { name: string; means: string; sample: string }> = {
  hurry: {
    name: "Hurry",
    means: "Says you are too slow, and that others are waiting.",
    sample: "It has been weeks. How long does it take to read one patch?",
  },
  blame: {
    name: "Blame",
    means: "Makes the state of the project your personal failing.",
    sample: "You have clearly lost interest, and everyone here pays for it.",
  },
  control: {
    name: "Control",
    means: "Asks you to share the keys, or to give them up.",
    sample: "Add a second maintainer now, or hand the project over.",
  },
  vouch: {
    name: "Vouch",
    means: "Speaks up for one person who should get more access.",
    sample: "Teo already does all the work. Why not give him commit access?",
  },
};
