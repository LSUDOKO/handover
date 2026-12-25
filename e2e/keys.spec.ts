import { expect, serveNpm, test } from "./fixtures";

test("a package that changed hands", async ({ page }) => {
  await serveNpm(page);
  await page.goto("/keys");
  await page.getByRole("button", { name: "Show event-stream" }).click();
  await expect(page).toHaveURL(/package=event-stream$/);
  const change = page.getByRole("listitem").filter({ hasText: "First published version 3.3.5" });
  await expect(change.getByRole("heading", { name: "new-account" })).toBeVisible();
  await expect(change).toContainText("Worth a look.");
  await expect(change).toContainText("some-helper");
  await expect(change).toContainText("3.3.6");
  await expect(page.getByRole("heading", { name: "What happened here" })).toBeVisible();
  await expect(page.getByText("A new publisher is not a warning.")).toBeVisible();
});

test("a package with one publisher", async ({ page }) => {
  await serveNpm(page);
  await page.goto("/keys?package=one-owner");
  await expect(page.getByRole("heading", { name: "The keys have not moved" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What happened here" })).toHaveCount(0);
});

test("a package that does not exist", async ({ page }) => {
  await serveNpm(page);
  await page.goto("/keys");
  await page.getByLabel("npm package").fill("not-a-package");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByText("npm has no package called not-a-package.")).toBeVisible();
});
