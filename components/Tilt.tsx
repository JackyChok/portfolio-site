"use client";

import { useEffect } from "react";

// Cards and prints lean toward the cursor. Attaches to what is on the page when it mounts.
export default function Tilt() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cleanups = [...document.querySelectorAll<HTMLElement>(".feat,.duo .tile,.bento .tile,#photos figure")].map((el) => {
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || el.classList.contains("held")) return;
        const r = el.getBoundingClientRect();
        const k = el.matches("figure") ? 14 : 5;
        el.style.setProperty("--ty", ((e.clientX - r.left) / r.width - 0.5) * k + "deg");
        el.style.setProperty("--tx", (0.5 - (e.clientY - r.top) / r.height) * k + "deg");
      };
      const leave = () => {
        el.style.setProperty("--tx", "0deg");
        el.style.setProperty("--ty", "0deg");
      };
      el.classList.add("tilt");
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.classList.remove("tilt");
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    });
    return () => cleanups.forEach((c) => c());
  }, []);
  return null;
}
