import type { Conversation, Message } from "../engine/types";
import { SourceError } from "./types";

const ADDRESS = /[\w.+%-]+(@|\s+at\s+)[\w-]+(\.[\w-]+)+/gi;

function decodeBytes(bytes: Uint8Array, charset: string): string {
  try {
    return new TextDecoder(charset || "utf-8").decode(bytes);
  } catch {
    return new TextDecoder().decode(bytes);
  }
}

const base64 = (text: string) => {
  try {
    return Uint8Array.from(atob(text.replace(/[^a-z0-9+/=]/gi, "")), (c) => c.charCodeAt(0));
  } catch {
    return new Uint8Array();
  }
};

const quoted = (text: string) => {
  const plain = text.replace(/=\r?\n/g, "");
  const out: number[] = [];
  const encoder = new TextEncoder();
  for (let i = 0; i < plain.length; i++) {
    const code = plain[i] === "=" ? plain.slice(i + 1, i + 3) : "";
    if (/^[0-9a-f]{2}$/i.test(code)) {
      out.push(Number.parseInt(code, 16));
      i += 2;
    } else out.push(...encoder.encode(plain[i]));
  }
  return new Uint8Array(out);
};

/** Reads names such as =?utf-8?q?Jos=C3=A9?= */
const decodeWords = (text: string) =>
  text
    .replace(/\?=\s+=\?/g, "?==?")
    .replace(/=\?([\w-]+)(?:\*\w+)?\?([bq])\?([^?]*)\?=/gi, (_, charset, kind, data) =>
      decodeBytes(
        kind.toLowerCase() === "b" ? base64(data) : quoted(data.replace(/_/g, " ")),
        charset,
      ),
    );

function split(raw: string): { headers: Map<string, string>; body: string } {
  const end = raw.search(/\n\n/);
  const head = (end < 0 ? raw : raw.slice(0, end)).replace(/\n[ \t]+/g, " ");
  const headers = new Map<string, string>();
  for (const line of head.split("\n")) {
    const at = line.indexOf(":");
    if (at > 0) headers.set(line.slice(0, at).toLowerCase(), line.slice(at + 1).trim());
  }
  return { headers, body: end < 0 ? "" : raw.slice(end + 2) };
}

/** The plain text of a message, looking inside its parts. */
function plainText(headers: Map<string, string>, body: string, depth = 0): string {
  const type = headers.get("content-type") ?? "text/plain";
  const boundary = type.match(/boundary="?([^";]+)"?/i)?.[1];
  if (boundary && depth < 4) {
    const parts = body
      .split(`--${boundary}`)
      .slice(1)
      .map((part) => split(part.replace(/^\n/, "")));
    const plain = parts.find((p) =>
      /^(text\/plain|multipart\/)/i.test(p.headers.get("content-type") ?? "text/plain"),
    );
    return plain ? plainText(plain.headers, plain.body, depth + 1) : "";
  }
  if (!/^text\/plain/i.test(type) && !type.includes("text/plain")) return "";
  const charset = type.match(/charset="?([\w-]+)"?/i)?.[1] ?? "utf-8";
  const encoding = (headers.get("content-transfer-encoding") ?? "").toLowerCase();
  if (encoding === "base64") return decodeBytes(base64(body), charset);
  if (encoding === "quoted-printable") return decodeBytes(quoted(body), charset);
  return body;
}

/** The sender's name. Falls back to the part of the address before the @. */
export function sender(from: string): string {
  const text = decodeWords(from).trim();
  const bracket = text.match(/\(([^()]+)\)\s*$/)?.[1];
  const name = (bracket ?? text.replace(/<[^>]*>/g, "")).trim().replace(/^"|"$/g, "").trim();
  if (name && !/@|\sat\s/.test(name)) return name.replace(/\s+via\s.+$/, "");
  return (text.match(/<?([\w.+-]+)(@|\sat\s)/)?.[1] ?? "unknown").slice(0, 60);
}

export const subject = (text: string) =>
  decodeWords(text)
    .replace(/^((re|fwd?|aw|sv)(\[\d+\])?:\s*|\[[^\]]{1,40}\]\s*)+/i, "")
    .replace(/\s+/g, " ")
    .trim() || "(no subject)";

/** Hides addresses, which nobody needs to see to judge a message. */
export const withoutAddresses = (text: string) => text.replace(ADDRESS, "[address]");

/**
 * Marks who holds the keys. Mailing lists do not say, so without names the most frequent writer
 * is taken for the maintainer. When several people wrote the most, nobody is: a wrong guess would
 * leave that person's messages out of the reading.
 */
export function withKeepers(messages: Message[], keepers: string[] = []): Message[] {
  const names = new Set(keepers.map((name) => name.trim().toLowerCase()).filter(Boolean));
  if (names.size === 0) {
    const count = new Map<string, number>();
    for (const m of messages) count.set(m.author, (count.get(m.author) ?? 0) + 1);
    const [top, second] = [...count].sort((a, b) => b[1] - a[1]);
    if (top && top[1] !== second?.[1]) names.add(top[0].toLowerCase());
  }
  return messages.map((m) => ({ ...m, keeper: names.has(m.author.toLowerCase()) }));
}

/** Marks the first message of each thread. */
export function withOpeners(messages: Message[]): Message[] {
  const started = new Set<string>();
  return [...messages]
    .sort((a, b) => a.at - b.at)
    .map((m) => {
      const opener = !started.has(m.thread);
      started.add(m.thread);
      return { ...m, opener };
    });
}

export function parseMbox(text: string, name: string, keepers?: string[]): Conversation {
  const raws = `\n${text.replace(/\r\n?/g, "\n")}`
    .split(/\n(?=From .*\d{4}\s*\n[\w-]+:)/)
    .map((raw) => raw.replace(/^\n?From .*\n/, ""));
  const messages: Message[] = [];
  const thread = new Map<string, string>();
  for (const [i, raw] of raws.entries()) {
    const { headers, body } = split(raw.trimStart());
    const at = Date.parse((headers.get("date") ?? "").replace(/\s*\([^)]*\)\s*$/, ""));
    if (!headers.get("from") || Number.isNaN(at)) continue;
    const id = headers.get("message-id") ?? `message-${i}`;
    const title = subject(headers.get("subject") ?? "");
    const parents = `${headers.get("references") ?? ""} ${headers.get("in-reply-to") ?? ""}`;
    const known = parents
      .match(/<[^>]+>/g)
      ?.map((p) => thread.get(p))
      .find(Boolean);
    const root = known ?? title.toLowerCase();
    thread.set(id, root);
    messages.push({
      id: String(messages.length + 1),
      at,
      author: sender(headers.get("from") as string),
      keeper: false,
      thread: root,
      title,
      body: withoutAddresses(plainText(headers, body).replace(/^>From /gm, "From ")).trim(),
      opener: false,
    });
  }
  if (messages.length === 0) {
    throw new SourceError("There are no messages with a sender and a date in this file.");
  }
  return { name, source: "mbox", messages: withOpeners(withKeepers(messages, keepers)) };
}
