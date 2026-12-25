import { model } from "../../engine/model";
import { read } from "../../engine/read";
import { type Help, summary, templates } from "../../engine/replies";
import { checkedReport, shareable } from "../../engine/report";
import { ownWords } from "../../engine/text";
import type { Reading } from "../../engine/types";
import { parse, SourceError, scan } from "../../sources";
import { npm } from "../../sources/npm";
import type { Backend } from "./contract";

async function answer(response: Response): Promise<unknown> {
  if (response.ok) return response.json();
  const body = (await response.json().catch(() => undefined)) as { error?: string } | undefined;
  throw new SourceError(body?.error ?? "Something went wrong. Please try again.");
}

const post = (path: string, body: unknown) =>
  fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

/** Names stay in the browser: the model sees "Account A", "Account B" and "Maintainer". */
export function withoutNames(reading: Reading) {
  const used = new Set(reading.peak.signals.flatMap((s) => s.evidence));
  const messages = reading.messages.filter((m) => used.has(m.id)).slice(-12);
  const alias = new Map<string, string>();
  const names = [
    ...messages.map((m) => m.author),
    ...reading.beneficiaries.map((b) => b.name),
    ...reading.messages.filter((m) => m.keeper).map((m) => m.author),
  ];
  const keepers = new Set(reading.messages.filter((m) => m.keeper).map((m) => m.author));
  for (const name of names) {
    if (!alias.has(name)) {
      const letter = String.fromCharCode(65 + (alias.size % 26));
      alias.set(name, keepers.has(name) ? "Maintainer" : `Account ${letter}`);
    }
  }
  const byLength = [...alias].sort((a, b) => b[0].length - a[0].length);
  const hide = (text: string) =>
    byLength.reduce((t, [name, as]) => (name.length < 3 ? t : t.replaceAll(name, as)), text);
  return messages.map((m) => ({
    from: alias.get(m.author) as string,
    date: new Date(m.at).toISOString().slice(0, 10),
    text: hide(ownWords(m.body)).slice(0, 700) || "(no text)",
  }));
}

/** Keeps messages written for the reader and explains the rest as a failed connection. */
async function readable<T>(work: Promise<T>): Promise<T> {
  try {
    return await work;
  } catch (error) {
    if (error instanceof SourceError || (error as Error)?.name === "AbortError") throw error;
    throw new SourceError("The connection failed. Please check it and try again.");
  }
}

export const backend: Backend = {
  scan: (source, options) =>
    readable(
      scan(source, {
        ...options,
        archive: (url, signal) =>
          fetch(`/api/archive?url=${encodeURIComponent(url)}`, { signal: signal ?? null }),
      }),
    ),
  keys: (name, signal) => readable(npm(name, signal)),
  parse: (text, options) => parse(text, options?.keepers),
  read: (conversation) => read(conversation, model),
  async help(reading) {
    const fallback = templates(reading);
    if (reading.peak.level === "quiet") return fallback;
    try {
      const response = await post("/api/help", {
        project: reading.name.slice(0, 200),
        level: reading.peak.level,
        facts: summary(reading),
        messages: withoutNames(reading),
      });
      return response.status === 200 ? ((await response.json()) as Help) : fallback;
    } catch {
      return fallback;
    }
  },
  async share(reading) {
    const stored = await readable(post("/api/reports", shareable(reading)).then(answer));
    return (stored as { id: string }).id;
  },
  async open(id) {
    if (!/^[0-9a-f]{32}$/.test(id)) throw new SourceError("This is not the address of a report.");
    const report = checkedReport(await readable(fetch(`/api/reports/${id}`).then(answer)));
    if (!report) throw new SourceError("This report could not be read.");
    return report;
  },
};
