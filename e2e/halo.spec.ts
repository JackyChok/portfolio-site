import { expect, test, type Page } from "@playwright/test";
import { ask } from "../content/ask";

// Halo bobs forever, so Playwright never finds it "stable" enough to click. Reduced motion stops the bob.
async function openStill(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
}

test("press Halo for a hint with a link", async ({ page }) => {
  await openStill(page);
  await page.getByRole("button", { name: /Halo/ }).click();
  await expect(page.locator("#toast")).toContainText("Try this:");
  await expect(page.locator("#toast a")).toHaveText("Take me there");
});

test("four quick presses make it giggle", async ({ page }) => {
  await openStill(page);
  const halo = page.getByRole("button", { name: /Halo/ });
  for (let i = 0; i < 4; i++) await halo.click();
  await expect(page.locator("#toast")).toHaveText("Hey, that tickles.");
});

// How many things there are to find depends on the content: the list on the page says.
const total = (page: Page) => page.locator("#quest li").count();

test("the counter shows the real total", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#quest-btn")).toHaveText(`0 of ${await total(page)} found`);
});

test("garbage in storage does not break the counter", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("found", '["retired","nope"]'));
  await page.goto("/");
  await expect(page.locator("#quest-btn")).toHaveText(`0 of ${await total(page)} found`);
});

test("moving across the water is found; on a phone a tap on it is", async ({ page }, info) => {
  await page.goto("/");
  // y 100 is below the fixed top bar, which would otherwise take the tap
  if (info.project.name === "phone") await page.locator(".hero").tap({ position: { x: 300, y: 100 } });
  else for (let x = 100; x <= 1300; x += 40) await page.mouse.move(x, 300 + (x % 80));
  const n = await total(page);
  await expect(page.locator("#quest-btn")).toHaveText(`1 of ${n} found`);
  await expect(page.locator("#toast")).toHaveText(`Found: Made a wave. 1 of ${n}.`);
  await page.reload();
  await expect(page.locator("#quest-btn")).toHaveText(`1 of ${n} found`);
});

test("two tabs keep each other's finds", async ({ page, context }) => {
  const other = await context.newPage();
  await other.goto("/");
  await page.goto("/");
  await expect(other.locator("#clock")).toHaveText(/^\d\d:\d\d$/); // both have read the empty storage
  await expect(page.locator("#clock")).toHaveText(/^\d\d:\d\d$/);
  await other.getByRole("button", { name: ask[0].q }).click();
  await expect(other.locator("#quest-btn")).toContainText("1 of");
  await page.getByRole("button", { name: "Take Payments down" }).click();
  await page.getByRole("button", { name: "Bring Payments back" }).click();
  await expect(page.locator("#quest-btn")).toContainText("2 of");
  expect(await page.evaluate(() => JSON.parse(localStorage.found).sort())).toEqual(["ask", "outage"]);
});

// A phone with its browser toolbars, and a common laptop.
for (const [width, height] of [
  [390, 664],
  [1366, 650],
])
  test(`Halo greets without covering the top bar at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openStill(page);
    await expect(page.locator("#toast")).toContainText("Hi, I'm Halo");
    for (const control of ["#quest-btn", ".theme-btn"])
      expect(
        await page.locator(control).evaluate((el) => {
          const r = el.getBoundingClientRect();
          // the middle, and near the edges: a bubble that only clips the control counts too
          return [0.3, 0.5, 0.7].every((x) => [0.1, 0.5, 0.9].every((y) => el.contains(document.elementFromPoint(r.left + r.width * x, r.top + r.height * y))));
        }),
        control,
      ).toBe(true);
  });

test("a find still counts with storage blocked", async ({ page }, info) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("blocked");
      },
    });
  });
  await page.goto("/");
  if (info.project.name === "phone") await page.locator(".hero").tap({ position: { x: 300, y: 100 } });
  else for (let x = 100; x <= 1300; x += 40) await page.mouse.move(x, 300 + (x % 80));
  await page.locator("#quest-btn").click();
  await expect(page.locator("#quest li.got")).toContainText("Made a wave");
});

test("phone: Halo tucks away while scrolling and the bubble is short", async ({ page }, info) => {
  test.skip(info.project.name !== "phone");
  await openStill(page);
  await page.getByRole("button", { name: /Halo/ }).click(); // asks for 7s, a phone gives 3s
  await expect(page.locator("#toast")).toBeHidden({ timeout: 4500 });
  await page.mouse.wheel(0, 600);
  await expect(page.locator("#buddy")).toHaveClass(/tucked/);
  await expect(page.locator("#buddy")).not.toHaveClass(/tucked/, { timeout: 2000 });
});

test("phone: with nothing to hover, Halo looks around by itself", async ({ page }, info) => {
  test.skip(info.project.name !== "phone");
  await page.goto("/");
  expect(await page.evaluate(() => matchMedia("(hover: none)").matches)).toBe(true);
  await expect(page.locator(".bhead")).toHaveCSS("animation-name", "look");
});
