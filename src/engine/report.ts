import { PRESSES, type Press, type Reading, type ReadMessage, type Signal } from "./types";

const LEVELS = ["quiet", "watch", "slow"];
const SIGNALS = ["control", "several", "repeated", "arrivals", "favoured"];
const SOURCES = 200;

/** The part of a reading worth sharing: the messages that press, cut to a readable length. */
export function shareable(reading: Reading): Reading {
  const used = new Set([
    ...reading.moments.flatMap((m) => m.signals.flatMap((s) => s.evidence)),
    ...reading.beneficiaries.flatMap((b) => b.evidence),
  ]);
  const kept = reading.messages.filter((m) => used.has(m.id)).slice(-SOURCES);
  const ids = new Set(kept.map((m) => m.id));
  const only = (list: string[]) => list.filter((id) => ids.has(id));
  const moment = (m: Reading["now"]) => ({
    ...m,
    signals: m.signals.map((s) => ({ ...s, evidence: only(s.evidence) })),
  });
  return {
    ...reading,
    messages: kept.map((m) => ({ ...m, body: m.body.slice(0, 1500) })),
    moments: reading.moments.slice(-SOURCES).map(moment),
    peak: moment(reading.peak),
    now: moment(reading.now),
    beneficiaries: reading.beneficiaries
      .slice(0, 10)
      .map((b) => ({ ...b, evidence: only(b.evidence) })),
  };
}

type Loose = Record<string, unknown>;

const string = (value: unknown, limit: number): string => {
  if (typeof value !== "string" || value.length > limit) throw new TypeError("bad text");
  return value;
};
const number = (value: unknown): number => {
  if (typeof value !== "number" || !Number.isFinite(value)) throw new TypeError("bad number");
  return value;
};
const list = <T>(value: unknown, limit: number, each: (item: Loose) => T): T[] => {
  if (!Array.isArray(value) || value.length > limit) throw new TypeError("bad list");
  return value.map(each);
};
const one = <T extends string>(value: unknown, of: readonly string[]): T => {
  if (!of.includes(value as string)) throw new TypeError("bad choice");
  return value as T;
};
const link = (value: unknown): string | undefined =>
  value === undefined || !/^https:\/\//.test(string(value, 500)) ? undefined : (value as string);

/**
 * Rebuilds a report that came from outside, field by field. Unknown fields are dropped and
 * anything malformed is refused. Works the same in the Worker and in the page that opens it.
 */
export function checkedReport(value: unknown): Reading | undefined {
  try {
    const r = value as Loose;
    const evidence = (v: unknown) =>
      list(v, 2000, (id) => string(id as unknown, 80)) as unknown as string[];
    const moment = (m: Loose) => ({
      at: number(m.at),
      level: one<Reading["now"]["level"]>(m.level, LEVELS),
      signals: list(m.signals, 40, (s) => ({
        name: one<Signal["name"]>(s.name, SIGNALS),
        evidence: evidence(s.evidence),
      })),
    });
    const messages: ReadMessage[] = list(r.messages, SOURCES, (m) => {
      const url = link(m.url);
      return {
        id: string(m.id, 80),
        ...(url ? { url } : {}),
        at: number(m.at),
        author: string(m.author, 120),
        keeper: m.keeper === true,
        thread: string(m.thread, 400),
        title: string(m.title, 500),
        body: string(m.body, 1500),
        opener: m.opener === true,
        scores: Object.fromEntries(
          PRESSES.map((p) => [p, number((m.scores as Loose)[p])]),
        ) as ReadMessage["scores"],
        presses: list(m.presses, 4, (p) => one<Press>(p as unknown, PRESSES)),
      };
    });
    return {
      name: string(r.name, 200),
      from: number(r.from),
      to: number(r.to),
      messageCount: number(r.messageCount),
      accountCount: number(r.accountCount),
      unread: number(r.unread),
      messages,
      moments: list(r.moments, SOURCES, moment),
      peak: moment(r.peak as Loose),
      now: moment(r.now as Loose),
      beneficiaries: list(r.beneficiaries, 10, (b) => ({
        name: string(b.name, 120),
        evidence: evidence(b.evidence),
      })),
    };
  } catch {
    return undefined;
  }
}
