// Which names the tools map writes: all of them, or on a phone just the picked tool and the first of its kind.
export function labelsToDraw(selected: number, groups: number[], phone: boolean): number[] | "all" {
  if (!phone) return "all";
  return [...new Set([selected, groups.indexOf(groups[selected])])];
}
