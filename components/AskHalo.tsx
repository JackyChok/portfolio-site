"use client";

import { useEffect, useRef } from "react";
import { useQuest } from "@/components/quest";
import { ask } from "@/content/ask";
import { site } from "@/content/site";
import "@/styles/ask.css";

// Three written questions; the written answer types itself into the thread.
export default function AskHalo() {
  const thread = useRef<HTMLDivElement>(null);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const { award } = useQuest();

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const pick = ({ q, a }: (typeof ask)[number]) => {
    const add = (cls: string, text: string) => {
      const p = document.createElement("p");
      p.className = cls;
      p.textContent = text;
      thread.current!.append(p);
      return p;
    };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    add("msg q", q);
    award("ask");
    if (still) return void add("msg a", a);
    add("sr", a); // screen readers get the whole answer once, not the typing
    const out = add("msg a", "");
    out.setAttribute("aria-hidden", "true");
    let n = 0;
    (function type() {
      out.textContent = a.slice(0, (n += 2));
      if (n >= a.length) return;
      const t = setTimeout(() => {
        timers.current.delete(t);
        type();
      }, 16);
      timers.current.add(t);
    })();
  };

  return (
    <section className="block split" id="ask">
      <div className="head">
        <h2>{site.ask.heading}</h2>
        <p className="lede">{site.ask.lede}</p>
      </div>
      <div className="chat">
        <div className="thread" id="thread" aria-live="polite" ref={thread} data-empty={site.ask.empty} />
        <div className="chips" id="chips">
          {ask.map((item) => (
            <button type="button" key={item.q} onClick={() => pick(item)}>
              {item.q}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
