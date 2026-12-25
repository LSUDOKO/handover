import type { Conversation, Message } from "../engine/types";
import { parseMbox, subject, withKeepers, withOpeners, withoutAddresses } from "./mbox";
import { type Source, SourceError, type SourceOptions } from "./types";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const DAY = 86_400_000;
const NEWEST = 100;
const REFUSED =
  "This archive does not allow programs to read it. If it offers its messages as an mbox or text file, download that and drop it here.";
const MONTHS_BACK = 12;

async function text(response: Response): Promise<string> {
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return new TextDecoder().decode(bytes);
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).text();
}

const entities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};
const strip = (html: string) =>
  html
    .replace(/<a[^>]*__cf_email__[^>]*>.*?<\/a>/gs, "[address]")
    .replace(/<br\s*\/?>|<\/(p|div|pre|blockquote)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(x?)([0-9a-f]+);/gi, (_, hex, code) => {
      const point = Number.parseInt(code, hex ? 16 : 10);
      return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : " ";
    })
    .replace(/&(\w+);/g, (whole, name) => entities[name.toLowerCase()] ?? whole);

/** Reads one message page of mail-archive.com. */
export function mailArchivePage(html: string, id: string, url: string): Message | undefined {
  const one = (pattern: RegExp) => strip(html.match(pattern)?.[1] ?? "").trim();
  const at = Date.parse(one(/<span class="date"><a[^>]*>(.*?)<\/a>/s));
  const author = one(/itemprop="author".*?<span itemprop="name">(.*?)<\/span>/s);
  if (!author || Number.isNaN(at)) return undefined;
  const tree = html.match(/<div class="tSliceList[^>]*>(.*?)<\/div>/s)?.[1] ?? "";
  const root = tree.match(/<li class="icons-email( tSliceCur)?">(.*?)<\/li>/s);
  const thread = root && !root[1] ? (root[2]?.match(/msg\d+/)?.[0] ?? id) : id;
  let body =
    html.match(
      /<!--X-Body-of-Message-->(.*?)(<!--X-Body-of-Message-End-->|<div class="msgButtons)/s,
    )?.[1] ?? "";
  for (let before = ""; before !== body; ) {
    before = body;
    body = body.replace(/<blockquote[^>]*>(?:(?!<blockquote).)*?<\/blockquote>/gis, "\n");
  }
  return {
    id,
    url,
    at,
    author: withoutAddresses(author),
    keeper: false,
    thread,
    title: subject(one(/<span itemprop="name">(.*?)<\/span>/s)),
    body: withoutAddresses(strip(body)).trim(),
    opener: false,
  };
}

/** Runs `work` on every item, a few at a time, in order. */
async function several<T, R>(items: T[], at: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const run = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await work(items[i] as T);
    }
  };
  await Promise.all(Array.from({ length: at }, run));
  return results;
}

export async function archive(
  source: Exclude<Source, { kind: "github" }>,
  options: SourceOptions,
): Promise<Conversation> {
  const { onProgress, signal, keepers } = options;
  const open = options.archive ?? ((url: string) => fetch(url, { signal: signal ?? null }));
  const get = async (url: string): Promise<string | undefined> => {
    let response = await open(url, signal);
    if (response.status >= 500) response = await open(url, signal);
    if (response.status === 404) return undefined;
    if (response.status === 403) {
      throw new SourceError(REFUSED);
    }
    if (response.status === 429) {
      throw new SourceError("Too many pages were asked for in a short time. Please wait a minute.");
    }
    if (!response.ok)
      throw new SourceError("The mailing-list archive did not answer. Try again later.");
    return text(response);
  };
  const none = new SourceError(`There are no messages to read in the archive of ${source.list}.`);

  if (source.kind === "mail-archive") {
    const base = `https://www.mail-archive.com/${source.list}/`;
    onProgress?.({ step: "Opening the archive" });
    const front = await get(`${base}maillist.html`);
    const newest = Math.max(
      -1,
      ...[...(front ?? "").matchAll(/msg(\d{5,6})\.html/g)].map((m) => Number(m[1])),
    );
    if (newest < 0) throw none;
    const ids = Array.from(
      { length: Math.min(NEWEST, newest + 1) },
      (_, i) => `msg${String(newest - i).padStart(5, "0")}`,
    );
    let done = 0;
    const failed: unknown[] = [];
    const pages = await several(ids, 3, async (id) => {
      const url = `${base}${id}.html`;
      // One page that does not load should not lose the rest.
      const html = await get(url).catch((error) => {
        if (signal?.aborted) throw error;
        failed.push(error);
        return undefined;
      });
      done += 1;
      onProgress?.({ step: `Reading message ${done} of ${ids.length}`, done: done / ids.length });
      return html ? mailArchivePage(html, id, url) : undefined;
    });
    if (failed.length > ids.length / 4) throw failed[0];
    const messages = pages.filter((message) => message !== undefined);
    if (messages.length === 0) throw none;
    return {
      name: source.list,
      source: "list",
      messages: withOpeners(withKeepers(messages, keepers)),
    };
  }

  let files: string[];
  if (source.kind === "pipermail") {
    onProgress?.({ step: "Opening the archive" });
    const index = (await get(source.base)) ?? "";
    files = [
      ...new Set(
        [...index.matchAll(/href="(\d{4}(?:-\w+|q[1-4])\.txt(?:\.gz)?)"/gi)].map(
          (m) => m[1] as string,
        ),
      ),
    ]
      .filter((file) => order(file) > 0)
      .sort((a, b) => order(b) - order(a))
      .slice(0, MONTHS_BACK)
      .map((file) => source.base + file);
  } else {
    const day = (time: number) => new Date(time).toISOString().slice(0, 10);
    const now = Date.now();
    files = Array.from({ length: 4 }, (_, i) => {
      const [start, end] = [day(now - (i + 1) * 91 * DAY), day(now - i * 91 * DAY + DAY)];
      return `${source.base}export/${source.list}.mbox.gz?start=${start}&end=${end}`;
    });
  }
  let done = 0;
  const texts = await several(files, 2, async (url) => {
    const mbox = await get(url);
    // Some archives answer programs with a page that asks whether they are a robot.
    if (/^\s*<(!doctype|html)/i.test(mbox ?? "")) throw new SourceError(REFUSED);
    done += 1;
    onProgress?.({ step: `Reading part ${done} of ${files.length}`, done: done / files.length });
    return mbox ?? "";
  });
  const mbox = texts.reverse().join("\n");
  if (!mbox.trim()) throw none;
  return { ...parseMbox(mbox, source.list, keepers), source: "list" };
}

/** Sorts "2024-May.txt.gz" and "2024q2.txt.gz" by time. Zero for anything else. */
function order(file: string): number {
  const [, year, quarter, month] = file.match(/^(\d{4})(?:q([1-4])|-(\w+))\./) ?? [];
  const at = quarter ? Number(quarter) * 3 : MONTHS.indexOf(month ?? "") + 1;
  return at > 0 ? Number(year) * 12 + at : 0;
}
