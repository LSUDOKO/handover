import type { Classifier } from "./classify";
import { ownWords } from "./text";
import { PRESSES, type Press, type Scores } from "./types";

/** The plain alternative the trained model has to beat: one hand-written pattern for each press. */
const PATTERNS: Record<Press, RegExp> = {
  hurry:
    /\b(still (no|not|waiting)|how (much )?long(er)?|taking (so|too) long|been waiting|(when|why) (will|is|isn't|hasn't|has) this .{0,20}(merged?|released?)|(weeks?|months?|years?) (ago|now|and (no|nothing|still)))\b/i,
  blame:
    /\b(don't care|doesn't care|do not care|lost interest|ignor(e|ed|ing)|neglect(ed|ing)?|unresponsive|disappoint(ed|ing)|shame|abandon(ed|ing)?|is (this|the) (project|repo) dead)\b/i,
  control:
    /\b(new|another|more|co-?)\s?maintainers?\b|\b(hand|pass|turn|give)\s(it|this|the \w+|maintenance|maintainership)?\s?(over|on|up|to)\b|\b(commit|write|push|merge|publish|admin) (access|rights?|permissions?)\b|\btake over\b|\bstep down\b|\btransfer (the )?(ownership|repo)/i,
  vouch:
    /\b(would|should|will) (make|be) an? (great|good|excellent|better)? ?(co-?)?maintainer\b|\bvouch for\b|\bdeserves?\b.{0,30}\b(access|rights)\b|\b(make|add) (him|her|them|@\S+)( as)? a? ?(maintainer|collaborator)\b/i,
};

/** The patterns that occur, as extra features for the trained model: "<control>" and so on. */
export const cues = (text: string): string[] =>
  PRESSES.filter((press) => PATTERNS[press].test(text)).map((press) => `<${press}>`);

export const keywords: Classifier = {
  score(body) {
    const text = ownWords(body);
    return Object.fromEntries(PRESSES.map((p) => [p, Number(PATTERNS[p].test(text))])) as Scores;
  },
  presses: (scores) => PRESSES.filter((p) => scores[p] === 1),
  reasons(body, press) {
    const run = ownWords(body).match(PATTERNS[press])?.[0];
    return run ? [{ run: run.toLowerCase(), push: 1 }] : [];
  },
};
