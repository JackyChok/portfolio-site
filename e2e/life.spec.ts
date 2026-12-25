import { expect, test } from "@playwright/test";
import { ask } from "../content/ask";
import { life } from "../content/life";

test("asking a question is found and the answer is the written one", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "What was your research about?" }).click();
  await expect(page.locator("#thread")).toContainText("ICSE SEET 2024");
  await expect(page.locator("#thread .msg.a")).toHaveText(ask[2].a, { timeout: 15000 }); // the answer is typed out, and the longest one takes about 5 s
  await expect(page.locator("#quest-btn")).toContainText("1 of");
});

test("a screen reader gets the question and the whole answer, not the typing", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: ask[0].q }).click();
  await expect(page.locator("#thread .msg.a")).toHaveAttribute("aria-hidden", "true");
  expect(await page.locator('#thread > :not([aria-hidden="true"])').allTextContents()).toEqual([ask[0].q, ask[0].a]);
});

test("reduced motion: the answer appears at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: ask[0].q }).click();
  expect(await page.locator("#thread .msg.a").textContent()).toBe(ask[0].a);
});

test("nothing empty is shown", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#life");
  await expect(section.getByRole("heading", { name: life.training.heading })).toBeVisible();
  await expect(section.getByRole("heading", { name: life.learning.heading })).toBeVisible();
  await expect(section).not.toContainText(/No books|Your photo|logged yet/);
  await expect(page.getByText("Your photo goes here")).toHaveCount(0);
  // a part that is on the page has something in it
  if (await page.locator("#rings").count()) await expect(page.locator("#rings button")).not.toHaveCount(0);
  if (await page.locator("#photos").count()) await expect(page.locator("#photos img")).not.toHaveCount(0);
  else await expect(page.locator("#tidy")).toHaveCount(0);
  if (await section.getByRole("heading", { name: life.reading.heading }).count()) await expect(section.locator(`div:has(> h3:text-is("${life.reading.heading}")) li`)).not.toHaveCount(0);
});

// The tests below switch on by themselves once there are stories or photo prints.
test("a ring opens its story, which steps and closes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // no auto-advance while asserting
  await page.goto("/");
  const rings = page.locator("#rings button");
  test.skip((await rings.count()) === 0, "no stories yet");
  const album = (await rings.first().textContent())!;
  const dialog = page.locator("dialog#story");
  await rings.first().click();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("#st-title")).toHaveText(album);
  await expect(dialog.locator("#card")).toHaveCSS("background-image", /\/photos\/.+\.jpg/);
  await expect(dialog.locator("#st-cap")).not.toBeEmpty();
  // a wide or small photo is shown whole and never stretched; a large tall one fills the card
  const img = dialog.locator("#card > img");
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  const fits = (i: HTMLImageElement) => i.naturalWidth > i.naturalHeight || i.naturalWidth < i.clientWidth || i.naturalHeight < i.clientHeight;
  expect(await img.evaluate((i: HTMLImageElement) => i.classList.contains("whole"))).toBe(await img.evaluate(fits));
  expect(await img.evaluate((i: HTMLImageElement) => getComputedStyle(i).objectFit)).toBe("scale-down");
  await expect(page.locator("#quest-btn")).toContainText("1 of");

  const bars = dialog.locator("#bars i");
  if ((await bars.count()) > 1) {
    await page.keyboard.press("ArrowRight");
    await expect(bars.nth(1)).toHaveClass("now");
    await page.keyboard.press("ArrowLeft");
    await expect(bars.nth(0)).toHaveClass("now");
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(rings.first()).toBeFocused();

  await rings.first().click();
  await dialog.getByRole("button", { name: "Close story" }).click();
  await expect(dialog).toHaveCount(0);

  // stepping past the last slide of the last album closes it
  await rings.last().click();
  for (let n = await bars.count(); n > 0; n--) await dialog.getByRole("button", { name: "Next" }).click();
  await expect(dialog).toHaveCount(0);
});

