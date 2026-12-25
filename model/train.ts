/**
 * Trains the message classifier.
 *
 *   bun model/train.ts LABELLED.jsonl [--write]
 *
 * Each line has { ref, repo, body, hurry, blame, control, vouch }. The scores that are printed and
 * stored come from cross-validation in which all messages of one repository stay together, so no
 * message is judged by a model that has seen its project.
 */
import { evidence } from "../src/engine/classify";
import { keywords } from "../src/engine/keywords";

import { PRESSES, type Press } from "../src/engine/types";
import { fit, predict, type Row, random, shuffled } from "./logistic";
import { averagePrecision, counts, threshold } from "./score";

type Labelled = { ref: string; repo: string; body: string } & Record<Press, 0 | 1>;

const FOLDS = 5;
const SEED = 20261225;
/** Keeps the download small. The same limit holds inside cross-validation. */
const RUNS = 3000;
/** Wanted when it still finds a third of the messages. Otherwise the best balance is used. */
const PRECISION = 0.7;
const [file, flag] = process.argv.slice(2);
if (!file) throw new Error("Give the file with the labelled messages.");
const data = (await Bun.file(file).text())
  .trim()
  .split("\n")
  .map((l) => JSON.parse(l) as Labelled);
const runs = data.map((d) => evidence(d.body));

/** The most common word runs seen in at least three messages, with a weight that favours rare ones. */
function vocabulary(rows: readonly number[]) {
  const seen = new Map<string, number>();
  for (const i of rows)
    for (const run of runs[i] as Set<string>) seen.set(run, (seen.get(run) ?? 0) + 1);
  const list = [...seen]
    .filter(([, n]) => n >= 3)
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, RUNS);
  return {
    index: new Map(list.map(([run], i) => [run, i])),
    idf: list.map(([, n]) => Math.log((1 + rows.length) / (1 + n)) + 1),
  };
}

function vector(i: number, { index, idf }: ReturnType<typeof vocabulary>): Row {
  const cells: [number, number][] = [];
  for (const run of runs[i] as Set<string>) {
    const cell = index.get(run);
    if (cell !== undefined) cells.push([cell, idf[cell] as number]);
  }
  const length = Math.hypot(...cells.map(([, x]) => x)) || 1;
  return cells.map(([cell, x]) => [cell, x / length] as const);
}

const repos = shuffled([...new Set(data.map((d) => d.repo))].sort(), random(SEED));
const fold = new Map(repos.map((repo, i) => [repo, i % FOLDS]));
const everyone = data.map((_, i) => i);
const guesses = Object.fromEntries(
  PRESSES.map((p) => [p, new Array<number>(data.length)]),
) as Record<Press, number[]>;
for (let k = 0; k < FOLDS; k++) {
  const inside = everyone.filter((i) => fold.get((data[i] as Labelled).repo) !== k);
  const outside = everyone.filter((i) => fold.get((data[i] as Labelled).repo) === k);
  const words = vocabulary(inside);
  const rows = inside.map((i) => vector(i, words));
  for (const press of PRESSES) {
    const model = fit(
      rows,
      inside.map((i) => (data[i] as Labelled)[press]),
      words.idf.length,
    );
    for (const i of outside) guesses[press][i] = predict(model, vector(i, words));
  }
}

const words = vocabulary(everyone);
const rows = everyone.map((i) => vector(i, words));
const plain = data.map((d) => keywords.score(d.body));
const report: Record<string, unknown> = {};
const labels: Record<string, { bias: number; weights: number[]; threshold: number }> = {};
for (const press of PRESSES) {
  const truth = data.map((d) => d[press]);
  const guess = guesses[press];
  const strict = threshold(truth, guess, PRECISION);
  const enough = counts(
    truth,
    guess.map((p) => p >= strict),
  );
  const limit = enough.recall >= 1 / 3 ? strict : threshold(truth, guess);
  const model = fit(rows, truth, words.idf.length);
  labels[press] = { bias: model.bias, weights: [...model.weights], threshold: limit };
  const own = counts(
    truth,
    guess.map((p) => p >= limit),
  );
  const theirs = counts(
    truth,
    plain.map((s) => s[press] === 1),
  );
  report[press] = {
    model: { ...own, averagePrecision: averagePrecision(truth, guess), threshold: limit },
    keywords: theirs,
  };
  const show = (c: typeof own) =>
    `P ${c.precision.toFixed(2)} R ${c.recall.toFixed(2)} F1 ${c.f1.toFixed(2)}`;
  console.log(
    `${press.padEnd(8)} n=${own.positives} | model ${show(own)} AP ${averagePrecision(truth, guess).toFixed(2)} at ${limit.toFixed(2)} | keywords ${show(theirs)}`,
  );
}

if (flag === "--write") {
  const round = (x: number) => Math.round(x * 1000) / 1000;
  const model = {
    vocabulary: [...words.index.keys()],
    idf: words.idf.map(round),
    labels: Object.fromEntries(
      PRESSES.map((p) => {
        const l = labels[p] as { bias: number; weights: number[]; threshold: number };
        return [
          p,
          {
            bias: round(l.bias),
            weights: l.weights.map(round),
            threshold: round(l.threshold),
          },
        ];
      }),
    ),
  };
  await Bun.write("src/engine/model.json", JSON.stringify(model));
  await Bun.write(
    "model/cross-validation.json",
    `${JSON.stringify({ messages: data.length, repositories: repos.length, folds: FOLDS, seed: SEED, labels: report }, null, 2)}\n`,
  );
  console.log(`${words.index.size} word runs`);
}
