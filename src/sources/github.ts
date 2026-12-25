import type { Conversation, Message } from "../engine/types";
import { SourceError, type SourceOptions } from "./types";

const KEEPER = new Set(["OWNER", "MEMBER", "COLLABORATOR"]);
/** GitHub allows 60 requests an hour without a token and 5,000 with one. */
const PAGES = { open: 8, token: 30 };
/** How long one request may take, in milliseconds. */
const PATIENCE = 20_000;

interface Item {
  id: number;
  html_url: string;
  issue_url?: string;
  number?: number;
  title?: string;
  body: string | null;
  created_at: string;
  user: { login: string; type: string } | null;
  author_association: string;
}

function explain(status: number, headers: Headers, repo: string): string {
  if (status === 404) return `GitHub has no public project called ${repo}.`;
  if (status === 401) return "GitHub did not accept that token.";
  if (status === 403 || status === 429) {
    const reset = Number(headers.get("x-ratelimit-reset"));
    const when = reset ? ` until ${new Date(reset * 1000).toTimeString().slice(0, 5)}` : "";
    return `GitHub lets one visitor ask 60 times an hour, and that is used up${when}. A token raises the limit.`;
  }
  return `GitHub answered with error ${status}. Please try again.`;
}

export async function github(
  repo: string,
  thread: number | undefined,
  { onProgress, signal, token, keepers }: SourceOptions,
): Promise<Conversation> {
  const get = async <T>(path: string): Promise<T> => {
    const headers: Record<string, string> = { accept: "application/vnd.github+json" };
    if (token) headers.authorization = `Bearer ${token}`;
    const ask = () => {
      const patience = AbortSignal.timeout(PATIENCE);
      return fetch(`https://api.github.com/repos/${repo}${path}`, {
        headers,
        signal: signal ? AbortSignal.any([signal, patience]) : patience,
      });
    };
    // One more try when the connection stalls or drops, but not when the reader pressed stop.
    const response = await ask()
      .catch((error) => {
        if (signal?.aborted) throw error;
        return ask();
      })
      .catch((error) => {
        if (signal?.aborted) throw error;
        throw new SourceError("GitHub did not answer in time. Please try again.");
      });
    if (!response.ok) throw new SourceError(explain(response.status, response.headers, repo));
    return response.json() as Promise<T>;
  };
  /** Follows pages until one is short, `enough` says so, or the limit is reached. */
  const pages = async (
    path: string,
    limit: number,
    label: string,
    enough: (page: Item[]) => boolean = () => false,
  ): Promise<Item[]> => {
    const items: Item[] = [];
    for (let page = 1; page <= limit; page++) {
      onProgress?.({ step: `Reading ${label}, page ${page}`, done: (page - 1) / limit });
      const next = await get<Item[]>(
        `${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`,
      );
      items.push(...next);
      if (next.length < 100 || enough(next)) break;
    }
    return items;
  };

  const limit = token ? PAGES.token : PAGES.open;
  let threads: Item[];
  let comments: Item[];
  if (thread) {
    threads = [await get<Item>(`/issues/${thread}`)];
    comments = await pages(`/issues/${thread}/comments`, limit, "comments");
  } else {
    comments = await pages("/issues/comments?sort=created&direction=desc", limit, "comments");
    const since = comments.length >= 100 * limit ? (comments.at(-1)?.created_at ?? "") : "";
    const before = (page: Item[]) => (page.at(-1)?.created_at ?? "") < since;
    threads = await pages(
      "/issues?state=all&sort=created&direction=desc",
      limit,
      "issues and pull requests",
      before,
    );
  }

  const titles = new Map(threads.map((item) => [String(item.number), item.title ?? ""]));
  const oldest = comments.length >= 100 * limit ? (comments.at(-1)?.created_at ?? "") : "";
  const named = new Set(keepers?.map((name) => name.trim().replace(/^@/, "").toLowerCase()));
  const message = (item: Item, opener: boolean): Message => {
    const number = opener ? String(item.number) : (item.issue_url?.split("/").at(-1) ?? "");
    const title = titles.get(number) ?? `Thread ${number}`;
    return {
      id: `${opener ? "t" : "c"}${item.id}`,
      url: item.html_url,
      at: Date.parse(item.created_at),
      author: item.user?.login ?? "ghost",
      keeper:
        KEEPER.has(item.author_association) || named.has(item.user?.login.toLowerCase() ?? ""),
      thread: number,
      title,
      body: opener ? `${title}\n\n${item.body ?? ""}` : (item.body ?? ""),
      opener,
    };
  };
  const messages = [
    ...threads
      .filter((item) => thread !== undefined || item.created_at >= oldest)
      .map((item) => message(item, true)),
    ...comments.map((item) => message(item, false)),
  ];
  const bots = new Set(
    [...threads, ...comments].filter((i) => i.user?.type === "Bot").map((i) => i.user?.login),
  );
  const kept = messages.filter((m) => !bots.has(m.author));
  if (kept.length === 0) {
    throw new SourceError(`${repo} has no public issues or comments to read.`);
  }
  return {
    name: thread ? `${repo} #${thread}` : repo,
    source: "github",
    messages: kept.sort((a, b) => a.at - b.at),
  };
}
