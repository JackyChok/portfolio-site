import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { getGrid, shapeGrid } from "../lib/github";

const week = (l: string) => ({ contributionDays: Array(7).fill({ contributionLevel: l }) });
const reply = (body: unknown, status = 200) => vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
const calendar = (weeks: unknown) => ({ data: { user: { contributionsCollection: { contributionCalendar: { weeks } } } } });

beforeEach(() => {
  // No test may reach the network: any fetch a test did not stub fails loudly.
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("unstubbed")));
  vi.stubEnv("GITHUB_TOKEN", "x");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test("26 full weeks make 182 cells", () => expect(shapeGrid(Array(53).fill(week("NONE")))).toHaveLength(182));

test("the last 26 weeks, oldest first", () => {
  const r = shapeGrid([...Array(27).fill(week("NONE")), week("FOURTH_QUARTILE")]);
  expect([r[0], r.at(-1)]).toEqual([0, 4]);
});

test("levels map 0 to 4, unknown is 0", () =>
  expect(
    shapeGrid([{ contributionDays: ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE", "WHAT"].map((contributionLevel) => ({ contributionLevel })) }]),
  ).toEqual([0, 1, 2, 3, 4, 0]));

test("no token: grid is null and nothing is requested", async () => {
  vi.stubEnv("GITHUB_TOKEN", undefined);
  expect(await getGrid()).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
});

test("an OK reply gives 182 levels, asked for once with the token and a day of caching", async () => {
  vi.stubGlobal("fetch", reply(calendar(Array(53).fill(week("FIRST_QUARTILE")))));
  expect(await getGrid()).toEqual(Array(182).fill(1));
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch).toHaveBeenCalledWith(
    "https://api.github.com/graphql",
    expect.objectContaining({ headers: { Authorization: "bearer x" }, next: { revalidate: 86400 } }),
  );
});

test.each([
  ["GitHub down", vi.fn().mockRejectedValue(new Error("down"))],
  ["a non-OK status", reply(calendar([week("NONE")]), 401)],
  ["GraphQL errors", reply({ ...calendar([week("NONE")]), errors: [{ message: "rate limited" }] })],
  ["a malformed body", reply({ data: { user: null } })],
  ["no weeks", reply(calendar([]))],
  ["a body that is not JSON", vi.fn().mockResolvedValue(new Response("<html>"))],
])("%s: grid is null, no throw", async (_, stub) => {
  vi.stubGlobal("fetch", stub);
  expect(await getGrid()).toBeNull();
});
