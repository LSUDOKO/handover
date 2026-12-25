import { test as base, expect, type Page } from "@playwright/test";
import example from "../data/example.json" with { type: "json" };

/** Every test runs without a network: a request that leaves this machine fails the test. */
export const test = base.extend<{ escaped: string[] }>({
  escaped: [
    async ({ context }, use) => {
      const urls: string[] = [];
      await context.route(
        (url) => url.hostname !== "localhost",
        (route) => {
          urls.push(route.request().url());
          return route.abort();
        },
      );
      // The preview server has no Worker behind it.
      await context.route("**/api/**", (route) => route.fulfill({ status: 503, json: {} }));
      await use(urls);
      expect(urls).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

const keepers = new Set(example.messages.filter((m) => m.keeper).map((m) => m.author));

/** The invented example, served in the shape of the GitHub API. */
export async function serveGitHub(page: Page) {
  const threads = [...Map.groupBy(example.messages, (m) => m.thread)];
  const number = new Map(threads.map(([thread], i) => [thread, i + 1]));
  const item = (m: (typeof example.messages)[number], id: number) => ({
    id,
    html_url: `https://github.com/owner/repo/issues/${number.get(m.thread)}#${m.id}`,
    issue_url: `https://api.github.com/repos/owner/repo/issues/${number.get(m.thread)}`,
    number: number.get(m.thread),
    title: m.title,
    body: m.body,
    created_at: new Date(m.at).toISOString(),
    user: { login: m.author.replaceAll(" ", "-"), type: "User" },
    author_association: keepers.has(m.author) ? "OWNER" : "NONE",
  });
  const items = example.messages.map(item);
  const openers = new Set(threads.map(([, list]) => example.messages.indexOf(list[0] as never)));
  await page.route("https://api.github.com/repos/owner/repo/**", (route) => {
    const comments = route.request().url().includes("/comments");
    return route.fulfill({
      json: items.filter((_, i) => openers.has(i) !== comments).toReversed(),
      headers: { "access-control-allow-origin": "*" },
    });
  });
}

const release = (at: string, name: string, dependencies = {}) => ({
  at,
  manifest: { _npmUser: { name }, dependencies },
});

const PACKAGES: Record<string, Record<string, ReturnType<typeof release>>> = {
  "event-stream": {
    "3.3.3": release("2016-06-18T00:00:00Z", "first-owner"),
    "3.3.4": release("2016-07-17T00:00:00Z", "first-owner"),
    "3.3.5": release("2018-09-05T00:00:00Z", "new-account"),
    "4.0.0": release("2018-09-16T00:00:00Z", "new-account", { "some-helper": "1" }),
  },
  "one-owner": {
    "1.0.0": release("2020-01-01T00:00:00Z", "first-owner"),
    "1.0.1": release("2021-01-01T00:00:00Z", "first-owner"),
  },
};

export async function serveNpm(page: Page) {
  await page.route("https://registry.npmjs.org/**", (route) => {
    const name = decodeURIComponent(new URL(route.request().url()).pathname.slice(1));
    const releases = PACKAGES[name];
    const headers = { "access-control-allow-origin": "*" };
    if (!releases) return route.fulfill({ status: 404, json: {}, headers });
    const entries = Object.entries(releases);
    return route.fulfill({
      headers,
      json: {
        name,
        time: Object.fromEntries([
          ...entries.map(([version, { at }]) => [version, at]),
          ...(name === "event-stream" ? [["3.3.6", "2018-09-09T00:00:00Z"]] : []),
        ]),
        versions: Object.fromEntries(entries.map(([version, { manifest }]) => [version, manifest])),
      },
    });
  });
}

export async function openExample(page: Page) {
  await page.goto("/check");
  await page.getByRole("button", { name: "Try the invented example" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Slow down and check");
}
