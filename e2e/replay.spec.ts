import { expect, test } from "./fixtures";

const DAY = 86_400_000;
const start = Date.UTC(2022, 3, 1);
const message = (day: number, author: string, body: string, keeper = false) => ({
  id: `${author}-${day}`,
  at: start + day * DAY,
  author,
  keeper,
  thread: "1",
  title: "A patch",
  body,
  opener: false,
});
const STORY = {
  name: "Test story",
  source: "replay",
  messages: [
    message(0, "Ann", "Here is a patch."),
    message(100, "Bob", "You lost interest. This project needs a new maintainer."),
    message(103, "Cat", "Please add another maintainer. How much longer?"),
    message(110, "Keeper", "I have not lost interest.", true),
  ],
};

test("the replay says when the messages do not arrive", async ({ page }) => {
  await page.route("**/replay/xz.json", (route) => route.fulfill({ status: 404, body: "" }));
  await page.goto("/replay");
  await expect(page.getByText("The messages did not arrive.")).toBeVisible();
});

test("the replay plays, pauses, steps and scrubs", async ({ page }) => {
  await page.route("**/replay/xz.json", (route) => route.fulfill({ json: STORY }));
  await page.goto("/replay");
  const place = page.getByRole("slider", { name: "Place in the story" });
  const stage = page.getByRole("group", { name: /^Replay/ });

  await page.getByRole("button", { name: "Next" }).click();
  await expect(place).toHaveValue("1");
  await page.getByRole("button", { name: "Back" }).click();
  await expect(place).toHaveValue("0");

  await stage.focus();
  await page.keyboard.press("ArrowRight");
  await expect(place).toHaveValue("1");
  await page.keyboard.press("End");
  await expect(stage.getByText("The backdoor is found")).toBeVisible();
  await page.keyboard.press("Home");
  await expect(place).toHaveValue("0");

  await page.getByRole("radio", { name: "4x" }).check();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(place).not.toHaveValue("0");
  await page.getByRole("button", { name: "Pause" }).click();
  const stopped = await place.inputValue();
  await page.waitForTimeout(1500);
  await expect(place).toHaveValue(stopped);
});

test("the month gets narrow under pressure", async ({ page }) => {
  await page.route("**/replay/xz.json", (route) => route.fulfill({ json: STORY }));
  await page.goto("/replay");
  const month = page.locator(".stage-month .display");
  const width = () => month.evaluate((el) => Number.parseFloat(getComputedStyle(el).fontStretch));
  const place = page.getByRole("slider", { name: "Place in the story" });
  await expect.poll(width).toBeGreaterThan(140);
  await place.fill("6");
  await expect.poll(width).toBeLessThan(140);
});

test("the controls stay on the screen after pressing Play", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 810 });
  await page.goto("/replay");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.waitForTimeout(1800);
  await expect(page.getByRole("button", { name: "Pause", exact: true })).toBeInViewport({
    ratio: 1,
  });
});
