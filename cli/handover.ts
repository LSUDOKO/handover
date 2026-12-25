#!/usr/bin/env bun
/**
 * Reads a project or a mailing list from the command line.
 *
 *   bun cli/handover.ts owner/repo [--keepers "Ann Lee,bob"] [--file mail.mbox] [--json]
 *
 * Set GITHUB_TOKEN to read more of a GitHub project. Ends with code 0 when things are quiet now,
 * 10 when there is something to watch, 11 when it is time to slow down, and 1 after an error.
 */
import { parseArgs } from "node:util";
import { model } from "../src/engine/model";
import { read } from "../src/engine/read";
import { templates } from "../src/engine/replies";
import { ownWords } from "../src/engine/text";
import type { Level, Reading, SignalName } from "../src/engine/types";
import { parse, SourceError, scan } from "../src/sources";

const EXIT: Record<Level, number> = { quiet: 0, watch: 10, slow: 11 };
const HEAD: Record<Level, string> = {
  quiet: "Quiet. Nothing here looks like several accounts pressing for control.",
  watch: "Worth watching. Some accounts are pressing the people who run this project.",
  slow: "Slow down and check before any keys change hands.",
};
const SIGNAL: Record<SignalName, string> = {
  control: "Asked for control of the project to change",
  several: "Accounts that wrote here mostly to press",
  repeated: "The same account pressed at least three times",
  arrivals: "Accounts that were new to the project and started by pressing",
  favoured: "Accounts that pressed for the same person's work",
};

const day = (at: number) => new Date(at).toISOString().slice(0, 10);

/** Written as Markdown, so it can go straight into an issue or a file. */
export function markdown(reading: Reading): string {
  const { now, peak } = reading;
  const lines = [
    `# ${reading.name}`,
    "",
    `**${HEAD[now.level]}**`,
    "",
    `Read ${reading.messageCount} messages by ${reading.accountCount} accounts, from ${day(reading.from)} to ${day(reading.to)}.` +
      (reading.unread > 0
        ? ` ${reading.unread} could not be judged: logs, code or a language other than English.`
        : ""),
  ];
  const shown = now.level === "quiet" ? peak : now;
  if (shown.level === "quiet") return `${lines.join("\n")}\n`;
  if (now.level === "quiet") {
    lines.push("", `There was pressure before, at its highest on ${day(peak.at)}. It has passed.`);
  }
  const message = new Map(reading.messages.map((m) => [m.id, m]));
  for (const signal of shown.signals) {
    lines.push("", `## ${SIGNAL[signal.name]}`, "");
    for (const id of signal.evidence.slice(-8)) {
      const m = message.get(id);
      if (!m) continue;
      // Indented as code, so nothing in a stranger's message is rendered or notifies anyone.
      const text = (ownWords(m.body) || m.body).replace(/\s+/g, " ").slice(0, 240);
      lines.push(`- ${day(m.at)}${m.url ? ` [original](${m.url})` : ""}`, "", `      ${text}`, "");
    }
  }
  lines.push("", "## A reply you can use", "", `> ${templates(reading).replies[0]?.text}`, "");
  lines.push("Each message can have an innocent reason. This is not a judgement of any person.");
  return `${lines.join("\n")}\n`;
}

if (import.meta.main) {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    options: {
      keepers: { type: "string" },
      file: { type: "string" },
      json: { type: "boolean", default: false },
    },
  });
  const keepers = values.keepers?.split(",");
  try {
    if (!values.file && !positionals[0]) {
      throw new SourceError("Name a project, such as owner/repo, or give a mailbox with --file.");
    }
    const token = process.env.GITHUB_TOKEN;
    const conversation = values.file
      ? parse(await Bun.file(values.file).text(), keepers)
      : await scan(positionals[0] as string, {
          ...(token ? { token } : {}),
          ...(keepers ? { keepers } : {}),
          onProgress: ({ step }) => process.stderr.write(`${step}\n`),
        });
    const reading = read(conversation, model);
    if (values.json) {
      const { messages: _, ...rest } = reading;
      console.log(JSON.stringify(rest, null, 2));
    } else console.log(markdown(reading));
    process.exit(EXIT[reading.now.level]);
  } catch (error) {
    console.error(error instanceof SourceError ? error.message : error);
    process.exit(1);
  }
}
