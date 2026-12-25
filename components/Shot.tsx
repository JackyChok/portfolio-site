"use client";

import { useRef } from "react";

type Props = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: React.ReactNode;
  href: string;
  linkLabel: string;
  zoom?: { closeLabel: string }; // press the picture to see it full size; without it the picture is a link
  style?: React.CSSProperties;
};

export default function Shot({ src, width, height, alt, caption, href, linkLabel, zoom, style }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  // a plain img keeps the preview's CSS working unchanged
  // eslint-disable-next-line @next/next/no-img-element
  const img = <img src={`/${src}`} width={width} height={height} loading="lazy" alt={alt} />;

  return (
    <figure className="shot" style={style}>
      {zoom ? (
        <>
          <button className="zoom-open" type="button" aria-haspopup="dialog" onClick={() => dialog.current!.showModal()}>
            {img}
          </button>
          <dialog className="zoom" ref={dialog} aria-label={alt} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
            <div>
              <form method="dialog">
                <button className="btn ghost">{zoom.closeLabel}</button>
              </form>
              {img}
            </div>
          </dialog>
        </>
      ) : (
        <a href={href}>{img}</a>
      )}
      <figcaption>
        <span>{caption}</span>
        <a href={href}>{linkLabel}</a>
      </figcaption>
    </figure>
  );
}
