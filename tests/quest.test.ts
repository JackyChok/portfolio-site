import { expect, test } from "vitest";
import { activeBadges, parseFound, progressLabel } from "../lib/quest";

test("all eight when stories and prints exist", () => expect(activeBadges({ stories: true, prints: true })).toHaveLength(8));

test("six without stories and prints", () =>
  expect(activeBadges({ stories: false, prints: false })).toEqual(["wave", "lilo", "outage", "dice", "spin", "ask"]));

test("stale and broken storage is ignored", () => {
  const active = activeBadges({ stories: false, prints: false });
  expect(parseFound('["wave","story","nope","wave"]', active)).toEqual(["wave"]);
  expect(parseFound("not json", active)).toEqual([]);
  expect(parseFound(null, active)).toEqual([]);
  expect(parseFound('{"a":1}', active)).toEqual([]);
});

test("label", () => expect(progressLabel(3, 6)).toBe("3 of 6 found"));
