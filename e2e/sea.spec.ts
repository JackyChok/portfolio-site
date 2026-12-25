import { expect, test, type Page } from "@playwright/test";

const pageErrors = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
};

test("the sea canvas is drawn behind the page", async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });
  await page.goto("/");
  await expect(page.locator("canvas#sea")).toHaveAttribute("aria-hidden", "true");
  // an unsized canvas is 300 wide, so only the sea's own sizing gives this; polled because it happens after mount
  await expect
    .poll(() =>
      page
        .locator("canvas#sea")
        .evaluate((c: HTMLCanvasElement) => c.width - Math.floor(c.clientWidth * Math.min(devicePixelRatio || 1, 1.75))),
    )
    .toBe(0);
  await expect(page.locator("html")).not.toHaveClass(/(^| )no-gl( |$)/);
  expect(consoleErrors).toEqual([]);
});

test("no WebGL: the hero still reads and nothing throws", async ({ page }) => {
  const errors = pageErrors(page);
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Jacky Chok" })).toBeVisible();
  await expect(page.locator("html")).toHaveClass(/(^| )no-gl( |$)/);
  await expect(page.locator(".hint")).toBeHidden();
  expect(errors).toEqual([]);
});

test("a lost WebGL context shows the dotted fallback", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/no-gl/);
  await page.locator("canvas#sea").evaluate((c: HTMLCanvasElement) => c.getContext("webgl")!.getExtension("WEBGL_lose_context")!.loseContext());
  await expect(page.locator("html")).toHaveClass(/no-gl/);
  await expect(page.locator(".hint")).toBeHidden();
});

test("switching the theme with the sea running does not throw", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  const errors = pageErrors(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  expect(errors).toEqual([]);
});

test("reduced motion: a still sea and nothing throws", async ({ page }) => {
  const errors = pageErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".sky")).toHaveCSS("animation-name", "none");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  expect(errors).toEqual([]);
});
