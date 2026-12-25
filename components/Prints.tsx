"use client";

import { useEffect, useRef, useState } from "react";
import { useQuest } from "@/components/quest";

const TILTS = [-2.5, 1.5, -1, 2, -1.5, 2.5]; // degrees, repeating

type Props = { prints: { src: string; text: string }[]; note: string; tidy: string };

// Photo prints: pick one up and move it.
export default function Prints({ prints, note, tidy }: Props) {
  const photos = useRef<HTMLDivElement>(null);
  const [moved, setMoved] = useState(false);
  const { award } = useQuest();

  useEffect(() => {
    const box = photos.current!;
    const off = new AbortController();
    const { signal } = off;
    let zi = 1;
    let touch = false; // from pointerdown: Safari's click does not say what made it
    box.addEventListener(
      "pointerdown",
      (e) => {
        touch = e.pointerType === "touch";
        const f = (e.target as Element).closest("figure");
        if (!f || touch) return; // touch keeps scrolling the page; a tap tilts instead
        e.preventDefault();
        f.setPointerCapture(e.pointerId);
        f.classList.add("held");
        f.style.zIndex = String(++zi);
        const ox = e.clientX - Number(f.dataset.x || 0);
        const oy = e.clientY - Number(f.dataset.y || 0);
        let dragged = false;
        const mv = (ev: PointerEvent) => {
          dragged = true;
          f.dataset.x = String(ev.clientX - ox);
          f.dataset.y = String(ev.clientY - oy);
          f.style.translate = `${f.dataset.x}px ${f.dataset.y}px`;
        };
        const up = () => {
          f.removeEventListener("pointermove", mv);
          f.removeEventListener("pointerup", up);
          f.removeEventListener("pointercancel", up);
          f.classList.remove("held");
          if (dragged) {
            setMoved(true);
            award("desk");
          }
        };
        f.addEventListener("pointermove", mv, { signal });
        f.addEventListener("pointerup", up, { signal });
        f.addEventListener("pointercancel", up, { signal });
      },
      { signal },
    );
    box.addEventListener(
      "click",
      (e) => {
        const f = (e.target as Element).closest("figure");
        if (!f || !touch) return;
        f.style.setProperty("--r", (Math.random() * 12 - 6).toFixed(1) + "deg");
        award("desk");
      },
      { signal },
    );
    return () => off.abort();
  }, [award]);

  const putBack = () => {
    photos.current!.querySelectorAll("figure").forEach((f) => {
      f.style.translate = "";
      delete f.dataset.x;
      delete f.dataset.y;
    });
    setMoved(false);
  };

  return (
    <div>
      <div className="photos" id="photos" ref={photos}>
        {prints.map((p, i) => (
          <figure key={p.src} style={{ "--r": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}>
            {/* a plain img keeps the preview's CSS; the caption under it is its description */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt="" loading="lazy" draggable={false} />
            <figcaption>{p.text}</figcaption>
          </figure>
        ))}
      </div>
      <div className="under">
        <p className="small">{note}</p>
        <button className="btn ghost" id="tidy" type="button" hidden={!moved} onClick={putBack}>
          {tidy}
        </button>
      </div>
    </div>
  );
}
