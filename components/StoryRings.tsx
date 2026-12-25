"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useQuest } from "@/components/quest";
import StoryDialog, { cover } from "@/components/StoryDialog";
import { site } from "@/content/site";
import { thumb, type stories } from "@/lib/posts";
import "@/styles/story.css";

// The <li>s of the hero's ring list; the story dialog goes to <body>, outside the list.
export default function StoryRings({ albums, total }: { albums: ReturnType<typeof stories>; total: number }) {
  const [open, setOpen] = useState<number | null>(null);
  const { award } = useQuest();

  return (
    <>
      {albums.map(({ album, slides }, i) => (
        <li key={album}>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => {
              award("story");
              setOpen(i);
            }}
          >
            <span className="ring">
              <i style={cover(thumb(slides[0].photo))} />
            </span>
            {album}
          </button>
        </li>
      ))}
      <li>
        <a href="#gallery">
          <span className="ring">
            <b>{total}</b>
          </span>
          {site.stories.all}
        </a>
      </li>
      {open !== null && createPortal(<StoryDialog albums={albums} start={open} onClose={() => setOpen(null)} />, document.body)}
    </>
  );
}
