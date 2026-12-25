import { expect, test, type Page } from "@playwright/test";
import { ask } from "../content/ask";
import { site } from "../content/site";

test("every item on the page can be found", async ({ page }, info) => {
  const phone = info.project.name === "phone";
  await page.addInitScript(() => {
    Math.random = () => 0.999;
  });
  await page.goto("/");
  const quest = page.locator("#quest-btn");
  let n = 0;
  const found = () => expect(quest).toContainText(`${++n} of`, { timeout: 15000 });

  // wave: below the fixed top bar, which would otherwise take the tap
  if (phone) await page.locator(".hero").tap({ position: { x: 300, y: 100 } });
  else for (let x = 100; x <= 1300; x += 40) await page.mouse.move(x, 300 + (x % 80));
  await found();

  // story, only once there are stories
  const rings = page.locator("#rings button");
  if (await rings.count()) {
    await rings.first().click();
    await page.keyboard.press("Escape");
    await found();
  }

  await page.getByRole("button", { name: "Send a question through" }).click(); // lilo
  await found();

  await page.getByRole("button", { name: "Take Payments down" }).click();
  await page.getByRole("button", { name: "Bring Payments back" }).click(); // outage
  await found();

  await page.locator("#dice").click();
  await found();

  const orb = page.locator("#orb");
  await orb.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const b = (await orb.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 120, b.y + b.height / 2 + 30, { steps: 8 }); // spin
  await page.mouse.up();
  await found();

  // desk, only once there are photo prints: a tap on a phone, a drag with a mouse
  const print = page.locator("#photos figure").first();
  if (await print.count()) {
    if (phone) await print.tap();
    else {
      await print.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      const p = (await print.boundingBox())!;
      await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2);
      await page.mouse.down();
      await page.mouse.move(p.x + p.width / 2 + 90, p.y + p.height / 2 + 40, { steps: 8 });
      await page.mouse.up();
    }
    await found();
  }

  await page.getByRole("button", { name: ask[0].q }).click(); // ask
  await found();

  const [, got, total] = (await quest.textContent())!.match(/(\d+) of (\d+)/)!;
  expect(got).toBe(total);
});

for (const width of [320, 375])
  test(`no sideways scroll at ${width}`, async ({ browser }) => {
    const page = await (await browser.newContext({ viewport: { width, height: 800 } })).newPage();
    await page.goto("/");
    await expect(page.locator("#clock")).toHaveText(/^\d\d:\d\d$/); // hydrated, so the client-only layouts are in
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });

test("reduced motion: page loads with no errors", async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: "reduce" })).newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("#clock")).toHaveText(/^\d\d:\d\d$/);
  expect(errors).toEqual([]);
});

test("share tags are present", async ({ page }) => {
  await page.goto("/");
  for (const tag of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) await expect(page.locator(tag)).toHaveCount(1);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "Jacky Chok");
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "website");
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", site.description);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", site.description);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute("content", site.title);
  await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute("content", site.description);
});

test("the share picture and the tab icon are served", async ({ page }) => {
  await page.goto("/");
  for (const [selector, attr] of [
    ['meta[property="og:image"]', "content"],
    ['meta[name="twitter:image"]', "content"],
    ['link[rel="icon"]', "href"],
  ]) {
    const res = await page.request.get((await page.locator(selector).getAttribute(attr))!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toMatch(/^image\//);
  }
});

test("a local build sends no analytics requests", async ({ page }) => {
  const urls: string[] = [];
  page.on("request", (r) => urls.push(r.url()));
  await page.goto("/", { waitUntil: "networkidle" });
  expect(urls.filter((u) => u.includes("/_vercel/"))).toEqual([]);
});

test("the wording page is gone", async ({ page }) => {
  expect((await page.goto("/wording"))!.status()).toBe(404);
});

test("an unknown address says so and links home", async ({ page }) => {
  const res = (await page.goto("/no-such-page"))!;
  expect(res.status()).toBe(404);
  expect(res.headers()).not.toHaveProperty("x-powered-by");
  await expect(page.getByRole("heading", { level: 1, name: site.notFound.heading })).toBeVisible();
  await page.getByRole("link", { name: site.notFound.link }).click();
  await expect(page.locator("#journey")).toBeVisible();
});

// Every control shows that it has the keyboard: its look with focus differs from its look without.
for (const theme of ["light", "dark"] as const)
  test(`every focus stop is visible and in page order, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    if (theme === "dark") await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    await page.goto("/");
    await expect(page.locator("#clock")).toHaveText(/^\d\d:\d\d$/);
    expect(await tabThrough(page, "Tab")).toEqual([]);
    expect(await tabThrough(page, "Shift+Tab")).toEqual([]);
  });

// Tabs through the page until focus comes round again; returns what is wrong with any stop.
async function tabThrough(page: Page, key: "Tab" | "Shift+Tab"): Promise<string[]> {
  await page.evaluate(() => ((window as unknown as { seen: Element[] }).seen = []));
  const bad: string[] = [];
  let stops = 0;
  for (; stops < 200; stops++) {
    await page.keyboard.press(key);
    const problem = await page.evaluate((back) => {
      const w = window as unknown as { seen?: Element[] };
      const seen = (w.seen ??= []);
      const el = document.activeElement as HTMLElement;
      if (el === document.body || seen.includes(el)) return null;
      const prev = seen.at(-1);
      seen.push(el);
      const name = `${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30)}"`;
      const look = () => {
        const s = getComputedStyle(el);
        return {
          ring: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2 ? s.outlineColor : "",
          shadow: s.boxShadow,
        };
      };
      // transitions would hide the difference for their first frames
      el.style.transition = "none";
      const on = look();
      el.blur();
      const off = look();
      el.focus({ focusVisible: true } as FocusOptions);
      // a ring can be styled and still not be seen: cut off by a frame, drawn round less than the picture, or under the top bar
      const box = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      const out = parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth);
      let clipped = false;
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        if (getComputedStyle(a).overflow !== "hidden") continue;
        const c = a.getBoundingClientRect();
        if (box.left - out < c.left - 1 || box.right + out > c.right + 1 || box.top - out < c.top - 1 || box.bottom + out > c.bottom + 1) clipped = true;
      }
      const img = el.querySelector("img");
      const short = !!img && style.display === "inline" && getComputedStyle(img).display === "block"; // Chrome paints no ring there
      const bar = document.querySelector(".top")!.getBoundingClientRect();
      const covered = !el.closest(".top, .buddy") && box.top + box.height / 2 < bar.bottom;
      el.style.transition = "";
      const issues: string[] = [];
      if (clipped) issues.push("ring is clipped");
      if (short) issues.push("ring misses the picture");
      if (covered) issues.push("under the top bar");
      if (!on.ring && on.shadow === off.shadow) issues.push("no focus style");
      else if (on.ring && off.ring === on.ring) issues.push("ring is there without focus");
      if (prev && !(prev.compareDocumentPosition(el) & (back ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING))) issues.push("out of page order");
      if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) issues.push("focusable while hidden");
      if (!(el.getAttribute("aria-label") || el.textContent || el.querySelector("img")?.alt || "").trim()) issues.push("no name");
      return issues.length ? `${name}: ${issues.join(", ")}` : null;
    }, key === "Shift+Tab");
    if (problem === null) {
      if (await page.evaluate(() => document.activeElement === document.body)) break;
    } else bad.push(problem);
  }
  // a walk that stops early would pass while proving nothing
  const reached = await page.evaluate(() => (window as unknown as { seen: Element[] }).seen.length);
  if (reached < 30) bad.push(`only ${reached} stops reached`);
  return bad;
}
