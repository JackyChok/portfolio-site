"use client";

import { useEffect, useRef } from "react";
import { useQuest } from "@/components/quest";
import { say, type Line } from "@/lib/halo";
import { BADGES } from "@/lib/quest";
import "@/styles/halo.css";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// The little bot at the corner: it follows the pointer, speaks in a bubble, and can be poked or moved.
export default function Halo() {
  const buddyRef = useRef<HTMLDivElement>(null);
  const botRef = useRef<HTMLButtonElement>(null);
  const toastRef = useRef<HTMLParagraphElement>(null);
  const { found, active } = useQuest();
  const quest = useRef({ found, active });
  useEffect(() => {
    quest.current = { found, active };
  }, [found, active]);

  useEffect(() => {
    const buddy = buddyRef.current!;
    const bot = botRef.current!;
    const t = toastRef.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = matchMedia("(max-width: 860px)");
    const off = new AbortController();
    const signal = off.signal;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (fn: () => void, ms?: number) => {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
      return id;
    };
    const cancel = (id: ReturnType<typeof setTimeout>) => {
      clearTimeout(id);
      timers.delete(id);
    };

    if (!still)
      addEventListener(
        "pointermove",
        (e) => {
          const r = buddy.getBoundingClientRect();
          const dx = clamp((e.clientX - r.left - r.width / 2) / (innerWidth * 0.5), -1, 1);
          const dy = clamp((e.clientY - r.top - r.height * 0.4) / (innerHeight * 0.5), -1, 1);
          const st = buddy.style;
          st.setProperty("--ry", (dx * 30).toFixed(1));
          st.setProperty("--rx", (-dy * 20).toFixed(1));
          st.setProperty("--lx", dx.toFixed(2));
          st.setProperty("--ly", dy.toFixed(2));
        },
        { passive: true, signal },
      );

    // Nudge the bubble sideways so it never leaves the window. Offsets ignore `translate`, so a tucked Halo measures right.
    const fitBubble = () => {
      t.style.translate = "";
      const left = buddy.offsetLeft + t.offsetLeft;
      t.style.translate = Math.max(0, 8 - left) - Math.max(0, left + t.offsetWidth - innerWidth + 8) + "px 0";
    };

    const pulse = (cls: string, ms: number) => {
      buddy.classList.remove(cls);
      void buddy.offsetWidth; // restart the animation
      buddy.classList.add(cls);
      later(() => buddy.classList.remove(cls), ms);
    };

    let sayTimer: ReturnType<typeof setTimeout>;
    // The greeting is dropped if anything else is said first, so it never talks over a find or a hint.
    const hello = later(() => say(`Hi, I'm Halo, Jacky's bot. There are ${quest.current.active.length} things to find on this page.`, { ms: 5500 }), 1400);
    addEventListener(
      "halo:say",
      (e) => {
        const { text, ms = 3000, to, label = "Take me there" } = (e as CustomEvent<Line>).detail;
        cancel(hello);
        t.textContent = text;
        t.hidden = false;
        if (to) {
          const a = document.createElement("a");
          a.href = `#${to}`;
          a.textContent = label;
          t.append(a);
        }
        fitBubble();
        buddy.classList.remove("yay");
        void buddy.offsetWidth;
        buddy.classList.add("yay"); // restart the wave
        cancel(sayTimer);
        sayTimer = later(() => (t.hidden = true), phone.matches ? Math.min(ms, 3000) : ms);
      },
      { signal },
    );

    let tipAt = 0,
      pokes = 0,
      pokeTimer: ReturnType<typeof setTimeout>,
      grabbed = false,
      dragged = false,
      downAt = [0, 0],
      dropY = 0;

    // Centre Halo on a point, kept inside the window and below the top bar (170 leaves room for the bubble).
    const place = (x: number, y: number) => {
      const r = buddy.getBoundingClientRect();
      const l = clamp(x - r.width / 2, 4, innerWidth - r.width - 4);
      const top = clamp(y - r.height / 2, 170, innerHeight - r.height - 4);
      Object.assign(buddy.style, { left: l + "px", top: top + "px", right: "auto", bottom: "auto" });
      buddy.style.setProperty("--left", l + "px"); // how far a moved Halo has to slide to tuck away
      buddy.classList.toggle("flip", l + r.width / 2 < innerWidth / 2); // the bubble opens toward the middle of the page
      fitBubble();
    };

    bot.addEventListener(
      "click",
      () => {
        if (dragged) return;
        cancel(pokeTimer);
        pokeTimer = later(() => (pokes = 0), 1200);
        if (++pokes >= 4) {
          pokes = 0;
          pulse("giggle", 900);
          return say("Hey, that tickles.");
        }
        pulse("hop", 500);
        const { found, active } = quest.current;
        const tips = active
          .filter((k) => !found.has(k))
          .map((k) => ({ text: "Try this: " + BADGES[k].hint, to: BADGES[k].section, label: undefined as string | undefined }))
          .concat({ text: "Want to talk to Jacky?", to: "contact", label: "Get in touch" });
        const { text, to, label } = tips[tipAt++ % tips.length];
        say(text, { ms: 7000, to, label });
      },
      { signal },
    );

    bot.addEventListener(
      "pointerdown",
      (e) => {
        grabbed = true;
        dragged = false;
        downAt = [e.clientX, e.clientY];
        bot.setPointerCapture(e.pointerId);
      },
      { signal },
    );
    bot.addEventListener(
      "pointermove",
      (e) => {
        if (!grabbed || (!dragged && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 8)) return;
        dragged = true;
        buddy.classList.add("held", "moved");
        place(e.clientX, e.clientY);
      },
      { signal },
    );
    const drop = () => {
      if (!grabbed) return;
      grabbed = false;
      buddy.classList.remove("held");
      if (dragged) {
        dropY = scrollY;
        pulse("hop", 500);
        say("Nice spot. I'll go back when you scroll.");
      }
      later(() => (dragged = false)); // the click that ends a drag is skipped; a later key press is not
    };
    bot.addEventListener("pointerup", drop, { signal });
    bot.addEventListener("pointercancel", drop, { signal });

    let tuckTimer: ReturnType<typeof setTimeout>;
    addEventListener(
      "scroll",
      () => {
        // on phones, Halo slides out of the way while the page moves
        buddy.classList.add("tucked");
        cancel(tuckTimer);
        tuckTimer = later(() => buddy.classList.remove("tucked"), 400);

        // a dropped Halo glides back to its corner once you scroll on, so it never sits on what you read
        if (grabbed || !buddy.classList.contains("moved") || Math.abs(scrollY - dropY) < 250) return;
        const from = buddy.getBoundingClientRect();
        buddy.classList.remove("moved", "flip");
        ["left", "top", "right", "bottom", "--left"].forEach((k) => buddy.style.removeProperty(k));
        const to = buddy.getBoundingClientRect();
        fitBubble();
        if (!still && !phone.matches)
          buddy.animate([{ translate: `${from.left - to.left}px ${from.top - to.top}px` }, { translate: "0 0" }], {
            duration: 700,
            easing: "cubic-bezier(.3,.9,.3,1)",
          });
      },
      { passive: true, signal },
    );

    addEventListener(
      "resize",
      () => {
        if (!buddy.classList.contains("moved")) return;
        const r = buddy.getBoundingClientRect();
        place(r.left + r.width / 2, r.top + r.height / 2);
      },
      { signal },
    );

    return () => {
      off.abort();
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  return (
    <div className="buddy" id="buddy" ref={buddyRef}>
      <p className="say" id="toast" role="status" hidden ref={toastRef} />
      <button className="bot" type="button" aria-label="Halo. Press for a hint" ref={botRef}>
        <span className="torso" />
        <i className="arm l" />
        <i className="arm r" />
        <span className="bhead">
          {/* stacked slices fake a solid, rounded head */}
          {[8, 7, 6, 5, 4, 3, 2, 1].map((k) => (
            <i key={k} className="s" style={{ "--k": k } as React.CSSProperties} />
          ))}
          <i className="front" />
          <span className="face">
            <i className="eye l" />
            <i className="eye r" />
            <i className="mouth" />
          </span>
          <i className="ant" />
          <i className="halo" />
        </span>
      </button>
      <i className="ground" />
    </div>
  );
}
