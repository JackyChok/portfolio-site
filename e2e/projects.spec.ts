import { expect, test } from "@playwright/test";
import { projects } from "../content/projects";

test("rolling a six is found", async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.999;
  });
  await page.goto("/");
  await page.locator("#dice").click();
  await expect(page.locator("#quest-btn")).toContainText("1 of"); // awarded 900ms after the roll lands
});

test("the chart has five detectors and 65 dots", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#strips .strip:not(.axis)")).toHaveCount(5);
  await expect(page.locator("#strips .track i")).toHaveCount(65);
});

test("phone: the matcher picture is readable and opens full size", async ({ page }, info) => {
  test.skip(info.project.name !== "phone");
  await page.goto("/");
  const shot = page.locator('img[src*="matcher"]').first();
  await shot.scrollIntoViewIfNeeded();
  expect(await shot.evaluate((i: HTMLImageElement) => i.getBoundingClientRect().width)).toBeGreaterThan(700);
  await shot.click();
  const dlg = page.locator("dialog[open]");
  await expect(dlg).toBeVisible();
  expect(await dlg.evaluate((d) => d.scrollWidth > d.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test("the full picture opens by keyboard and closes with Escape or its button", async ({ page }) => {
  await page.goto("/");
  const open = page.getByRole("button", { name: projects.matcher.shot.alt });
  const dlg = page.locator("dialog[open]");
  await open.focus();
  await page.keyboard.press("Enter");
  await expect(dlg).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dlg).toHaveCount(0);
  await open.click();
  await dlg.getByRole("button", { name: projects.matcher.shot.closeLabel! }).click();
  await expect(dlg).toHaveCount(0);
});

test("the page stays put behind the open picture, and a press outside closes it", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: projects.matcher.shot.alt }).click();
  const dlg = page.locator("dialog[open]");
  await expect(dlg).toBeVisible();
  const scrolled = () => page.evaluate(() => scrollY);
  const before = await scrolled();
  await page.mouse.move(5, 5); // on the backdrop
  const settled = page.evaluate(() => new Promise<void>((done) => addEventListener("wheel", () => requestAnimationFrame(() => requestAnimationFrame(() => done())), { once: true, passive: true })));
  await page.mouse.wheel(0, 600);
  await settled;
  expect(await scrolled()).toBe(before);
  await page.mouse.click(5, 5);
  await expect(dlg).toHaveCount(0);
  await page.mouse.wheel(0, 600); // and it scrolls again
  await expect.poll(scrolled).toBeGreaterThan(before);
});

test("desktop: a card leans toward the mouse and settles back", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  await page.goto("/");
  const card = page.locator("#projects .feat");
  const lean = () => card.evaluate((el) => [el.style.getPropertyValue("--tx"), el.style.getPropertyValue("--ty")]);
  await expect(card).toHaveClass(/tilt/);
  await card.hover({ position: { x: 40, y: 30 } }); // near the top left corner
  await expect.poll(async () => (await lean()).every((v) => parseFloat(v) !== 0 && v !== "")).toBe(true);
  await page.mouse.move(2, 2);
  await expect.poll(lean).toEqual(["0deg", "0deg"]);
});
