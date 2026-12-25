"use client";

import { useEffect, useRef } from "react";
import { useQuest } from "@/components/quest";
import { site } from "@/content/site";

// The hero section's browser behaviour: the name leans toward the cursor, and the hint suits the device.
export default function HeroLean({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const { award } = useQuest();

  useEffect(() => {
    const hero = ref.current!;
    const letters = [...hero.querySelectorAll<HTMLElement>("h1 .row span")];
    const hint = hero.querySelector<HTMLElement>(".hint")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) hint.hidden = true;
    else if (matchMedia("(hover: none)").matches) hint.textContent = site.hero.hintTouch;

    let travel = 0;
    const lean = (e: PointerEvent) => {
      // a real swim across the water counts
      travel += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
      if (travel > 900) award("wave");
      if (still || e.pointerType !== "mouse") return;
      const mids = letters.map((l) => {
        const r = l.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      });
      letters.forEach((l, i) => {
        const d2 = (e.clientX - mids[i][0]) ** 2 + (e.clientY - mids[i][1]) ** 2;
        l.style.setProperty("--w", String(Math.round(112 + 38 * Math.exp(-d2 / 26000))));
      });
    };
    const tap = (e: PointerEvent) => {
      if (e.pointerType === "touch" && !(e.target as Element).closest("a,button")) award("wave");
    };
    hero.addEventListener("pointermove", lean, { passive: true });
    hero.addEventListener("pointerdown", tap);
    return () => {
      hero.removeEventListener("pointermove", lean);
      hero.removeEventListener("pointerdown", tap);
    };
  }, [award]);

  return (
    <section className="hero" ref={ref}>
      {children}
    </section>
  );
}
