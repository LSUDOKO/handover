import { expect, test } from "bun:test";
import { features, ownWords, words } from "../src/engine/text";

test("quoted lines, code and signatures are not the writer's own words", () => {
  const body = [
    "On Tue, Jun 7, 2022, Someone wrote:",
    "> Hand it over already.",
    "I agree with `rm -rf`.",
    "```",
    "why is this so slow",
    "```",
    "Thanks",
    "-- ",
    "Sent from my phone",
  ].join("\n");
  const own = ownWords(body);
  expect(own).toContain("I agree with");
  expect(own).toContain("Thanks");
  for (const other of ["Hand it over", "rm -rf", "slow", "phone", "wrote"]) {
    expect(own).not.toContain(other);
  }
});

test("numbers and repeated marks are folded together", () => {
  expect(words("It’s been 14 months!!! Why??")).toEqual([
    "it's",
    "been",
    "#",
    "months",
    "!",
    "why",
    "?",
  ]);
});

test("features are runs of one to three words", () => {
  expect([...features("any new maintainer")]).toEqual([
    "any",
    "any new",
    "any new maintainer",
    "new",
    "new maintainer",
    "maintainer",
  ]);
});
