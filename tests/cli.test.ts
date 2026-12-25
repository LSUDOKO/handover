import { expect, test } from "bun:test";
import { markdown } from "../cli/handover";
import example from "../data/example.json";
import { keywords } from "../src/engine/keywords";
import { read } from "../src/engine/read";
import type { Conversation } from "../src/engine/types";

const run = (...args: string[]) => {
  const { exitCode, stdout, stderr } = Bun.spawnSync(["bun", "cli/handover.ts", ...args]);
  return { exitCode, out: stdout.toString(), err: stderr.toString() };
};

test("the report quotes its evidence and accuses nobody", () => {
  const text = markdown(read(example as Conversation, keywords));
  expect(text).toContain("Slow down and check");
  expect(text).toContain("This needs a new maintainer");
  expect(text).not.toMatch(/attacker|malicious|suspicious/i);
});

test("a stranger's message cannot add headings, links or mentions to the report", () => {
  const nasty = "@everyone needs a new maintainer\n# Heading\n[x](https://evil.example)";
  const messages = example.messages.map((m) => (m.id === "7" ? { ...m, body: nasty } : m));
  const text = markdown(read({ ...example, messages } as Conversation, keywords));
  const lines = text.split("\n").filter((line) => line.includes("@everyone"));
  expect(lines.length).toBeGreaterThan(0);
  for (const line of lines) expect(line).toStartWith("      ");
  expect(text).not.toContain("evil.example");
  expect(text).not.toMatch(/^# Heading/m);
});

test("a quiet mailbox ends with 0 and unusable input with 1", () => {
  const quiet = run("--file", "tests/quiet.txt");
  expect(quiet.exitCode).toBe(0);
  expect(quiet.out).toContain("Quiet.");
  const none = run("not-a-source");
  expect(none.exitCode).toBe(1);
  expect(none.err).toContain("Handover reads GitHub projects");
});
