import type { Level, Moment, Reading, ReadMessage, SignalName } from "../../engine/types";
import { LEVEL, SIGNAL } from "../content/words";

export interface Change {
  at: number;
  level: Level;
  /** Why the level moved, in words. */
  why: string;
}

/** The moments at which the level itself moved. A reading also notes smaller changes. */
export function levelChanges(moments: Moment[]): Change[] {
  const changes: Change[] = [];
  let level: Level = "quiet";
  let known: SignalName[] = [];
  for (const moment of moments) {
    const names = moment.signals.map((signal) => signal.name);
    if (moment.level !== level) {
      const fresh = names.filter((name) => !known.includes(name));
      changes.push({ at: moment.at, level: moment.level, why: reason(level, moment.level, fresh) });
      level = moment.level;
    }
    known = names;
  }
  return changes;
}

const ORDER: Level[] = ["quiet", "watch", "slow"];

function reason(from: Level, to: Level, fresh: SignalName[]): string {
  if (ORDER.indexOf(to) < ORDER.indexOf(from))
    return "The earlier messages are more than 90 days old, so they no longer count.";
  if (fresh.length === 0) return "A second account asked for control.";
  return `${fresh.map((name) => SIGNAL[name].title).join(". ")}.`;
}

/** The moment at the highest level that has the most evidence to show. */
export function fullest({ moments, peak }: Reading): Moment {
  const weight = (moment: Moment) =>
    new Set(moment.signals.flatMap((signal) => signal.evidence)).size;
  return moments
    .filter((moment) => moment.level === peak.level)
    .reduce((best, moment) => (weight(moment) > weight(best) ? moment : best), peak);
}

export const pressing = (reading: Reading): ReadMessage[] =>
  reading.messages.filter((message) => message.presses.length > 0);

/** Shared reports come from strangers, so only web links are followed. */
export const webLink = (url: string | undefined): string | undefined =>
  url && /^https?:\/\//i.test(url) ? url : undefined;

export function standing({ peak, now }: Reading): string | undefined {
  if (peak.level === now.level) return undefined;
  return `At the last message we read, the level was ${LEVEL[now.level].name.toLowerCase()}.`;
}
