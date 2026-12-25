import { expect, test } from "@playwright/test";
import { now } from "../content/now";

test("right now shows the clock and no cut tiles", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#clock")).toHaveText(/^\d\d:\d\d$/);
  await expect(page.locator("#now")).not.toContainText(/Listening to|written by AI|Sample/);
});

// The server under test has no GitHub token (see playwright.config.ts).
test("with no token there is no GitHub tile and the lede does not mention it", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#now .lede")).toHaveText(now.ledeNoGithub);
  await expect(page.locator("#now .bento .tile")).toHaveCount(3);
  await expect(page.locator("#now")).not.toContainText("GitHub");
});

for (const motion of ["no-preference", "reduce"] as const) {
  test(`numbers end at the written values, motion: ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto("/");
    await expect(page.locator("#clock")).toHaveText(/^\d\d:\d\d$/); // the page is hydrated
    const nums = page.locator("#nums");
    await nums.evaluate((el) => {
      new MutationObserver(() => el.setAttribute("data-moved", "")).observe(el, { subtree: true, childList: true, characterData: true });
    });
    await nums.scrollIntoViewIfNeeded();
    if (motion === "reduce") {
      await page.waitForTimeout(300);
      await expect(nums).not.toHaveAttribute("data-moved");
    } else {
      await expect(nums).toHaveAttribute("data-moved", "");
      await page.waitForTimeout(1300); // the count-up takes 1100ms
    }
    await expect(nums.locator("dd")).toHaveText(now.numbers.map((n) => n.value));
  });
}
