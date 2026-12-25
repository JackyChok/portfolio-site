import Medal from "@/components/Medal";
import Trail from "@/components/Trail";
import { journey } from "@/content/journey";
import "@/styles/journey.css";

export default function Journey() {
  return (
    <section className="block split" id="journey">
      <div className="head">
        <h2>{journey.heading}</h2>
        <p className="lede">{journey.lede}</p>
      </div>
      <Trail>
        <ol className="trail">
          {journey.items.map(({ time, title, text, link, medal }) => (
            <li key={title}>
              <time>{time}</time>
              <div>
                {medal && <Medal {...medal} />}
                <h3>{title}</h3>
                <p>
                  {text}
                  {link && (
                    <>
                      {" "}
                      <a href={link.href}>{link.label}</a>
                    </>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Trail>
    </section>
  );
}
