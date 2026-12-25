import type { Conversation, Message } from "../engine/types";
import { parseMbox, withKeepers, withOpeners, withoutAddresses } from "./mbox";
import { SourceError } from "./types";

/** "Name (2024-05-01): text", with the date also allowed after a comma. */
const LINE =
  /^\s*([^\s:][^:\n]{0,59}?)\s*(?:\(|,\s*)(\d{4}-\d\d-\d\d(?:[T ]\d\d:\d\d(?::\d\d)?Z?)?)\)?\s*:\s*(.*)$/;

function parseLines(text: string, keepers?: string[]): Conversation | undefined {
  const messages: Message[] = [];
  for (const line of text.split(/\r?\n/)) {
    const [, author, date, start] = line.match(LINE) ?? [];
    const at = date
      ? Date.parse(date.length > 10 ? date.replace(" ", "T") : `${date}T12:00:00Z`)
      : Number.NaN;
    const last = messages.at(-1);
    if (author && !Number.isNaN(at)) {
      messages.push({
        id: String(messages.length + 1),
        at: at + messages.length,
        author: withoutAddresses(author),
        keeper: false,
        thread: "1",
        title: "Pasted thread",
        body: withoutAddresses(start ?? ""),
        opener: false,
      });
    } else if (last) last.body = `${last.body}\n${withoutAddresses(line)}`.trim();
  }
  if (messages.length === 0) return undefined;
  return {
    name: "Pasted thread",
    source: "mbox",
    messages: withOpeners(withKeepers(messages, keepers)),
  };
}

export function parse(text: string, keepers?: string[]): Conversation {
  if (text.length > 20_000_000) throw new SourceError("This file is larger than 20 MB.");
  if (/^From .*\d{4}\s*$/m.test(text) && /^(from|date):/im.test(text)) {
    return parseMbox(text, "Mailbox file", keepers);
  }
  const conversation = parseLines(text, keepers);
  if (conversation) return conversation;
  throw new SourceError(
    "This is not a mailbox file or a thread we can read. Start each message with a name and a date, like this: Ann (2024-05-01): text",
  );
}
