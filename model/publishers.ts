/**
 * Counts how often ordinary popular packages would be marked "worth a look".
 *
 *   bun model/publishers.ts [--write]
 */
import { keyHistory } from "../src/engine/keys";

const TOPICS = [
  "util",
  "stream",
  "parser",
  "cli",
  "http",
  "promise",
  "string",
  "array",
  "react",
  "file",
];
const YEAR = 365.25 * 86_400_000;
const get = async (path: string) =>
  (
    await fetch(`https://registry.npmjs.org/${path}`, { signal: AbortSignal.timeout(20_000) })
  ).json();

const names = new Set<string>();
for (const found of await Promise.all(
  TOPICS.map((t) =>
    get(`-/v1/search?text=keywords:${t}&popularity=1.0&quality=0.0&maintenance=0.0&size=20`),
  ),
)) {
  for (const { package: p } of (found as { objects: { package: { name: string } }[] }).objects)
    names.add(p.name);
}
const queue = [...names].sort();
const total = {
  packages: 0,
  unread: 0,
  years: 0,
  newPublishers: 0,
  worthALook: 0,
  packagesWorthALook: 0,
};
const worker = async () => {
  for (let name = queue.pop(); name; name = queue.pop()) {
    try {
      const { releases, changes } = keyHistory((await get(name.replace("/", "%2f"))) as object);
      const marked = changes.filter((c) => c.look).length;
      total.packages += 1;
      total.years += releases[0] ? (Date.now() - releases[0].at) / YEAR : 0;
      total.newPublishers += changes.length;
      total.worthALook += marked;
      total.packagesWorthALook += marked > 0 ? 1 : 0;
    } catch {
      total.unread += 1;
    }
  }
};
await Promise.all(Array.from({ length: 6 }, worker));
total.years = Math.round(total.years);
console.log(total);
if (process.argv.includes("--write")) {
  const day = new Date().toISOString().slice(0, 10);
  await Bun.write(
    "model/results/publishers.json",
    `${JSON.stringify({ day, ...total }, null, 2)}\n`,
  );
}
