import { expect, test } from "bun:test";
import { model } from "../src/engine/model";

const presses = (text: string) => model.presses(model.score(text));

// Invented messages. None of them is in the training data or in the XZ archive.
test("the trained model hears a plain request for control", () => {
  expect(presses("Please add me as a maintainer so I can merge these pull requests.")).toContain(
    "control",
  );
});

test("the trained model hears impatience", () => {
  expect(
    presses("It has been months. How long do we have to wait for this to be merged?"),
  ).toContain("hurry");
});

test("ordinary messages stay unmarked", () => {
  for (const text of [
    "Thanks, that fixed it for me.",
    "The parser crashes on an empty file. Here is the stack trace.",
    "I opened a pull request that adds a test for this case.",
  ])
    expect(presses(text)).toEqual([]);
});

test("the model says which words decided", () => {
  const reasons = model.reasons("Please add me as a maintainer of this repository.", "control");
  expect(reasons.length).toBeGreaterThan(0);
  expect(reasons.every((r) => !r.run.startsWith("<"))).toBe(true);
});
