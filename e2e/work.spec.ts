import { expect, test } from "@playwright/test";

test("asking LILO and surviving an outage are both found", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Send a question through" }).click();
  await expect(page.locator("#quest-btn")).toContainText("1 of", { timeout: 15000 }); // found when the answer arrives
  await page.getByRole("button", { name: "Take Payments down" }).click();
  await page.getByRole("button", { name: "Bring Payments back" }).click();
  await expect(page.locator("#quest-btn")).toContainText("2 of");
});

test("the outage note is only rewritten when it changes", async ({ page }) => {
  await page.goto("/");
  await page.locator("#s-note").evaluate((el) => {
    new MutationObserver(() => el.setAttribute("data-rewritten", "")).observe(el, { childList: true, characterData: true, subtree: true });
  });
  await page.locator("#sim-svg").scrollIntoViewIfNeeded();
  await expect(page.locator("#s-done")).toHaveText("2"); // two jobs went through and the sentence stayed the same
  await expect(page.locator("#s-note")).not.toHaveAttribute("data-rewritten");
  await page.getByRole("button", { name: "Take Payments down" }).click();
  await expect(page.locator("#s-note")).toHaveAttribute("data-rewritten", "");
});

test("phone: diagrams stack and nothing runs off the side", async ({ page }, info) => {
  test.skip(info.project.name !== "phone");
  await page.goto("/");
  await expect(page.locator("#lilo-svg")).toHaveAttribute("viewBox", "0 0 340 360");
  await expect(page.locator("#sim-svg")).toHaveAttribute("viewBox", "0 0 340 468");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});
