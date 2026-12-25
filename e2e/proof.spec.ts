import crossValidation from "../model/cross-validation.json" with { type: "json" };
import heldOut from "../model/results/heldOut.json" with { type: "json" };
import publishers from "../model/results/publishers.json" with { type: "json" };
import xz from "../model/results/xz.json" with { type: "json" };
import { PRESSES } from "../src/engine/types";
import { PROOF, PUBLISHERS } from "../src/web/content/proof";
import { STORY } from "../src/web/content/story";
import { expect, test } from "./fixtures";

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;

test("the page states what the measurements say", () => {
  for (const method of ["model", "keywords"] as const) {
    const said = PROOF[method];
    const rows = heldOut[method];
    const alarms = (level: "watch" | "slow") => ({
      times: sum(rows.map((row) => row[level].length)),
      projects: rows.filter((row) => row[level].length > 0).length,
    });
    expect(said.slow).toEqual(alarms("slow"));
    expect(said.any).toEqual(alarms("watch"));
    expect([said.xz.watch]).toEqual(xz[method][0]?.watch);
    expect(said.xz.slow ? [said.xz.slow] : []).toEqual(xz[method][0]?.slow);
    for (const press of PRESSES) {
      const { precision, recall } = crossValidation.labels[press][method];
      expect(said.labels[press].precision).toBeCloseTo(precision, 2);
      expect(said.labels[press].recall).toBeCloseTo(recall, 2);
    }
  }
  expect(PROOF.ordinary.projects).toBe(heldOut.model.length);
  expect(PROOF.ordinary.messages).toBe(sum(heldOut.model.map((row) => row.messages)));
  expect(PROOF.ordinary.months).toBe(Math.round(sum(heldOut.model.map((row) => row.months))));
  expect(PROOF.labelled.messages).toBe(crossValidation.messages);
  expect(PROOF.labelled.repositories).toBe(crossValidation.repositories);
  expect(PROOF.xz.daysBeforeKeys).toBe(days(PROOF.model.xz.watch, STORY.keys));
  expect(PROOF.xz.daysBeforeDisclosure).toBe(days(PROOF.model.xz.watch, STORY.disclosure));
  expect(publishers).toMatchObject(PUBLISHERS);
});

test("no page promises more than watch on XZ", async ({ page }) => {
  await page.goto("/proof");
  await expect(page.getByText("It never reached slow down.")).toBeVisible();
  await expect(page.getByText("No person labelled anything.")).toBeVisible();
  await page.goto("/replay");
  await expect(page.getByRole("heading", { name: "It said watch" })).toBeVisible();
  await page.getByRole("slider", { name: "Place in the story" }).press("End");
  await expect(page.getByText("The backdoor is found")).toBeVisible();
  await expect(page.locator(".stage.slow")).toHaveCount(0);
});
