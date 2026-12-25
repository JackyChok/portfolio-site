"use client";

import { useEffect, useRef } from "react";
import { useQuest } from "@/components/quest";
import { work } from "@/content/work";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// Retries, then a circuit breaker, nothing lost.
export default function FailureSim() {
  const root = useRef<HTMLDivElement>(null);
  const { award } = useQuest();
  const { title, text, takeDown, bringBack, sendOne, stats, notes, diagram } = work.sim;

  useEffect(() => {
    const el = root.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const $ = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const toggle = $<HTMLButtonElement>("#sim-toggle");
    const step = $<HTMLButtonElement>("#sim-step");
    const sIn = $<SVGPathElement>("#s-in");
    const sOut = $<SVGPathElement>("#s-out");
    const p1 = $<SVGCircleElement>("#s-p1");
    const p2 = $<SVGCircleElement>("#s-p2");
    const sim = { q: 0, done: 0, fails: 0, open: false, down: false, n: 0 };
    const frames = new Set<number>();
    let timer: number | undefined;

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
    const along = (dot: SVGCircleElement, wire: SVGPathElement, a: number, b: number) => (k: number) => {
      const p = wire.getPointAtLength((a + (b - a) * k) * wire.getTotalLength());
      dot.setAttribute("cx", String(p.x));
      dot.setAttribute("cy", String(p.y));
      dot.style.opacity = "1";
    };
    const render = () => {
      $("#s-done").textContent = String(sim.done);
      $("#s-wait").textContent = String(sim.q);
      $("#s-q").textContent = diagram.queueSub.replace("{n}", String(sim.q));
      $("#s-br").textContent = sim.open ? diagram.breakerOpen : diagram.breakerClosed;
      $("#s-pay").classList.toggle("down", sim.down);
      const note = sim.open ? notes.open : sim.down ? notes.failing : sim.q > 1 ? notes.draining : notes.healthy;
      if ($("#s-note").textContent !== note) $("#s-note").textContent = note; // a live region: any write is read out again
    };
    const tick = async () => {
      if (document.hidden) return; // animation frames stop there, so jobs would pile up
      sim.n++;
      sim.q++;
      tween(520, along(p1, sIn, 0, 1)).then(() => (p1.style.opacity = "0"));
      const probe = sim.open && sim.n % 4 === 0; // half-open: one test call now and then
      if (sim.open && !probe) return render();
      if (sim.down) {
        sim.fails++;
        if (sim.fails >= 3) sim.open = true;
        render();
        p2.classList.add("bad");
        await tween(260, along(p2, sOut, 0, 0.75));
        await tween(260, along(p2, sOut, 0.75, 0));
      } else {
        sim.open = false;
        sim.fails = 0;
        const k = Math.min(sim.q, sim.q > 1 ? 3 : 1);
        sim.q -= k;
        sim.done += k;
        render();
        p2.classList.remove("bad");
        await tween(460, along(p2, sOut, 0, 1));
      }
      p2.style.opacity = "0";
    };
    const flip = () => {
      sim.down = !sim.down;
      if (!sim.down) award("outage");
      toggle.textContent = sim.down ? bringBack : takeDown;
      render();
    };
    toggle.addEventListener("click", flip);

    let observer: IntersectionObserver | undefined;
    if (reduced) {
      step.hidden = false; // reduced motion: no traffic by itself
      step.addEventListener("click", tick);
    } else {
      observer = new IntersectionObserver(
        (es) => {
          clearInterval(timer);
          timer = es[0].isIntersecting ? window.setInterval(tick, 850) : undefined;
        },
        { threshold: 0.3 },
      );
      observer.observe($("#sim-svg"));
    }

    return () => {
      toggle.removeEventListener("click", flip);
      step.removeEventListener("click", tick);
      observer?.disconnect();
      clearInterval(timer);
      frames.forEach(cancelAnimationFrame);
    };
  }, [award, takeDown, bringBack, notes, diagram]);

  return (
    <div className="lilo flip" ref={root}>
      <div className="side">
        <h3>{title}</h3>
        <p>{text}</p>
        <button className="btn solid" id="sim-toggle" type="button">{takeDown}</button>
        <button className="btn ghost" id="sim-step" type="button" hidden>{sendOne}</button>
        <dl className="stats" aria-live="off">
          <div>
            <dt>{stats.done}</dt>
            <dd id="s-done">0</dd>
          </div>
          <div>
            <dt>{stats.waiting}</dt>
            <dd id="s-wait">0</dd>
          </div>
          <div>
            <dt>{stats.lost}</dt>
            <dd>0</dd>
          </div>
        </dl>
        <p className="small" id="s-note" aria-live="polite">{notes.healthy}</p>
      </div>
      <div className="scroller">
        <svg id="sim-svg" viewBox="0 0 760 220" role="img" aria-label={diagram.label}>
          <path className="wire" id="s-in" d="M110 110 H300" />
          <path className="wire" d="M420 110 H460" />
          <path className="wire" id="s-out" d="M580 110 H630" />
          <g className="node">
            <rect x="20" y="82" width="90" height="56" rx="14" />
            <text x="65" y="116" textAnchor="middle">{diagram.app}</text>
          </g>
          <g className="node">
            <rect x="150" y="82" width="110" height="56" rx="14" />
            <text x="205" y="116" textAnchor="middle">{diagram.api}</text>
          </g>
          <g className="node">
            <rect x="300" y="72" width="120" height="76" rx="14" />
            <text x="360" y="106" textAnchor="middle">{diagram.queue}</text>
            <text className="sub" id="s-q" x="360" y="128" textAnchor="middle">{diagram.queueSub.replace("{n}", "0")}</text>
          </g>
          <g className="node hub">
            <rect x="460" y="72" width="120" height="76" rx="14" />
            <text x="520" y="106" textAnchor="middle">{diagram.worker}</text>
            <text className="sub" id="s-br" x="520" y="128" textAnchor="middle">{diagram.breakerClosed}</text>
          </g>
          <g className="node" id="s-pay">
            <rect x="630" y="82" width="110" height="56" rx="14" />
            <text x="685" y="116" textAnchor="middle">{diagram.payments}</text>
          </g>
          <circle className="packet" id="s-p1" r="6" />
          <circle className="packet" id="s-p2" r="6" />
        </svg>
      </div>
    </div>
  );
}
