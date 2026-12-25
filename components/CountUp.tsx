"use client";

import { useEffect, useRef } from "react";

// The numbers count up from zero the first time half of the list is on screen.
export default function CountUp({ items }: { items: { value: string; label: string }[] }) {
  const list = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const frames: number[] = [];
    const dds = [...list.current!.querySelectorAll("dd")];
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        dds.forEach((dd, i) => {
          const { value } = items[i];
          const n = Number(value.replaceAll(",", ""));
          const d = value.split(".")[1]?.length ?? 0;
          const t0 = performance.now();
          const f = (now: number) => {
            const k = Math.min(Math.max((now - t0) / 1100, 0), 1);
            dd.textContent = k < 1 ? (n * (1 - Math.pow(1 - k, 3))).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : value;
            if (k < 1) frames[i] = requestAnimationFrame(f);
          };
          f(t0);
        });
      },
      { threshold: 0.5 },
    );
    io.observe(list.current!);
    return () => {
      io.disconnect();
      frames.forEach(cancelAnimationFrame);
      dds.forEach((dd, i) => (dd.textContent = items[i].value));
    };
  }, [items]);

  return (
    <dl className="nums" id="nums" ref={list}>
      {items.map((item) => (
        <div key={item.label}>
          <dd>{item.value}</dd>
          <dt>{item.label}</dt>
        </div>
      ))}
    </dl>
  );
}
