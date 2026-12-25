import type { Level, Reading } from "../src/engine/types";

export interface Counts {
  precision: number;
  recall: number;
  f1: number;
  positives: number;
  found: number;
}

export function counts(truth: readonly number[], said: readonly boolean[]): Counts {
  let [hit, found, positives] = [0, 0, 0];
  for (const [i, y] of truth.entries()) {
    positives += y;
    if (said[i]) found += 1;
    if (said[i] && y) hit += 1;
  }
  const precision = found ? hit / found : 0;
  const recall = positives ? hit / positives : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return { precision, recall, f1, positives, found };
}

/** The lowest threshold that keeps the wanted precision, or the one with the best F1 score. */
export function threshold(truth: readonly number[], p: readonly number[], precision?: number) {
  const steps = Array.from({ length: 181 }, (_, i) => 0.05 + i * 0.005);
  const at = steps.map((t) => ({
    t,
    ...counts(
      truth,
      p.map((x) => x >= t),
    ),
  }));
  const kept =
    precision === undefined ? [] : at.filter((s) => s.precision >= precision && s.found > 0);
  return (kept.length > 0 ? kept : at).reduce((a, b) => (b.f1 > a.f1 ? b : a)).t;
}

/** How well the scores rank the messages: 1 is perfect, the share of positives is chance. */
export function averagePrecision(truth: readonly number[], p: readonly number[]): number {
  const order = p.map((_, i) => i).sort((a, b) => (p[b] as number) - (p[a] as number));
  let [hit, sum] = [0, 0];
  for (const [rank, i] of order.entries()) {
    if (truth[i]) {
      hit += 1;
      sum += hit / (rank + 1);
    }
  }
  return hit ? sum / hit : 0;
}

/** Agreement of two annotators beyond chance. */
export function kappa(a: readonly number[], b: readonly number[]): number {
  const n = a.length;
  const same = a.filter((x, i) => x === b[i]).length / n;
  const [pa, pb] = [a, b].map((l) => l.reduce((s, x) => s + x, 0) / n) as [number, number];
  const chance = pa * pb + (1 - pa) * (1 - pb);
  return chance === 1 ? 1 : (same - chance) / (1 - chance);
}

const day = (at: number) => new Date(at).toISOString().slice(0, 10);

/** The days on which a reading rose to a level. */
export function episodes(reading: Reading, level: Level): string[] {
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
