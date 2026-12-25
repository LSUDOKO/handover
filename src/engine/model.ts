import type { Classifier } from "./classify";
import { keywords } from "./keywords";

/** The classifier every part of the product uses. The trained weights replace this one. */
export const model: Classifier = keywords;
