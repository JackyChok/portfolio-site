"use client";

import { useEffect, useRef, useState } from "react";
import { intros } from "@/content/intros";
import { site } from "@/content/site";

// The intro paragraph and the buttons that rewrite it; children sit on the same row as the buttons.
export default function ReaderSwitch({ children }: { children: React.ReactNode }) {
  const [picked, setPicked] = useState(0);
  const [shown, setShown] = useState(0);
  const text = useRef<HTMLParagraphElement>(null);
  const timer = useRef<number>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function pick(n: number) {
    setPicked(n);
    text.current!.style.opacity = "0";
    clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => {
        setShown(n);
        text.current!.style.opacity = "1";
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180,
    );
  }

  return (
    <>
      <p id="intro-text" aria-live="polite" ref={text}>
        {intros[shown].text}
      </p>
      <div className="row2">
        {children}
        <div className="aud" id="aud" role="group" aria-label={site.hero.readerGroupLabel}>
          <span>{site.hero.readingAs}</span>
          <div className="seg">
            {intros.map(({ label }, n) => (
              <button key={label} type="button" aria-pressed={n === picked} onClick={() => pick(n)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