test("a story moves on by itself", async ({ page }) => {
  await page.goto("/");
  const rings = page.locator("#rings button");
  test.skip((await rings.count()) === 0, "no stories yet");
  await rings.first().click();
  // the next slide has another picture; after the very last slide there is no card at all
  const picture = () => page.locator("#card").evaluateAll(([card]) => card?.getAttribute("style") ?? "closed");
  await expect(page.locator("#card")).toBeVisible();
  const first = await picture();
  await expect.poll(picture, { timeout: 7000 }).not.toBe(first);
});

test("a print can be moved and tidied up", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "touch keeps scrolling the page");
  await page.goto("/");
  const print = page.locator("#photos figure").first();
  test.skip((await print.count()) === 0, "no photo prints yet");
  const tidy = page.locator("#tidy");
  await expect(tidy).toBeHidden();
  await print.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const b = (await print.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 90, b.y + b.height / 2 + 40, { steps: 8 });
  await page.mouse.up();
  await expect(print).toHaveCSS("translate", "90px 40px");
  await expect(page.locator("#quest-btn")).toContainText("1 of");
  await tidy.click();
  await expect(print).toHaveCSS("translate", "none");
  await expect(tidy).toBeHidden();
});

test("phone: tapping a print tilts it", async ({ page }, info) => {
  test.skip(info.project.name !== "phone");
  // Safari's click event does not say it came from a finger
  await page.addInitScript(() => addEventListener("click", (e) => Object.defineProperty(e, "pointerType", { value: undefined }), true));
  await page.goto("/");
  const print = page.locator("#photos figure").first();
  test.skip((await print.count()) === 0, "no photo prints yet");
  const before = await print.getAttribute("style");
  await print.tap();
  await expect(print).not.toHaveAttribute("style", before!);
  await expect(page.locator("#quest-btn")).toContainText("1 of");
});

test("the gallery shows one album at a time and opens a photo at its real size", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const gallery = page.locator("#gallery");
  test.skip((await gallery.count()) === 0, "no photos yet");
  const tiles = gallery.locator(".tiles button");
  const stacks = gallery.locator(".shelf button");
  const count = (stack: typeof stacks) => stack.locator("small").textContent().then(Number);

  // "All" is picked first; the last ring in the hero says how many that is
  await expect(stacks.first()).toHaveAttribute("aria-pressed", "true");
  const total = await count(stacks.first());
  await expect(page.locator("#rings a")).toContainText(String(total));
  await expect(tiles).toHaveCount(Math.min(total, 12));
  if (total > 12) {
    await gallery.locator("#more").click();
    await expect(tiles).toHaveCount(total);
  }

  // the same photos three ways: a wall of prints first, then a grid or a film strip
  const list = gallery.locator(".tiles");
  await expect(list).toHaveClass(/wall/);
  for (const [name, cls] of [["Grid", /grid/], ["Film", /film/], ["Wall", /wall/]] as const) {
    await gallery.getByRole("button", { name, exact: true }).click();
    await expect(list).toHaveClass(cls);
    await expect(tiles).toHaveCount(total);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); // the strip scrolls inside itself, never the page
  }

  // one stack: only that album's photos
  const stack = stacks.nth(1);
  const n = await count(stack);
  await stack.click();
  await expect(stack).toHaveAttribute("aria-pressed", "true");
  await expect(tiles).toHaveCount(Math.min(n, 12));

  // a tile opens the viewer on that photo; the arrow keys move through the album and Escape closes it
  const viewer = page.locator("dialog#photo");
  const caption = (await tiles.first().getAttribute("aria-label"))!;
  await tiles.first().click();
  await expect(viewer.locator("figcaption strong")).toHaveText(caption);
  await expect(viewer.locator("figcaption span")).toContainText(`1 of ${n}`);
  await expect(viewer.locator("img")).toHaveAttribute("src", /^\/photos\/.+\.jpg$/);
  await expect(viewer.locator("img")).toHaveCSS("object-fit", "scale-down");
  await page.keyboard.press("ArrowLeft");
  await expect(viewer.locator("figcaption span")).toContainText(`${n} of ${n}`);
  await page.keyboard.press("ArrowRight");
  await expect(viewer.locator("figcaption span")).toContainText(`1 of ${n}`);
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(tiles.first()).toBeFocused();
});
