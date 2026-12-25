"use client";

import { useEffect, useRef, useState } from "react";
import { useQuest } from "@/components/quest";
import { tools } from "@/content/tools";
import { labelsToDraw } from "@/lib/tools";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const VARS = ["--teal", "--violet", "--amber", "--ink"]; // one per group; the last also writes the names
const TOOLS = tools.items;
const N = TOOLS.length;
const GROUP_OF = TOOLS.map((t) => t[1]);
// points spread evenly on a sphere
const P = TOOLS.map((_, i) => {
  const y = 1 - ((i + 0.5) / N) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});

export default function ToolsOrb() {
  const { award } = useQuest();
  const [sel, setSel] = useState(0);
  const selRef = useRef(0);
  const redraw = useRef(() => {});
  const canvas = useRef<HTMLCanvasElement>(null);

  function pick(i: number) {
    selRef.current = i;
    setSel(i);
    redraw.current();
  }

  useEffect(() => {
    const cv = canvas.current!;
    const cx = cv.getContext("2d");
    if (!cx) return; // the list and the note work without the map
    const phone = matchMedia("(max-width: 860px)");
    let ry = 0.4, rx = 0.3, W = 0, H = 0, seen = false, frame = 0, paper = "", font = "", COLORS: string[] = [];
    let drag: { x: number; y: number; moved: number } | null = null;
    let proj: number[][] = [];

    function size() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; cx!.setTransform(d, 0, 0, d, 0, 0);
      const cs = getComputedStyle(document.documentElement); // the theme switch sends a resize, so these follow light and dark
      paper = cs.getPropertyValue("--paper").trim(); COLORS = VARS.map((v) => cs.getPropertyValue(v).trim());
      font = getComputedStyle(cv).fontFamily;
    }
    function draw() {
      if (!W) return;
      cx!.clearRect(0, 0, W, H);
      const sel = selRef.current, names = labelsToDraw(sel, GROUP_OF, phone.matches);
      const R = Math.min(W, H) * 0.4, grp = GROUP_OF[sel], cy = Math.cos(ry), sy = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx);
      proj = P.map(([x, y, z]) => {
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cX - z1 * sX, z2 = y * sX + z1 * cX, s = 2.6 / (2.6 + z2);
        return [W / 2 + x1 * R * s, H / 2 + y1 * R * s, s, z2];
      });
      cx!.lineWidth = 1;
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (GROUP_OF[i] === GROUP_OF[j]) { // link tools of the same kind
        cx!.strokeStyle = COLORS[GROUP_OF[i]]; cx!.globalAlpha = GROUP_OF[i] === grp ? 0.45 : 0.1;
        cx!.beginPath(); cx!.moveTo(proj[i][0], proj[i][1]); cx!.lineTo(proj[j][0], proj[j][1]); cx!.stroke();
      }
      [...proj.keys()].sort((a, b) => proj[b][3] - proj[a][3]).forEach((i) => {
        const [x, y, s, z] = proj[i], on = i === sel, mine = GROUP_OF[i] === grp, c = COLORS[GROUP_OF[i]], name = TOOLS[i][0];
        cx!.globalAlpha = on ? 1 : mine ? clamp(1 - z * 0.35, 0.55, 1) : 0.3;
        cx!.fillStyle = c;
        cx!.beginPath(); cx!.arc(x, y, (on ? 8 : mine ? 5.5 : 3.5) * s, 0, 7); cx!.fill();
        if (on) { cx!.strokeStyle = c; cx!.lineWidth = 1.5; cx!.beginPath(); cx!.arc(x, y, 15 * s, 0, 7); cx!.stroke(); }
        // only the chosen kind is labelled, so names never pile up; a phone has room for two at most
        if (names === "all" ? !on && !(mine && z < 0.6) : !names.includes(i)) return;
        const left = x > W * 0.58; // labels on the right half grow leftward, so none get cut off
        cx!.font = `${on ? 600 : 500} ${on ? 17 : clamp(11 + 3.5 * s, 13, 16)}px ${font}`;
        cx!.textAlign = left ? "right" : "left";
        const tx = x + (left ? -1 : 1) * (on ? 22 : 12) * s, tw = cx!.measureText(name).width;
        cx!.fillStyle = paper + "E6"; cx!.fillRect(left ? tx - tw - 5 : tx - 5, y - 10, tw + 10, 22); // backing, so a name stays readable over lines
        cx!.fillStyle = COLORS[3]; cx!.fillText(name, tx, y + 5);
      });
      cx!.globalAlpha = 1;
    }

    const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; cv.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      ry += dx * 0.008; rx = clamp(rx + dy * 0.006, -1, 1);
      drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
      draw();
    };
    const up = (e: PointerEvent) => {
      if (drag && drag.moved < 6) { // a click, not a drag: pick the nearest tool
        const b = cv.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top;
        let best = -1, bd = 40 * 40;
        proj.forEach(([x, y], i) => { const d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd) { bd = d; best = i; } });
        if (best >= 0) pick(best);
      } else if (drag) award("spin");
      drag = null;
    };
    // a finger that scrolls the page takes the pointer away: let go, or the map stops spinning
    const cancel = () => { drag = null; };
    const resize = () => { size(); draw(); };

    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", cancel);
    addEventListener("resize", resize);
    phone.addEventListener("change", draw);
    const io = new IntersectionObserver((es) => { seen = es[0].isIntersecting; });
    io.observe(cv);
    redraw.current = draw;
    resize();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const loop = () => {
        if (seen && !drag && !document.hidden) { ry += 0.0028; draw(); }
        frame = requestAnimationFrame(loop);
      };
      loop();
    }
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      phone.removeEventListener("change", draw);
      removeEventListener("resize", resize);
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", cancel);
      redraw.current = () => {};
    };
  }, [award]);

  const [name, , note] = TOOLS[sel];
  return (
    <div className="orbit">
      <canvas id="orb" ref={canvas} aria-hidden="true" />
      <div className="side">
        <h3 id="tool-name">{name}</h3>
        <p id="tool-note" aria-live="polite">{note}</p>
        <div id="tool-chips">
          {tools.groups.map((group, gi) => (
            <div className="grp" key={group}>
              <h4>
                <i style={{ "--c": `var(${VARS[gi]})` } as React.CSSProperties} />
                {group}
              </h4>
              <div className="chips tight">
                {TOOLS.map((t, i) =>
                  t[1] === gi ? (
                    <button type="button" key={t[0]} aria-pressed={i === sel} onClick={() => pick(i)}>
                      {t[0]}
                    </button>
                  ) : null,
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
