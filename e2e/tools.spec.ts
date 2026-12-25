import { expect, test } from "@playwright/test";
import { tools } from "../content/tools";

test("dragging the map is found, and picking a tool shows its note", async ({ page }) => {
  await page.goto("/");
  const orb = page.locator("#orb");
  await orb.scrollIntoViewIfNeeded();
  const b = (await orb.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 120, b.y + b.height / 2 + 30, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator("#quest-btn")).toContainText("1 of");
  await page.getByRole("button", { name: "Qdrant" }).click();
  await expect(page.locator("#tools")).toContainText("A vector database.");
});

test("phone: picking from the list shows the note with no sideways scroll", async ({ page }, info) => {
  test.skip(info.project.name !== "phone");
  await page.goto("/");
  const [name, , note] = tools.items[tools.items.length - 1];
  const button = page.locator("#tools").getByRole("button", { name, exact: true });
  await button.tap();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#tool-note")).toHaveText(note);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});
