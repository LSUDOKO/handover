import type { Source } from "./types";

const REPO = /^([a-z0-9](?:[a-z0-9-]{0,38}))\/([a-z0-9._-]{1,100})$/i;
const MONTHS =
  "January|February|March|April|May|June|July|August|September|October|November|December";

/** A public host name: no addresses, ports or local names. */
function publicHost(url: URL): boolean {
  return (
    url.protocol === "https:" &&
    url.port === "" &&
    url.username === "" &&
    url.password === "" &&
    /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(url.hostname) &&
    !/\.(local|localhost|internal|lan|home|corp|test|invalid|example|onion)$/.test(url.hostname)
  );
}

/** Understands what a person types or pastes. Nothing when it is not a supported source. */
export function source(input: string): Source | undefined {
  const text = input.trim().replace(/\s+/g, "");
  if (REPO.test(text) && !text.includes("..")) {
    return { kind: "github", repo: text.replace(/\.git$/, "") };
  }
  if (/^[\w.-]+\/[\w.-]+\/(issues|pull)\/\d+$/.test(text))
    return source(`https://github.com/${text}`);
  let url: URL;
  try {
    url = new URL(
      /^[a-z]+:\/\//i.test(text) ? text.replace(/^http:/i, "https:") : `https://${text}`,
    );
  } catch {
    return undefined;
  }
  if (!publicHost(url)) return undefined;
  const host = url.hostname.replace(/^www\./, "");
  const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponentSafe);

  if (host === "github.com") {
    const repo = parts
      .slice(0, 2)
      .join("/")
      .replace(/\.git$/, "");
    if (!REPO.test(repo)) return undefined;
    const thread = /^(issues|pull)$/.test(parts[2] ?? "") ? Number(parts[3]) : Number.NaN;
    return Number.isInteger(thread) && thread > 0
      ? { kind: "github", repo, thread }
      : { kind: "github", repo };
  }
  if (host === "mail-archive.com") {
    const list = parts[0] ?? "";
    return /^[\w.+-]+@[\w.-]+$/.test(list) ? { kind: "mail-archive", list } : undefined;
  }
  const pipermail = parts.indexOf("pipermail");
  if (pipermail >= 0 && /^[\w.+-]+$/.test(parts[pipermail + 1] ?? "")) {
    const list = parts[pipermail + 1] as string;
    const path = parts.slice(0, pipermail + 2).join("/");
    return { kind: "pipermail", base: `${url.origin}/${path}/`, list };
  }
  const at = parts.findIndex(
    (part, i) => part === "list" && /^[\w.+-]+@[\w.-]+$/.test(parts[i + 1] ?? ""),
  );
  if (at >= 0) {
    const list = parts[at + 1] as string;
    return { kind: "hyperkitty", base: `${url.origin}/${parts.slice(0, at + 2).join("/")}/`, list };
  }
  return undefined;
}

function decodeURIComponentSafe(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return "";
  }
}

const ARCHIVE_PATHS = [
  // One message, and the front page of a list, on mail-archive.com.
  /^https:\/\/www\.mail-archive\.com\/[\w.+-]+@[\w.-]+\/(maillist\.html|msg\d{5,6}\.html)$/,
  // The month files and the index of a Mailman 2 archive.
  new RegExp(
    `^https://[a-z0-9.-]+/([\\w.-]+/){0,3}pipermail/[\\w.+-]+/(\\d{4}(-(${MONTHS})|q[1-4])\\.txt(\\.gz)?)?$`,
  ),
  // A Mailman 3 export of a date range.
  /^https:\/\/[a-z0-9.-]+\/([\w.-]+\/){0,3}list\/[\w.+-]+@[\w.-]+\/export\/[\w.@+-]+\.mbox\.gz\?start=\d{4}-\d\d-\d\d&end=\d{4}-\d\d-\d\d$/,
];

/** The only addresses the Worker is willing to fetch for a visitor. */
export function allowedArchive(address: string): URL | undefined {
  if (address.length > 400 || address.includes("..")) return undefined;
  if (!ARCHIVE_PATHS.some((path) => path.test(address))) return undefined;
  const url = new URL(address);
  return publicHost(url) ? url : undefined;
}
