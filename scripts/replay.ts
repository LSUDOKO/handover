/**
 * Prepares the XZ replay for the site from the full archive.
 *
 *   bun scripts/replay.ts XZ_CONVERSATION.json
 *
 * The site shows April 2021 to March 2024. Messages that do not press are cut to a short extract,
 * and the script stops if that would change a single warning.
 */
import { model } from "../src/engine/model";
import { read } from "../src/engine/read";
import type { Conversation } from "../src/engine/types";

const FROM = Date.UTC(2021, 3, 1);
const TO = Date.UTC(2024, 2, 29);
const whole = (await Bun.file(process.argv[2] as string).json()) as Conversation;
const full = read(whole, model);

const used = new Set(full.moments.flatMap((m) => m.signals.flatMap((s) => s.evidence)));
const pressing = new Set(full.messages.filter((m) => m.presses.length > 0).map((m) => m.id));
const messages = whole.messages
  .filter((m) => m.at >= FROM && m.at < TO)
  .map((m) => {
    if (used.has(m.id) || pressing.has(m.id)) return m;
    const short = m.body.slice(0, 280).replace(/\s+\S*$/, "");
    return m.body.length <= 280 ? m : { ...m, body: `${short} …` };
  });
const shown = read({ ...whole, messages }, model);

const warnings = (moments: typeof full.moments) =>
  moments.filter((m) => m.at >= FROM + 90 * 86_400_000).map((m) => [m.at, m.level]);
if (JSON.stringify(warnings(full.moments)) !== JSON.stringify(warnings(shown.moments))) {
  throw new Error("The shortened replay gives different warnings from the full archive.");
}
await Bun.write("public/replay/xz.json", JSON.stringify({ ...whole, messages }));
console.log(
  `${messages.length} messages, ${shown.moments.length} moments, same warnings as the full archive`,
);
