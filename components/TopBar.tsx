"use client";

import { useEffect } from "react";
import ThemeSwitch from "@/components/ThemeSwitch";
import { site } from "@/content/site";
import "@/styles/top.css";

export default function TopBar({ quest }: { quest?: React.ReactNode }) {
  // body.scrolled gives the bar its background once the page has moved
  useEffect(() => {
    const onScroll = () => document.body.classList.toggle("scrolled", scrollY > 40);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      removeEventListener("scroll", onScroll);
      document.body.classList.remove("scrolled");
    };
  }, []);

  return (
    <header className="top">
      <a className="mark" href="#top">
        {site.name}
      </a>
      <nav aria-label={site.navLabel}>
        {site.nav.map(({ href, label }) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </nav>
      {quest}
      <ThemeSwitch />
    </header>
  );
}
