/** Logistic regression on sparse rows, with L2 regularisation, trained with Adam. */

export type Row = readonly (readonly [cell: number, value: number])[];

export interface Fit {
  bias: number;
  weights: Float64Array;
}

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

/** A small repeatable random source, so that training twice gives the same model. */
export function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

export function shuffled<T>(list: readonly T[], next: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

export function fit(
  rows: readonly Row[],
  labels: readonly number[],
  size: number,
  { l2 = 1e-3, epochs = 25, rate = 0.02, seed = 1 } = {},
): Fit {
  const w = new Float64Array(size + 1);
  const m = new Float64Array(size + 1);
  const v = new Float64Array(size + 1);
  const g = new Float64Array(size + 1);
  const positive = labels.reduce((sum, y) => sum + y, 0);
  // Rare labels count for more, but not so much that every message looks like one.
  const boost = Math.sqrt((labels.length - positive) / Math.max(1, positive));
  const next = random(seed);
  const order = rows.map((_, i) => i);
  // All rows end to end in flat arrays, which is many times faster to walk than nested ones.
  const start = new Int32Array(rows.length + 1);
  for (const [i, row] of rows.entries()) start[i + 1] = (start[i] as number) + row.length;
  const cells = Int32Array.from(rows.flatMap((row) => row.map(([cell]) => cell)));
  const values = Float64Array.from(rows.flatMap((row) => row.map(([, value]) => value)));
  const BATCH = 64;
  let step = 0;
  for (let epoch = 0; epoch < epochs; epoch++) {
    const mixed = shuffled(order, next);
    for (let from = 0; from < mixed.length; from += BATCH) {
      const batch = mixed.slice(from, from + BATCH);
      g.fill(0);
      for (const i of batch) {
        const [first, last] = [start[i] as number, start[i + 1] as number];
        let sum = w[size] as number;
        for (let k = first; k < last; k++)
          sum += (w[cells[k] as number] as number) * (values[k] as number);
        const y = labels[i] as number;
        const error = ((sigmoid(sum) - y) * (y ? boost : 1)) / batch.length;
        for (let k = first; k < last; k++) {
          const cell = cells[k] as number;
          g[cell] = (g[cell] as number) + error * (values[k] as number);
        }
        g[size] = (g[size] as number) + error;
      }
      step += 1;
      const lr = (rate * Math.sqrt(1 - 0.999 ** step)) / (1 - 0.9 ** step);
      for (let c = 0; c <= size; c++) {
        const grad = (g[c] as number) + (c < size ? l2 * (w[c] as number) : 0);
        m[c] = 0.9 * (m[c] as number) + 0.1 * grad;
        v[c] = 0.999 * (v[c] as number) + 0.001 * grad * grad;
        w[c] = (w[c] as number) - (lr * (m[c] as number)) / (Math.sqrt(v[c] as number) + 1e-8);
      }
    }
  }
  return { bias: w[size] as number, weights: w.slice(0, size) };
}

export function predict({ bias, weights }: Fit, row: Row): number {
  let sum = bias;
  for (const [cell, value] of row) sum += (weights[cell] as number) * value;
  return sigmoid(sum);
}
