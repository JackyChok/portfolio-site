// Server only: reads GITHUB_TOKEN. Never import this from a client component.
type Level = 0 | 1 | 2 | 3 | 4;

type Week = { contributionDays: { contributionLevel: string }[] };

const LEVELS = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];
const QUERY = `query { user(login: "JackyChok") { contributionsCollection { contributionCalendar { weeks { contributionDays { contributionLevel } } } } } }`;

// Last 26 weeks, oldest first. The current week only holds the days up to today.
export function shapeGrid(weeks: Week[]): Level[] {
  return weeks.slice(-26).flatMap((w) => w.contributionDays.map((d) => Math.max(0, LEVELS.indexOf(d.contributionLevel)) as Level));
}

// null without a token or on any failure; the page then leaves the GitHub tile out.
export async function getGrid(): Promise<Level[] | null> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${token}` },
      body: JSON.stringify({ query: QUERY }),
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(10_000), // a hung request must not fail the build
    });
    if (!res.ok) return null;
    const { data, errors } = await res.json();
    if (errors) return null;
    const grid = shapeGrid(data.user.contributionsCollection.contributionCalendar.weeks);
    return grid.length ? grid : null;
  } catch {
    return null;
  }
}
