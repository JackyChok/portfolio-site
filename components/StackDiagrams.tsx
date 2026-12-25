"use client";

import { useEffect } from "react";

// Phones: the diagrams stack top to bottom. The packets ride the wires, so they follow.
// Per diagram: where each box's top-left goes, and each wire's path, in DOM order.
const TALL: Record<string, { box: string; nodes: number[][]; wires: string[] }> = {
  "lilo-svg": {
    box: "0 0 340 360",
    nodes: [[110, 16], [110, 116], [24, 232], [186, 232], [24, 298], [186, 298]],
    wires: ["M170 72 V116", "M170 192 V239 Q170 255 154 255", "M170 192 V239 Q170 255 186 255", "M170 192 V305 Q170 321 154 321", "M170 192 V305 Q170 321 186 321"],
  },
  "sim-svg": {
    box: "0 0 340 468",
    nodes: [[125, 14], [115, 100], [110, 186], [110, 292], [115, 398]],
    wires: ["M170 70 V186", "M170 262 V292", "M170 368 V398"],
  },
};

export default function StackDiagrams() {
  useEffect(() => {
    const phone = matchMedia("(max-width:860px)");
    const stack = () => {
      for (const [id, t] of Object.entries(TALL)) {
        const svg = document.getElementById(id);
        if (!svg) continue;
        const on = phone.matches;
        svg.dataset.box ??= svg.getAttribute("viewBox")!;
        svg.setAttribute("viewBox", on ? t.box : svg.dataset.box);
        svg.querySelectorAll<SVGPathElement>(".wire").forEach((w, i) => {
          w.dataset.d ??= w.getAttribute("d")!;
          w.setAttribute("d", on ? t.wires[i] : w.dataset.d);
        });
        svg.querySelectorAll(".node").forEach((g, i) => {
          const r = g.firstElementChild!;
          if (on) g.setAttribute("transform", `translate(${t.nodes[i][0] - Number(r.getAttribute("x"))} ${t.nodes[i][1] - Number(r.getAttribute("y"))})`);
          else g.removeAttribute("transform");
        });
      }
    };
    phone.addEventListener("change", stack);
    stack();
    return () => phone.removeEventListener("change", stack);
  }, []);
  return null;
}
