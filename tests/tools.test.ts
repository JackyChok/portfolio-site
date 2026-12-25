import { expect, test } from "vitest";
import { tools } from "../content/tools";
import { labelsToDraw } from "../lib/tools";

const groups = [0, 0, 0, 1, 1, 2];
test("desktop draws every label", () => expect(labelsToDraw(4, groups, false)).toBe("all"));
test("phone draws the selected tool and its group leader", () => expect(labelsToDraw(4, groups, true)).toEqual([4, 3]));
test("phone, leader selected: one label", () => expect(labelsToDraw(3, groups, true)).toEqual([3]));

test("every tool has a real group and a note", () => {
  expect(tools.items.length).toBeGreaterThan(0);
  for (const [name, group, note] of tools.items) {
    expect(tools.groups[group], name).toBeTruthy();
    expect(note.trim(), name).not.toBe("");
  }
});
