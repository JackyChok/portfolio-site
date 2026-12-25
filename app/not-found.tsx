import Link from "next/link";
import { site } from "@/content/site";
import "@/styles/hero.css";

export default function NotFound() {
  return (
    <main className="hero" id="top">
      <h1 style={{ fontSize: "clamp(2.3rem,6vw,4.6rem)", whiteSpace: "normal" }}>{site.notFound.heading}</h1>
      <div className="actions">
        <Link className="btn solid" href="/">
          {site.notFound.link}
        </Link>
      </div>
    </main>
  );
}
