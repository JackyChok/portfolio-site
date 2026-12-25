// The small find-game: eight things on the page that do something when played with.
export type BadgeKey = "wave" | "story" | "lilo" | "outage" | "dice" | "spin" | "desk" | "ask";

export const BADGES: Record<BadgeKey, { title: string; hint: string; section: string }> = {
  wave: { title: "Made a wave", hint: "Move across the water at the top.", section: "top" },
  story: { title: "Watched a story", hint: "Open one of the story rings.", section: "top" },
  lilo: { title: "Asked LILO", hint: "Send a question through the Slack agent.", section: "work" },
  outage: { title: "Survived an outage", hint: "Take Payments down, then bring it back.", section: "work" },
  dice: { title: "Rolled a six", hint: "Find the dice in Projects.", section: "projects" },
  spin: { title: "Spun the tools", hint: "Drag the tools map.", section: "tools" },
  desk: { title: "Messed up the desk", hint: "Move a photo.", section: "life" },
  ask: { title: "Asked me something", hint: "Pick a question at the bottom.", section: "ask" },
};

// Stories and photo prints are only there to find once their content exists.
export function activeBadges(has: { stories: boolean; prints: boolean }): BadgeKey[] {
  return (Object.keys(BADGES) as BadgeKey[]).filter((k) => (k !== "story" || has.stories) && (k !== "desk" || has.prints));
}

export function parseFound(raw: string | null, active: BadgeKey[]): BadgeKey[] {
  try {
    const list: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(list) ? active.filter((k) => list.includes(k)) : [];
  } catch {
    return [];
  }
}

export function progressLabel(found: number, total: number): string {
  return `${found} of ${total} found`;
}
