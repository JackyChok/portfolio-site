export type Line = { text: string; ms?: number; to?: string; label?: string };

// Ask Halo to speak. `to` is a section id, linked under the text as `label`.
export function say(text: string, opts: Omit<Line, "text"> = {}): void {
  dispatchEvent(new CustomEvent<Line>("halo:say", { detail: { text, ...opts } }));
}
