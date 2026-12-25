import { expect, test } from "@playwright/test";
import { about } from "../content/about";

test("reader switch rewrites the intro", async ({ page }) => {
  await page.goto("/");
  const intro = page.locator("#intro-text");
  const before = await intro.textContent();
  await page.getByRole("button", { name: "Engineer", exact: true }).click();
  await expect(intro).not.toHaveText(before!);
  await expect(page.getByRole("button", { name: "Engineer", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("contact has the two approved buttons and nothing else to click", async ({ page }) => {
  await page.goto("/");
  const links = page.locator("#contact a");
  await expect(links).toHaveCount(2);
  await expect(links.nth(0)).toHaveAttribute("href", "https://www.linkedin.com/in/ming-jie-chok/");
  await expect(links.nth(1)).toHaveAttribute("href", "https://github.com/JackyChok");
});

test("the footer shows the current year", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("footer p")).toHaveText(`© ${new Date().getFullYear()} Jacky Chok`);
});

test("every nav link lands on a section that exists", async ({ page }) => {
  await page.goto("/");
  for (const href of await page.locator("header nav a").evaluateAll((a) => a.map((x) => x.getAttribute("href")!)))
    await expect(page.locator(href)).toHaveCount(1);
});

test("no sideways scroll", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#journey")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("about me sits before the journey, and its photo shows only once there is one", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#about p")).toHaveCount(about.text.length);
  await expect(page.locator("#about + #journey")).toHaveCount(1);
  await expect(page.locator("#about img")).toHaveCount(about.photo ? 1 : 0);
});
