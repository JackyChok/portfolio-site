"use client";

import { useEffect, useRef, useState } from "react";
import { useQuest } from "@/components/quest";

const PIPS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
// how to turn the cube so face n looks at you
const SPIN = [[0, 0], [0, -90], [-90, 0], [90, 0], [0, 90], [0, 180]];

export default function Dice({ label }: { label: string }) {
  const { award } = useQuest();
  const [{ n, rolls }, setRoll] = useState({ n: 5, rolls: 0 });
  const timer = useRef<number>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function roll() {
    const next = 1 + Math.floor(Math.random() * 6);
    setRoll({ n: next, rolls: rolls + 1 });
    if (next !== 6) return;
    clearTimeout(timer.current);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(() => award("dice"), still ? 0 : 900);
  }

  const [x, y] = SPIN[n - 1];
  const turns = 360 * rolls; // the extra full turns are the tumble
  return (
    <button className="dice" id="dice" type="button" aria-label={label.replace("{n}", String(n))} onClick={roll}>
      <span className="cube" style={{ "--x": `${x + turns}deg`, "--y": `${y + turns}deg` } as React.CSSProperties}>
        {PIPS.map((pips, face) => (
          <i key={face} className={`f f${face + 1}`}>
            <svg viewBox="0 0 30 30" aria-hidden="true">
              {pips.map((i) => (
                <circle key={i} cx={7.5 + (i % 3) * 7.5} cy={7.5 + Math.floor(i / 3) * 7.5} r="2.8" fill="currentColor" />
              ))}
            </svg>
          </i>
        ))}
      </span>
    </button>
  );
}
