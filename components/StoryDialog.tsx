"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import type { stories } from "@/lib/posts";

type Props = { albums: ReturnType<typeof stories>; start: number; onClose(): void };

// the picture as the CSS background of a ring or a slide, dark while it loads
export const cover = (photo: string) => ({ "--g": `url("${photo}") center / cover #050b1f` }) as React.CSSProperties;

// Full-screen story viewer. Mounted while open; the bar's animation ending moves to the next slide.
export default function StoryDialog({ albums, start, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  // shown counts every change, so the bars restart even when the slide stays the same
  const [{ a, s, shown }, setAt] = useState({ a: start, s: 0, shown: 0 });
  const { album, slides } = albums[a];
  const words = site.stories;

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  const close = () => dialog.current!.close();
  const step = (d: number) => {
    let next = { a, s: s + d, shown: shown + 1 };
    if (next.s < 0) next = a === 0 ? { ...next, s: 0 } : { ...next, a: a - 1, s: albums[a - 1].slides.length - 1 };
    else if (next.s >= slides.length) {
      if (a === albums.length - 1) return close();
      next = { ...next, a: a + 1, s: 0 };
    }
    setAt(next);
  };

  return (
    <dialog
      id="story"
      ref={dialog}
      aria-label={words.dialogLabel}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <div className="card" id="card" style={cover(slides[s].photo)}>
        {/* Filling the tall card would crop a wide photo to a third and stretch a small one until it blurs: those are shown whole, no larger than their real size, over their own blur. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={slides[s].photo}
          src={slides[s].photo}
          alt=""
          onLoad={({ currentTarget: i }) => i.classList.toggle("whole", i.naturalWidth > i.naturalHeight || i.naturalWidth < i.clientWidth || i.naturalHeight < i.clientHeight)}
        />
        <div className="bars" id="bars" key={shown} onAnimationEnd={() => step(1)}>
          {slides.map((_, k) => (
            <i key={k} className={k < s ? "done" : k === s ? "now" : ""}>
              <b />
            </i>
          ))}
        </div>
        <header>
          <strong id="st-title">{album}</strong>
          <button type="button" id="st-close" aria-label={words.close} onClick={close}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M3 3l12 12M15 3L3 15" />
            </svg>
          </button>
        </header>
        <p className="cap" id="st-cap">
          {slides[s].text}
        </p>
        <button type="button" className="tap prev" id="st-prev" aria-label={words.previous} onClick={() => step(-1)} />
        <button type="button" className="tap next" id="st-next" aria-label={words.next} onClick={() => step(1)} />
      </div>
    </dialog>
  );
}
