import { expect, test } from "bun:test";
import type { Classifier } from "../src/engine/classify";
import { read, WINDOW } from "../src/engine/read";
import type { Conversation, Message, Press } from "../src/engine/types";

/** Reads the presses from the text itself, so these tests are about the patterns only. */
const marked: Classifier = {
  score: (body) => ({
    hurry: Number(body.includes("[hurry]")),
    blame: Number(body.includes("[blame]")),
    control: Number(body.includes("[control]")),
    vouch: Number(body.includes("[vouch]")),
  }),
  presses: (scores) => (Object.keys(scores) as Press[]).filter((p) => scores[p] === 1),
  reasons: () => [],
};

const DAY = 86_400_000;
const START = Date.UTC(2020, 0, 1);

function talk(...rows: [day: number, author: string, body: string, more?: Partial<Message>][]) {
  const messages = rows.map(([day, author, body, more], i) => ({
    id: String(i),
    at: START + day * DAY,
    author,
    keeper: author === "keeper",
    thread: "1",
    title: "A thread",
    body,
    opener: false,
    ...more,
  }));
  return read({ name: "test", source: "mbox", messages } satisfies Conversation, marked);
}

test("ordinary talk stays quiet", () => {
  const reading = talk([0, "ann", "It crashes."], [1, "keeper", "Fixed."], [2, "bob", "[hurry]"]);
  expect(reading.peak.level).toBe("quiet");
  expect(reading.moments).toEqual([]);
});

test("one account asking for control, alone, is not a pattern", () => {
  const rows = [0, 5, 10, 15].map((day) => [day, "ann", "[control]"] as [number, string, string]);
  expect(talk(...rows).peak.level).toBe("quiet");
});

test("two accounts that only press, one of them for control, raise a watch", () => {
  const reading = talk([0, "ann", "[hurry]"], [5, "bob", "[control]"]);
  expect(reading.peak.level).toBe("watch");
  expect(reading.peak.at).toBe(START + 5 * DAY);
});

test("two accounts asking for control raise the highest level, with the messages as evidence", () => {
  const reading = talk([0, "ann", "[control]"], [5, "bob", "[control]"]);
  expect(reading.peak.level).toBe("slow");
  expect(reading.peak.signals.find((s) => s.name === "control")?.evidence).toEqual(["0", "1"]);
});

test("a regular who loses patience does not count as a pusher", () => {
  const chat = [0, 1, 2, 3].flatMap(
    (day) =>
      [
        [day, "ann", "A patch."],
        [day, "bob", "A review."],
      ] as [number, string, string][],
  );
  expect(talk(...chat, [5, "ann", "[control]"], [6, "bob", "[control]"]).peak.level).toBe("quiet");
});

test("what keepers write is never pressure", () => {
  expect(talk([0, "keeper", "[control]"], [1, "ann", "[control]"]).peak.level).toBe("quiet");
});

test("pressure fades after the window", () => {
  const reading = talk([0, "ann", "[control]"], [5, "bob", "[control]"], [200, "keeper", "Hi."]);
  expect(reading.now.level).toBe("quiet");
  expect(reading.moments.at(-1)?.level).toBe("quiet");
  expect(reading.moments.at(-1)?.at).toBeLessThanOrEqual(START + 5 * DAY + WINDOW);
});

test("a moment never depends on later messages", () => {
  const rows: [number, string, string][] = [
    [0, "ann", "[hurry]"],
    [5, "bob", "[control]"],
    [9, "cat", "[control]"],
    [20, "bob", "Thanks, all good."],
    [21, "bob", "Another patch."],
  ];
  const whole = talk(...rows);
  for (let n = 1; n <= rows.length; n++) {
    const part = talk(...rows.slice(0, n));
    expect(whole.moments.slice(0, part.moments.length)).toEqual(part.moments);
  }
});

test("accounts that press for the same person's work point at that person, not at a keeper", () => {
  const patch = { opener: true, thread: "7" };
  const reading = talk(
    [0, "Jo Doe", "A patch.", patch],
    [1, "ann", "[hurry]", { thread: "7" }],
    [2, "bob", "[vouch] let Jo Doe do it", { thread: "8" }],
    [3, "bob", "[hurry]", { thread: "9" }],
  );
  expect(reading.beneficiaries).toEqual([{ name: "Jo Doe", evidence: ["1", "2"] }]);
  expect(reading.peak.level).toBe("watch");
});

test("accounts are called new only when there is history to compare with", () => {
  const early = talk([0, "ann", "[control]"], [1, "bob", "[control]"]);
  expect(early.peak.signals.map((s) => s.name)).not.toContain("arrivals");
  const late = talk([0, "keeper", "Hi."], [100, "ann", "[control]"], [101, "bob", "[control]"]);
  expect(late.peak.signals.map((s) => s.name)).toContain("arrivals");
});

test("messages in another language are counted as unread", () => {
  const body =
    "Bonjour, cette bibliothèque ne fonctionne plus depuis la dernière mise à jour hier soir";
  expect(talk([0, "ann", body]).unread).toBe(1);
  expect(
    talk([0, "ann", "This library does not work since the last update of it yesterday"]).unread,
  ).toBe(0);
});
