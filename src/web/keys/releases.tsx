import { useState } from "react";
import type { KeyHistory, Release } from "../../engine/keys";
import { count, longDate, number } from "../content/format";
import { PressMark } from "../ui/marks";

const FIRST = 10;
const UNKNOWN = "Not stated by npm";

/** One band for each publisher on one time axis, so that a hand-over shows as a step. */
export function Releases({ history: { releases, changes } }: { history: KeyHistory }) {
  const [all, setAll] = useState(false);
  const from = releases[0]?.at ?? 0;
  const to = releases.at(-1)?.at ?? 0;
  const place = (at: number) => (to === from ? 50 : ((at - from) / (to - from)) * 100);

  const bands = [...Map.groupBy(releases, (release) => release.publisher ?? UNKNOWN)];
  const moved = new Map(changes.map((change) => [change.publisher, change]));
  // Whoever is worth a look stays in sight when the list is long.
  const ranked = bands.toSorted(
    ([a], [b]) => Number(moved.get(b)?.look ?? false) - Number(moved.get(a)?.look ?? false),
  );
  const kept = new Set((all ? bands : ranked.slice(0, FIRST)).map(([name]) => name));
  const quiet = changes.filter((change) => change.look);

  return (
    <div className="releases">
      <Years from={from} to={to} place={place} />
      <ul>
        {bands
          .filter(([name]) => kept.has(name))
          .map(([name, list]) => {
            const start = place(list[0]?.at ?? from);
            const end = place(list.at(-1)?.at ?? to);
            const change = moved.get(name);
            return (
              <li key={name} className="band-row">
                <p>
                  <strong>{name}</strong>
                  <span>{summary(list)}</span>
                </p>
                <div className="band-track">
                  {quiet.map((silent) => {
                    const before = place(silent.at - silent.silence * 86_400_000);
                    return (
                      <span
                        key={silent.publisher}
                        className="band-silence"
                        style={{ left: `${before}%`, width: `${place(silent.at) - before}%` }}
                      />
                    );
                  })}
                  <span
                    className={name === UNKNOWN ? "band-line unknown" : "band-line"}
                    style={{ left: `${start}%`, width: `${end - start}%` }}
                  />
                  <svg viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true">
                    <path
                      d={list.map((r) => `M${place(r.at).toFixed(3)} 0.2V0.8`).join("")}
                      className={name === UNKNOWN ? "unknown" : undefined}
                    />
                  </svg>
                  {change && (
                    <span className="band-key" style={{ left: `${place(change.at)}%` }}>
                      <PressMark press="control" />
                    </span>
                  )}
                </div>
              </li>
            );
          })}
      </ul>
      <p className="hint releases-legend">
        Each line is a release.
        {changes.length > 0 && (
          <>
            {" "}
            <span className="legend-key">
              <PressMark press="control" />
            </span>{" "}
            marks the first release by a new account.
          </>
        )}
        {quiet.length > 0 && " A striped stretch is a year or more without any release."}
        {bands.some(([name]) => name === UNKNOWN) &&
          " npm keeps only the date of a release that was taken down."}
      </p>
      {bands.length > FIRST && (
        <button type="button" className="button plain" onClick={() => setAll(!all)}>
          {all ? "Show fewer accounts" : `Show all ${number(bands.length)} accounts`}
        </button>
      )}
    </div>
  );
}

function summary(list: Release[]): string {
  const [first, last] = [list[0], list.at(-1)];
  if (!first || !last) return "";
  return list.length === 1
    ? `1 release, ${longDate(first.at)}`
    : `${count(list.length, "release")}, ${longDate(first.at)} to ${longDate(last.at)}`;
}

function Years({ from, to, place }: { from: number; to: number; place: (at: number) => number }) {
  const start = new Date(from).getUTCFullYear() + 1;
  const end = new Date(to).getUTCFullYear();
  const step = Math.ceil((end - start + 1) / 6);
  const years = Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i);
  return (
    <div className="release-years" aria-hidden="true">
      <div>
        {years
          .filter((_, i) => i % step === 0)
          .map((year) => (
            <span key={year} style={{ left: `${place(Date.UTC(year, 0, 1))}%` }}>
              {year}
            </span>
          ))}
      </div>
    </div>
  );
}
