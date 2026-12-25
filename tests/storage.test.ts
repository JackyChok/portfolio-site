import { afterEach, expect, test, vi } from "vitest";
import { read, write } from "../lib/storage";

afterEach(() => vi.unstubAllGlobals());

const blocked = () => {
  throw new Error("blocked");
};

test("read returns the stored value", () => {
  vi.stubGlobal("localStorage", { getItem: () => "dark" });
  expect(read("theme")).toBe("dark");
});

test("read returns null when storage throws", () => {
  vi.stubGlobal("localStorage", { getItem: blocked });
  expect(read("theme")).toBeNull();
});

test("write stores the value", () => {
  const setItem = vi.fn();
  vi.stubGlobal("localStorage", { setItem });
  write("theme", "dark");
  expect(setItem).toHaveBeenCalledWith("theme", "dark");
});

test("write does not throw when storage throws", () => {
  vi.stubGlobal("localStorage", { setItem: blocked });
  expect(() => write("theme", "dark")).not.toThrow();
});
