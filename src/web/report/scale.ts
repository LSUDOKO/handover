import type { ReadMessage } from "../../engine/types";

/** Marks are 44 px wide so that a finger can hit them. */
export const MARK = 44;
/** After this many rows a crowded lane moves marks to the right instead of growing further. */
const MAX_ROWS = 6;

export interface Placed {
  message: ReadMessage;
  x: number;
  row: number;
}

export interface Lane {
  author: string;
  marks: Placed[];
  rows: number;
}

export interface Scale {
  from: number;
  to: number;
  x: (at: number) => number;
}

/** The axis covers the messages that press, with some air on both sides. */
export function scale(messages: ReadMessage[], width: number): Scale {
  const first = Math.min(...messages.map((m) => m.at));
  const last = Math.max(...messages.map((m) => m.at));
  const air = Math.max((last - first) * 0.04, 3 * 86_400_000);
  const from = first - air;
  const to = last + air;
  return { from, to, x: (at) => ((at - from) / (to - from)) * width };
}

export function lanes(messages: ReadMessage[], { x }: Scale, width: number): Lane[] {
  const by = Map.groupBy(messages, (message) => message.author);
  return [...by]
    .map(([author, list]) => {
      const ends: number[] = [];
      const marks = list
        .toSorted((a, b) => a.at - b.at)
        .map((message) => {
          let left = Math.max(0, Math.min(width - MARK, x(message.at) - MARK / 2));
          let row = ends.findIndex((end) => end <= left);
          if (row < 0 && ends.length < MAX_ROWS) row = ends.length;
          if (row < 0) {
            row = ends.indexOf(Math.min(...ends));
            left = Math.min(width - MARK, ends[row] as number);
          }
          ends[row] = left + MARK;
          return { message, x: left, row };
        });
      return { author, marks, rows: ends.length };
    })
    .sort((a, b) => b.marks.length - a.marks.length);
}

/** Month starts inside the axis, thinned out until their names fit. */
export function months({ from, to, x }: Scale, room = 92): { at: number; x: number }[] {
  const ticks: { at: number; x: number }[] = [];
  const start = new Date(from);
  for (let i = 1; ; i++) {
    const at = Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i, 1);
    if (at >= to) break;
    ticks.push({ at, x: x(at) });
  }
  const step = Math.ceil(room / ((ticks[1]?.x ?? room) - (ticks[0]?.x ?? 0) || room));
  return ticks.filter((_, i) => i % step === 0);
}
