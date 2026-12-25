import { cues } from "./keywords";
import { features, ownWords } from "./text";
import { PRESSES, type Press, type Scores } from "./types";

export interface Weights {
  /** Word runs, in the order the weight rows use. */
  vocabulary: string[];
  idf: number[];
  labels: Record<Press, { bias: number; weights: number[]; threshold: number }>;
}

export interface Classifier {
  score(body: string): Scores;
  /** The presses whose score passes its threshold: chosen in cross-validation, then lowered together by model/calibrate.ts. */
  presses(scores: Scores): Press[];
  /** The word runs that raised one score the most. */
  reasons(body: string, press: Press, limit?: number): { run: string; push: number }[];
}

/** Everything the model looks at in one message. Training uses the same function. */
export function evidence(body: string): Set<string> {
  const text = ownWords(body);
  const found = features(text);
  for (const cue of cues(text)) found.add(cue);
  return found;
}

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

export function classifier(model: Weights): Classifier {
  const index = new Map(model.vocabulary.map((run, i) => [run, i]));

  const vector = (body: string) => {
    const cells: [number, number][] = [];
    let square = 0;
    for (const run of evidence(body)) {
      const i = index.get(run);
      if (i === undefined) continue;
      const value = model.idf[i] as number;
      cells.push([i, value]);
      square += value * value;
    }
    const length = Math.sqrt(square) || 1;
    return cells.map(([i, value]) => [i, value / length] as const);
  };

  return {
    score(body) {
      const cells = vector(body);
      const scores = {} as Scores;
      for (const press of PRESSES) {
        const { bias, weights } = model.labels[press];
        let sum = bias;
        for (const [i, value] of cells) sum += (weights[i] as number) * value;
        scores[press] = cells.length === 0 ? 0 : sigmoid(sum);
      }
      return scores;
    },
    presses: (scores) => PRESSES.filter((p) => scores[p] >= model.labels[p].threshold),
    reasons(body, press, limit = 5) {
      const { weights } = model.labels[press];
      return vector(body)
        .map(([i, value]) => ({
          run: model.vocabulary[i] as string,
          push: (weights[i] as number) * value,
        }))
        .filter((reason) => reason.push > 0 && !reason.run.startsWith("<"))
        .sort((a, b) => b.push - a.push)
        .slice(0, limit);
    },
  };
}
