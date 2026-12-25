"use client";

import { useEffect, useRef } from "react";

// Kuala Lumpur time and date. Filled after mount so the server and browser markup match.
export default function Clock() {
  const clock = useRef<HTMLDivElement>(null);
  const day = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const tz = { timeZone: "Asia/Kuala_Lumpur" };
      clock.current!.textContent = now.toLocaleTimeString("en-GB", { ...tz, hour: "2-digit", minute: "2-digit" });
      day.current!.textContent = now.toLocaleDateString("en-GB", { ...tz, weekday: "long", day: "numeric", month: "long" });
    };
    tick();
    const timer = setInterval(tick, 20000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <div className="clock" id="clock" ref={clock}>
        --:--
      </div>
      <p id="day" ref={day} />
    </>
  );
}
