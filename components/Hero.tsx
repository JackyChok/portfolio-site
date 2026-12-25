import HeroLean from "@/components/HeroLean";
import ReaderSwitch from "@/components/ReaderSwitch";
import { site } from "@/content/site";
import "@/styles/hero.css";

export default function Hero({ rings }: { rings?: React.ReactNode }) {
  let i = 0; // staggers the letters across both rows
  return (
    <HeroLean>
      <h1 aria-label={site.name}>
        {site.name.split(" ").map((word) => (
          <span className="row" aria-hidden="true" key={word}>
            {[...word].map((letter) => (
              <span key={i} style={{ "--i": i++ } as React.CSSProperties}>
                {letter}
              </span>
            ))}
          </span>
        ))}
      </h1>
      <div className="intro">
        <ReaderSwitch>
          <div className="actions">
            {site.hero.actions.map(({ href, label }, n) => (
              <a key={href} className={n ? "btn ghost" : "btn solid"} href={href}>
                {label}
              </a>
            ))}
          </div>
        </ReaderSwitch>
        <p className="hint" id="hint">
          {site.hero.hint}
        </p>
      </div>
      {rings && (
        <ul className="stories" id="rings" aria-label={site.stories.listLabel}>
          {rings}
        </ul>
      )}
    </HeroLean>
  );
}
