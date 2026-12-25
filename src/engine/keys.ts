/** Who has published a package over the years, and when somebody new began to. */

const DAY = 86_400_000;
/** A new publisher is most worth a look when the project had been silent before. */
export const SILENCE = 365 * DAY;

export interface Release {
  version: string;
  at: number;
  /** Nothing when the registry does not say. */
  publisher?: string;
  dependencies: string[];
  /** Taken down later. The registry then keeps the date only. */
  removed: boolean;
}

export interface KeyChange {
  publisher: string;
  at: number;
  version: string;
  /** Days without any release before this one. */
  silence: number;
  /** Dependencies that first appeared in this account's releases within 90 days. */
  added: string[];
  /** Releases within 90 days that were later taken down. */
  removed: string[];
  /** The package had been silent for a year or more. */
  look: boolean;
}

export interface KeyHistory {
  name: string;
  releases: Release[];
  changes: KeyChange[];
}

interface Packument {
  name?: string;
  time?: Record<string, string>;
  versions?: Record<
    string,
    { _npmUser?: { name?: string }; dependencies?: Record<string, string> }
  >;
}

export function releases(packument: Packument): Release[] {
  const { time = {}, versions = {} } = packument;
  return Object.entries(time)
    .filter(([version]) => /^\d/.test(version))
    .map(([version, date]) => {
      const kept = versions[version];
      const publisher = kept?._npmUser?.name;
      return {
        version,
        at: Date.parse(date),
        ...(publisher ? { publisher } : {}),
        dependencies: Object.keys(kept?.dependencies ?? {}),
        removed: !kept,
      };
    })
    .filter((release) => Number.isFinite(release.at))
    .sort((a, b) => a.at - b.at);
}

/**
 * Lists every account that published for the first time after someone else had. Each entry uses
 * what was known on that day, apart from `added` and `removed`, which describe the 90 days after.
 */
export function keyHistory(packument: Packument): KeyHistory {
  const all = releases(packument);
  const known = new Set<string>();
  const changes: KeyChange[] = [];
  for (const [i, release] of all.entries()) {
    const { publisher, at } = release;
    if (!publisher || known.has(publisher)) continue;
    const first = known.size === 0;
    known.add(publisher);
    // Releases by a build service show that a robot was set up, not that a person got the keys.
    if (first || publisher === "GitHub Actions") continue;
    const before = all.slice(0, i);
    const silence = Math.floor((at - (before.at(-1)?.at ?? at)) / DAY);
    const old = new Set(before.flatMap((r) => r.dependencies));
    const after = all.slice(i).filter((r) => r.at <= at + 90 * DAY);
    changes.push({
      publisher,
      at,
      version: release.version,
      silence,
      added: [
        ...new Set(
          after
            .filter((r) => r.publisher === publisher)
            .flatMap((r) => r.dependencies)
            .filter((name) => !old.has(name)),
        ),
      ],
      removed: after.filter((r) => r.removed).map((r) => r.version),
      look: silence * DAY >= SILENCE,
    });
  }
  return { name: packument.name ?? "", releases: all, changes };
}
