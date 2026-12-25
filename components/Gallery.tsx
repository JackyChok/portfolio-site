"use client";

import { useRef, useState } from "react";
import { life } from "@/content/life";
import { thumb } from "@/lib/posts";
import "@/styles/gallery.css";

type Picture = { photo: string; text: string; album: string };

const FIRST = 12; // tiles before "Show all": whole rows at 3, 4 and 6 across
const TILTS = [-1.6, 1.1, -0.6, 1.7, -1.1, 0.5]; // degrees a print leans on the wall, repeating
type View = keyof typeof life.gallery.views;

const Icon = ({ d }: { d: string }) => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

// Every photo: a stack per album to pick from, the small copies laid out as a wall of prints, a grid or a film strip (the same list, styled three ways), and a viewer that shows one at its real size.
export default function Gallery({ pictures }: { pictures: Picture[] }) {
  const words = life.gallery;
  const dialog = useRef<HTMLDialogElement>(null);
  const [album, setAlbum] = useState(""); // "" is every album
  const [all, setAll] = useState(false);
  const [view, setView] = useState<View>("wall");
  const [open, setOpen] = useState<number | null>(null);

  const of = (name: string) => (name ? pictures.filter((p) => p.album === name) : pictures);
  const shown = of(album);
  const at = shown[open ?? 0];
  const show = (i: number) => {
    setOpen(i);
    dialog.current!.showModal();
  };
  const step = (d: number) => setOpen((i) => ((i ?? 0) + d + shown.length) % shown.length);

  return (
    <section className="block" id="gallery">
      <h2>{words.heading}</h2>
      <p className="lede">{words.lede}</p>
      <ul className="shelf" aria-label={words.albumsLabel}>
        {["", ...new Set(pictures.map((p) => p.album))].map((name) => (
          <li key={name}>
            <button
              type="button"
              aria-pressed={album === name}
              onClick={() => {
                setAlbum(name);
                setAll(false);
              }}
            >
              <span className="pile" aria-hidden="true">
                {of(name)
                  .slice(0, 3)
                  .map((p) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={p.photo} src={thumb(p.photo)} alt="" loading="lazy" />
                  ))}
              </span>
              {name || words.all}
              <small>{of(name).length}</small>
            </button>
          </li>
        ))}
      </ul>
      <div className="seg" role="group" aria-label={words.viewsLabel}>
        {(Object.keys(words.views) as View[]).map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
            {words.views[v]}
          </button>
        ))}
      </div>
      {/* keyed by album and layout, so picking either deals the photos out again */}
      <ul className={`tiles ${view}`} key={album + view}>
        {(all ? shown : shown.slice(0, FIRST)).map((p, i) => (
          <li key={p.photo} style={{ "--i": Math.min(i, 17), "--r": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}>
            <button type="button" aria-haspopup="dialog" aria-label={p.text} onClick={() => show(i)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb(p.photo)} alt="" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
      <div className="more">
        {shown.length > FIRST && (
          <button className="btn ghost" id="more" type="button" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? words.fewer : words.more.replace("{n}", String(shown.length))}
          </button>
        )}
        <button className="btn ghost" type="button" aria-haspopup="dialog" onClick={() => show(Math.floor(Math.random() * shown.length))}>
          {words.surprise}
        </button>
      </div>
      <dialog
        id="photo"
        ref={dialog}
        aria-label={words.dialogLabel}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current!.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        <figure>
          {/* the full picture loads only once the viewer is open, and is never drawn larger than it is */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {open !== null && <img key={at.photo} src={at.photo} alt="" />}
          <figcaption>
            <strong>{at.text}</strong>
            <span>
              {at.album}, {words.count.replace("{i}", String((open ?? 0) + 1)).replace("{n}", String(shown.length))}
            </span>
          </figcaption>
          <button type="button" className="x" aria-label={words.close} onClick={() => dialog.current!.close()}>
            <Icon d="M3 3l12 12M15 3L3 15" />
          </button>
          <button type="button" className="prev" aria-label={words.previous} onClick={() => step(-1)}>
            <Icon d="M11 3L5 9l6 6" />
          </button>
          <button type="button" className="next" aria-label={words.next} onClick={() => step(1)}>
            <Icon d="M7 3l6 6-6 6" />
          </button>
        </figure>
      </dialog>
    </section>
  );
}
