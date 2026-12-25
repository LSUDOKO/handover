import { expect, test } from "bun:test";
import { keyHistory } from "../src/engine/keys";
import { packageName } from "../src/sources/npm";

const by = (name: string, ...dependencies: string[]) => ({
  _npmUser: { name },
  dependencies: Object.fromEntries(dependencies.map((d) => [d, "1"])),
});

/** The public history of event-stream, shortened. Version 3.3.6 was taken down by npm. */
const eventStream = {
  name: "event-stream",
  time: {
    created: "2011-09-01T00:00:00Z",
    modified: "2022-01-01T00:00:00Z",
    "3.3.3": "2016-07-14T00:00:00Z",
    "3.3.4": "2016-07-17T00:00:00Z",
    "3.3.5": "2018-09-05T00:00:00Z",
    "3.3.6": "2018-09-09T00:00:00Z",
    "4.0.1": "2018-09-29T00:00:00Z",
  },
  versions: {
    "3.3.3": by("dominictarr", "split"),
    "3.3.4": by("dominictarr", "split"),
    "3.3.5": by("right9ctrl", "split"),
    "4.0.1": by("right9ctrl", "split", "other"),
  },
};

test("shows the day a new account first published, before the bad release", () => {
  expect(keyHistory(eventStream).changes).toEqual([
    {
      publisher: "right9ctrl",
      at: Date.UTC(2018, 8, 5),
      version: "3.3.5",
      silence: 780,
      added: ["other"],
      removed: ["3.3.6"],
      look: true,
    },
  ]);
});

test("a new publisher in an active project is listed but not marked", () => {
  const history = keyHistory({
    time: { "1.0.0": "2024-01-01", "1.0.1": "2024-02-01", "1.0.2": "2024-03-01" },
    versions: { "1.0.0": by("ann"), "1.0.1": by("GitHub Actions"), "1.0.2": by("bob") },
  });
  expect(history.changes.map((c) => [c.publisher, c.look])).toEqual([["bob", false]]);
});

test("one publisher, or an empty answer, gives no changes", () => {
  expect(
    keyHistory({ time: { "1.0.0": "2024-01-01" }, versions: { "1.0.0": by("ann") } }).changes,
  ).toEqual([]);
  expect(keyHistory({}).changes).toEqual([]);
});

test("package names", () => {
  expect(packageName(" https://www.npmjs.com/package/@scope/name/v/1.2.3 ")).toBe("@scope/name");
  expect(packageName("event-stream")).toBe("event-stream");
  for (const bad of ["", "../secret", "a b", "@scope", "a/b/c", "x?y=1&z"]) {
    if (bad === "x?y=1&z") expect(packageName(bad)).toBe("x");
    else expect(packageName(bad)).toBeUndefined();
  }
});
