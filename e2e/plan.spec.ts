import { expect, test } from "./fixtures";

test("the plan is dated, saved and copied", async ({ page }) => {
  await page.goto("/plan");
  await page.getByLabel("Project").fill("paper-kite");
  await page.getByLabel("The plan starts on").fill("2027-01-04");
  await expect(page.getByText("18 January 2027")).toBeVisible();
  await page.getByRole("checkbox", { name: "Say it in public" }).check();
  await page.getByLabel("Your note for: Meet the person").fill("Call on Friday");

  await page.reload();
  await expect(page.getByLabel("Project")).toHaveValue("paper-kite");
  await expect(page.getByRole("checkbox", { name: "Say it in public" })).toBeChecked();
  await expect(page.getByText("1 of 11 steps done.")).toBeVisible();

  await page.getByRole("button", { name: "Copy as Markdown" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("# Handover plan for paper-kite");
  expect(copied).toContain("- [x] **Say it in public** (from 4 January 2027)");
  expect(copied).toContain("Note: Call on Friday");

  await page.getByRole("button", { name: "Start again" }).click();
  await expect(page.getByLabel("Project")).toHaveValue("paper-kite");
  await page.getByRole("button", { name: "Yes, clear everything" }).click();
  await expect(page.getByLabel("Project")).toHaveValue("");
});
