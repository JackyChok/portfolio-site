"use client";

import { useEffect, useRef } from "react";

// The award medal: click to spin it faster for a moment.
export default function Medal({ label, year }: { label: string; year: string }) {
  const coin = useRef<HTMLSpanElement>(null);
  const timer = useRef<number>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function spin() {
    const a = coin.current!.getAnimations()[0];
    if (!a) return; // reduced motion: the coin does not turn
    a.playbackRate = 9;
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => (a.playbackRate = 1), 900);
  }

  return (
    <button className="medal" id="medal" type="button" aria-label={label} onClick={spin}>
      <span className="coin" ref={coin}>
        {/* stacked discs give the coin its edge */}
        {Array.from({ length: 7 }, (_, i) => (
          <i key={i} />
        ))}
        <b className="side-a">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7z" fill="currentColor" />
          </svg>
        </b>
        <b className="side-a side-b">{year}</b>
      </span>
    </button>
  );
}
