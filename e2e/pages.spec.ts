import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, openExample, serveNpm, test } from "./fixtures";

const open = (path: string) => (page: Page) => page.goto(path);
const PAGES: Record<string, (page: Page) => Promise<unknown>> = {
  landing: open("/"),
  check: open("/check"),
  report: openExample,
  keys: async (page) => {
    await serveNpm(page);
    await page.goto("/keys?package=event-stream");
    await expect(page.getByRole("heading", { name: "What happened here" })).toBeVisible();
  },
  replay: open("/replay"),
  plan: open("/plan"),
  proof: open("/proof"),
  missing: open("/no-such-page"),
};

/** Fonts are in and the opening movement is over. */
async function settle(page: Page) {
  await expect(page.locator("main h1")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(4500);
}

/** The policy that the deployed site sends. The preview server does not send it. */
const POLICY =
  readFileSync("public/_headers", "utf8").match(/Content-Security-Policy: (.+)/)?.[1] ?? "";
expect(POLICY).toContain("script-src 'self'");

for (const [name, visit] of Object.entries(PAGES)) {
  test(`${name}: no serious accessibility problem, no sideways scroll, no errors`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      // The preview server has no Worker, so its 503 answers are expected.
      if (message.type() === "error" && !message.text().includes("503"))
        errors.push(message.text());
    });
    await page.route(
      (url) => url.hostname === "localhost",
      async (route) => {
        if (route.request().resourceType() !== "document") return route.fallback();
        const response = await route.fetch();
        return route.fulfill({
          response,
          headers: { ...response.headers(), "content-security-policy": POLICY },
        });
      },
    );
    await visit(page);
    await settle(page);

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const serious = violations
      .filter(({ impact }) => impact === "serious" || impact === "critical")
      .map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(" ")).join(", ")}`);
    expect(serious).toEqual([]);

    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForTimeout(400);
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scroll, `at ${width} px`).toBeLessThanOrEqual(width);
    }
    expect(errors).toEqual([]);
  });
}

test("an unknown address gets a real page", async ({ page }) => {
  await page.goto("/no-such-page");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This key opens nothing");
  await page.locator("main").getByRole("link").first().click();
  await expect(page).not.toHaveURL(/no-such-page/);
});

test("with reduced motion everything is in place at once", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.locator(".presses.sideways")).toHaveCount(0);
  await expect(page.locator("html.lenis")).toHaveCount(0);
  await expect(page.locator(".statement-text")).toHaveCSS("color", "rgb(0, 0, 0)");
  const strip = page.locator(".strip");
  expect(await strip.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await expect(strip).toHaveCSS("overflow-x", "auto");
  await context.close();
});

test("the menu opens on a small screen and closes with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  const link = page.getByRole("navigation", { name: "Main" }).getByRole("link", {
    name: "Handover plan",
  });
  await expect(link).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(link).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).click();
  await link.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Hand over\s*slowly/);
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});
