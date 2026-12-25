import DetectorChart from "@/components/DetectorChart";
import Dice from "@/components/Dice";
import Shot from "@/components/Shot";
import { projects } from "@/content/projects";
import "@/styles/projects.css";

// one per entry in languages.items, in order
const COLOURS = ["var(--teal)", "var(--violet)", "var(--amber)", "var(--ink)", "rgba(var(--ink-rgb),.22)"];
const colour = (i: number) => ({ "--c": COLOURS[i] }) as React.CSSProperties;

export default function Projects() {
  const { matcher, duo, detector, shots, learning, started, diceLabel, languages } = projects;
  const { shot } = matcher;
  return (
    <section className="block" id="projects">
      <h2>{projects.heading}</h2>
      <p className="lede">{projects.lede}</p>

      <article className="tile feat">
        <div>
          <p>{matcher.meta}</p>
          <h3>{matcher.title}</h3>
          <p>{matcher.text}</p>
          <a className="btn ghost" href={matcher.link.href}>
            {matcher.link.label}
          </a>
        </div>
        <ol className="flow" aria-label={matcher.flowLabel}>
          {matcher.flow.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </article>
      <Shot
        src={shot.src}
        width={shot.width}
        height={shot.height}
        alt={shot.alt}
        caption={
          <>
            <b>{shot.title}</b>
            <small>{shot.caption}</small>
          </>
        }
        href={shot.link.href}
        linkLabel={shot.link.label}
        zoom={{ closeLabel: shot.closeLabel! }}
        style={{ marginTop: 14 }}
      />

      <div className="duo">
        {duo.map((card) => (
          <article className="tile" key={card.title}>
            <p>{card.meta}</p>
            <h3>{card.title}</h3>
            <p>{card.text}</p>
            <a className="btn ghost" href={card.link.href}>
              {card.link.label}
            </a>
          </article>
        ))}
      </div>

      <article className="tile det">
        <div>
          <p>{detector.meta}</p>
          <h3>{detector.title}</h3>
          <p>{detector.text}</p>
        </div>
        <DetectorChart />
      </article>

      <div className="shots">
        {shots.map((s) => (
          <Shot
            key={s.src}
            src={s.src}
            width={s.width}
            height={s.height}
            alt={s.alt}
            caption={
              <>
                <b>{s.title}</b>
                <small>{s.caption}</small>
              </>
            }
            href={s.link.href}
            linkLabel={s.link.label}
          />
        ))}
      </div>

      <div className="pair">
        {[learning, started].map((list) => (
          <div key={list.heading}>
            <h3>{list.heading}</h3>
            <ul className="rows">
              {list.rows.map((row) => (
                <li key={row.name}>
                  <span>
                    <a href={row.href}>{row.name}</a>
                    <small>{row.note}</small>
                  </span>
                  <span>
                    {row.lang}
                    {row.demo && <a href={row.demo.href}>{row.demo.label}</a>}
                    {row.dice && <Dice label={diceLabel} />}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="langs">
        <h3>{languages.heading}</h3>
        <div className="bar" role="img" aria-label={languages.barLabel}>
          {languages.items.map((item, i) => (
            <i key={item.label} style={{ flex: item.share, ...colour(i) }} />
          ))}
        </div>
        <ul className="keys">
          {languages.items.map((item, i) => (
            <li key={item.label}>
              <i style={colour(i)} />
              {item.label}
            </li>
          ))}
        </ul>
        <p className="small" style={{ margin: 0 }}>
          {languages.note}
        </p>
      </div>
    </section>
  );
}
