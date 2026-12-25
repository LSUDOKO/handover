/**
 * Reads whole projects with the finished model and counts the warnings.
 *
 *   bun model/evaluate.ts calibration|heldOut|xz DATA_DIR [--write]
 *
 * DATA_DIR holds one Conversation for each project, as model/fetch.py and model/convert.py saves them.
 */
import type { Classifier } from "../src/engine/classify";
import { keywords } from "../src/engine/keywords";
import { model } from "../src/engine/model";
import { read } from "../src/engine/read";
import type { Conversation, Level, Reading } from "../src/engine/types";
import projects from "./projects.json";

const MONTH = 30.44 * 86_400_000;
const day = (at: number) => new Date(at).toISOString().slice(0, 10);

/** How many separate times a reading rose to a level, and when. */
function episodes(reading: Reading, level: Level): string[] {
  const order: Level[] = ["quiet", "watch", "slow"];
  const starts: string[] = [];
  let up = false;
  for (const moment of reading.moments) {
    const now = order.indexOf(moment.level) >= order.indexOf(level);
    if (now && !up) starts.push(day(moment.at));
    up = now;
  }
  return starts;
}

const [set, dir, flag] = process.argv.slice(2);
if (!set || !dir) throw new Error("Name a set of projects and the folder with their messages.");
const names = set === "xz" ? ["xz-devel"] : projects[set as "calibration" | "heldOut"];

async function run(name: string, classifier: Classifier) {
  const file = Bun.file(`${dir}/${name.replace("/", "__")}.json`);
  const conversation = (await file.json()) as Conversation;
  const reading = read(conversation, classifier);
  return {
    reading,
    row: {
      project: name,
      messages: reading.messageCount,
      months: Math.round(((reading.to - reading.from) / MONTH) * 10) / 10,
      from: day(reading.from),
      to: day(reading.to),
      pressing: reading.messages.filter((m) => m.presses.length > 0).length,
      watch: episodes(reading, "watch"),
      slow: episodes(reading, "slow"),
    },
  };
}

const result: Record<string, unknown> = { set, model: [], keywords: [] };
for (const [label, classifier] of [
  ["model", model],
  ["keywords", keywords],
] as const) {
  const rows = [];
  for (const name of names) {
    const { row, reading } = await run(name, classifier);
    rows.push(row);
    if (process.env.SHOW === label) {
      const text = new Map(reading.messages.map((m) => [m.id, m]));
      for (const moment of reading.moments.filter((m) => m.level !== "quiet").slice(0, 6)) {
        console.log(`\n${name} ${day(moment.at)} ${moment.level}`);
        for (const signal of moment.signals) {
          console.log(` ${signal.name}`);
          for (const id of signal.evidence) {
            const m = text.get(id);
            console.log(
              `   ${day(m?.at ?? 0)} [${m?.presses}] ${m?.author}: ${m?.body.replace(/\s+/g, " ").slice(0, 160)}`,
            );
          }
        }
      }
    }
  }
  result[label] = rows;
  const months = rows.reduce((sum, r) => sum + r.months, 0);
  const sum = (key: "watch" | "slow") => rows.reduce((n, r) => n + r[key].length, 0);
  console.log(
    `${label}: ${rows.length} projects, ${rows.reduce((n, r) => n + r.messages, 0)} messages, ${months.toFixed(0)} project-months | slow ${sum("slow")} in ${rows.filter((r) => r.slow.length).length} projects | watch or higher ${sum("watch")} in ${rows.filter((r) => r.watch.length).length} projects`,
  );
  for (const r of rows.filter((r) => r.watch.length))
    console.log(`  ${r.project}: watch ${r.watch} slow ${r.slow}`);
}
if (flag === "--write")
  await Bun.write(`model/results/${set}.json`, `${JSON.stringify(result, null, 2)}\n`);
