"use client";

import { useEffect, useRef } from "react";
import { useQuest } from "@/components/quest";
import { work } from "@/content/work";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const SOURCE_Y = [27, 104, 180, 257]; // top of each source box

export default function LiloDiagram() {
  const root = useRef<HTMLDivElement>(null);
  const { award } = useQuest();
  const { title, text, button, log, diagram } = work.lilo;

  useEffect(() => {
    const el = root.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const send = el.querySelector<HTMLButtonElement>("#send")!;
    const wires = [...el.querySelectorAll<SVGPathElement>(".wire")];
    const dots = [...el.querySelectorAll<SVGCircleElement>(".packet")];
    const items = [...el.querySelectorAll("#log li")];
    const frames = new Set<number>(); // cancelled on unmount, which also stops the sequence

    const tween = (ms: number, fn: (k: number) => void) =>
      new Promise<void>((done) => {
        if (reduced) {
          fn(1);
          return done();
        }
        const t0 = performance.now();
        const next = () => {
          const id = requestAnimationFrame((now) => {
            frames.delete(id);
            const k = clamp((now - t0) / ms, 0, 1);
            fn(k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
            if (k < 1) next();
            else done();
          });
          frames.add(id);
        };
        next();
      });
    const ride = (i: number, back?: boolean) => (k: number) => {
      const w = wires[i];
      const p = w.getPointAtLength((back ? 1 - k : k) * w.getTotalLength());
      dots[i].setAttribute("cx", String(p.x));
      dots[i].setAttribute("cy", String(p.y));
      dots[i].style.opacity = "1";
    };
    const hide = (...ix: number[]) => ix.forEach((i) => (dots[i].style.opacity = "0"));
    const mark = (n: number) => items.forEach((li, i) => li.classList.toggle("on", i === n));

    let busy = false;
    const ask = async () => {
      if (busy) return;
      busy = true;
      mark(0);
      await tween(800, ride(0));
      hide(0);
      mark(1);
      await tween(450, () => {});
      mark(2);
      await Promise.all([1, 2, 3, 4].map((i) => tween(850, ride(i))));
      await Promise.all([1, 2, 3, 4].map((i) => tween(850, ride(i, true))));
      hide(1, 2, 3, 4);
      mark(3);
      await tween(800, ride(0, true));
      hide(0);
      busy = false;
      award("lilo");
    };
    send.addEventListener("click", ask);

    return () => {
      send.removeEventListener("click", ask);
      frames.forEach(cancelAnimationFrame);
    };
  }, [award]);

  return (
    <div className="lilo" ref={root}>
      <div className="scroller">
        <svg id="lilo-svg" viewBox="0 0 720 330" role="img" aria-label={diagram.label}>
          <path className="wire" id="w0" d="M150 165 H290" />
          <path className="wire" id="w1" d="M410 165 C480 165 480 50 560 50" />
          <path className="wire" id="w2" d="M410 165 C480 165 480 127 560 127" />
          <path className="wire" id="w3" d="M410 165 C480 165 480 203 560 203" />
          <path className="wire" id="w4" d="M410 165 C480 165 480 280 560 280" />
          <g className="node">
            <rect x="30" y="137" width="120" height="56" rx="14" />
            <text x="90" y="171" textAnchor="middle">{diagram.slack}</text>
          </g>
          <g className="node hub">
            <rect x="290" y="127" width="120" height="76" rx="16" />
            <text x="350" y="161" textAnchor="middle">{diagram.agent}</text>
            <text className="sub" x="350" y="183" textAnchor="middle">{diagram.agentSub}</text>
          </g>
          {diagram.sources.map((source, i) => (
            <g className="node" key={source}>
              <rect x="560" y={SOURCE_Y[i]} width="130" height="46" rx="12" />
              <text x="625" y={SOURCE_Y[i] + 29} textAnchor="middle">{source}</text>
            </g>
          ))}
          <circle className="packet" r="7" />
          <circle className="packet" r="6" />
          <circle className="packet" r="6" />
          <circle className="packet" r="6" />
          <circle className="packet" r="6" />
        </svg>
      </div>
      <div className="side">
        <h3>{title}</h3>
        <p>{text}</p>
        <button className="btn solid" id="send" type="button">{button}</button>
        <ol className="log" id="log">
          {log.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
