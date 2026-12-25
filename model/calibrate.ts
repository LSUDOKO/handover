/**
 * Sets how sensitive the finished model is, on the calibration projects only.
 *
 *   bun model/calibrate.ts DATA_DIR [--write]
 *
 * One factor lowers all four thresholds from cross-validation together. The lowest factor is used
 * for which it and every higher step stay within the budget of "slow down" warnings. The budget was
 * fixed before any factor was tried: about one warning for each project in ten years.
 */
import { type Classifier, classifier, type Weights } from "../src/engine/classify";
import weights from "../src/engine/model.json";
import { read } from "../src/engine/read";
import { type Conversation, PRESSES, type Scores } from "../src/engine/types";
import trained from "./cross-validation.json";
import projects from "./projects.json";
import { episodes } from "./score";

const BUDGET = 3;
const [dir, flag] = process.argv.slice(2);
if (!dir) throw new Error("Name the folder with the messages of the projects.");

const model = classifier(weights as Weights);
const talks = await Promise.all(
  projects.calibration.map(async (name) => {
    const file = Bun.file(`${dir}/${name.replace("/", "__")}.json`);
    const talk = (await file.json()) as Conversation;
    return { talk, scores: new Map(talk.messages.map((m) => [m.body, model.score(m.body)])) };
  }),
);

const steps: { factor: number; slow: number; watch: number }[] = [];
for (let percent = 100; percent >= 40; percent -= 5) {
  const factor = percent / 100;
  const presses = (s: Scores) =>
    PRESSES.filter((p) => s[p] >= trained.labels[p].model.threshold * factor);
  const readings = talks.map(({ talk, scores }) => {
    const known: Classifier = {
      ...model,
      score: (body) => scores.get(body) as Scores,
      presses,
    };
    return read(talk, known);
  });
  const total = (level: "watch" | "slow") =>
    readings.reduce((n, reading) => n + episodes(reading, level).length, 0);
  const step = { factor, slow: total("slow"), watch: total("watch") };
  steps.push(step);
  console.log(step);
  if (step.slow > BUDGET) break;
}
const chosen = steps.filter((step) => step.slow <= BUDGET).at(-1)?.factor ?? 1;
console.log(`factor ${chosen}`);

if (flag === "--write") {
  const labels = Object.fromEntries(
    PRESSES.map((p) => {
      const threshold = Math.round(trained.labels[p].model.threshold * chosen * 1000) / 1000;
      return [p, { ...weights.labels[p], threshold }];
    }),
  );
  await Bun.write("src/engine/model.json", JSON.stringify({ ...weights, labels }));
  await Bun.write(
    "model/calibration.json",
    `${JSON.stringify({ budget: BUDGET, factor: chosen, steps }, null, 2)}\n`,
  );
}
