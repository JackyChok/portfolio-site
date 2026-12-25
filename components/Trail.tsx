"use client";

import { useEffect, useRef } from "react";

// The amber dot follows your scroll down the timeline.
export default function Trail({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trail = ref.current!;
    const progress = () => {
      const r = trail.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.62 - r.top) / r.height));
      trail.style.setProperty("--p", p.toFixed(4));
    };
    addEventListener("scroll", progress, { passive: true });
    addEventListener("resize", progress);
    progress();
    return () => {
      removeEventListener("scroll", progress);
      removeEventListener("resize", progress);
    };
  }, []);

  return (
    <div className="trail-wrap" id="trail" ref={ref}>
      <span className="trail-dot" aria-hidden="true" />
      {children}
    </div>
  );
}
