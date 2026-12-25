import { expect, openExample, serveGitHub, test } from "./fixtures";

test("the field on the landing page leads to a report", async ({ page }) => {
  await serveGitHub(page);
  await page.goto("/");
  await page.getByLabel("GitHub repository or mailing-list link").fill("owner/repo");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page).toHaveURL(/\/check\?source=owner%2Frepo$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Worth a second look");
  await expect(page.getByText("owner/repo", { exact: true })).toBeVisible();
  const original = page.getByRole("link", { name: "Open the original" }).first();
  await expect(original).toHaveAttribute("href", /^https:\/\/github\.com\/owner\/repo\//);
});

test("an empty field says what to type", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("owner/repo");
});

test("the example shows evidence and drafts", async ({ page }) => {
  await openExample(page);
  await expect(page.getByText("We invented this project")).toBeVisible();
  await expect(page.getByText("Hand it over to someone who cares.").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Who would gain access?" })).toBeVisible();

  const draft = page.getByRole("textbox", { name: "Take time" });
  await draft.fill("Thank you. I will answer in two weeks.");
  await page.getByRole("button", { name: "Copy this reply" }).first().click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "Thank you. I will answer in two weeks.",
  );
  await expect(page.getByText("No language model was used.")).toBeVisible();
});

test("the arrow keys walk through the timeline", async ({ page }) => {
  await openExample(page);
  const marks = page.locator(".lane-mark");
  await page.locator(".lane-mark[tabindex='0']").focus();
  await page.keyboard.press("Home");
  await expect(page.getByText(/^Message 1 of/)).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText(/^Message 2 of/)).toBeVisible();
  await expect(page.locator(".lane-mark:focus")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("End");
  await expect(page.getByText(`Message ${await marks.count()} of`)).toBeVisible();
});

test("sharing explains what is stored before it stores anything", async ({ page }) => {
  const id = "0123456789abcdef0123456789abcdef";
  let stored: unknown;
  await page.route("**/api/reports**", (route) => {
    if (route.request().method() !== "POST") return route.fulfill({ json: stored });
    stored = route.request().postDataJSON();
    return route.fulfill({ json: { id } });
  });
  await openExample(page);
  await page.getByRole("button", { name: "Share this report" }).click();
  await expect(page.getByText("It is deleted after 30 days.")).toBeVisible();
  await expect(page.getByText("the 4 messages behind the alerts, out of 10 we read")).toBeVisible();
  expect(stored).toBeUndefined();
  await page.getByRole("button", { name: "Store it and get a link" }).click();
  await expect(page.getByLabel("Link to this report")).toHaveValue(new RegExp(`/r/${id}$`));
  expect(stored).toHaveProperty("messages.length", 4);

  await page.goto(`/r/${id}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Slow down and check");
  await expect(page.getByText("Somebody shared this report")).toBeVisible();
  await expect(page.getByRole("button", { name: "Share this report" })).toHaveCount(0);
});

test("a report that is gone says so", async ({ page }) => {
  await page.goto("/r/nothing");
  await expect(page.getByRole("heading", { name: "This report is not here" })).toBeVisible();
});

test("a failed reading explains itself and keeps the field", async ({ page }) => {
  await page.route("https://api.github.com/**", (route) =>
    route.fulfill({ status: 404, json: {}, headers: { "access-control-allow-origin": "*" } }),
  );
  await page.goto("/check?source=owner/missing");
  await expect(page.getByRole("alert")).toContainText("no public project called owner/missing");
  await expect(page.getByLabel("GitHub repository or mailing-list link")).toHaveValue(
    "owner/missing",
  );
});

test("a reading can be stopped", async ({ page }) => {
  await page.route("https://api.github.com/**", () => new Promise(() => {}));
  await page.goto("/check?source=owner/repo");
  await page.getByRole("button", { name: "Stop reading" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Which project?");
});

const THREAD = [
  "Dan (2024-04-01): Version 1.2 is out.",
  "Dan (2024-04-02): Thank you for the reports.",
  "Ann (2024-05-01): You clearly lost interest. This project needs a new maintainer.",
  "Bob (2024-05-02): Agreed. Please add another maintainer now, how much longer?",
  "Cat (2024-05-03): You ignore everybody. Hand over the project to someone with time.",
].join("\n");

test("pasted text stays in the tab until drafts are asked for", async ({ page }) => {
  const sent: string[] = [];
  await page.route("**/api/**", (route) => {
    sent.push(route.request().url());
    return route.fulfill({ status: 503, json: {} });
  });
  await page.goto("/check");
  await page.getByLabel(/paste a thread/).fill(THREAD);
  await page.getByRole("button", { name: "Read this text" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Slow down and check");
  await expect(page.getByText("We took Dan as the person who holds the keys")).toBeVisible();
  expect(sent).toEqual([]);
  await page.getByRole("button", { name: "Draft replies" }).click();
  await expect(page.getByRole("textbox", { name: "Take time" })).toBeVisible();
  expect(sent).toHaveLength(1);
});

test("a quiet conversation gets a good answer", async ({ page }) => {
  await page.goto("/check");
  await page
    .getByLabel(/paste a thread/)
    .fill("Ann (2024-05-01): Thank you for the release.\nBob (2024-05-02): It works well here.");
  await page.getByRole("button", { name: "Read this text" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("All quiet");
  await expect(page.getByRole("link", { name: "Make a handover plan" })).toBeVisible();
  // The tortoise may not walk over the dates.
  const box = async (name: string) => (await page.locator(name).last().boundingBox())!;
  const [date, tortoise] = [await box(".report-facts div"), await box(".report-tortoise")];
  expect(date.x + date.width).toBeLessThanOrEqual(tortoise.x);
});
