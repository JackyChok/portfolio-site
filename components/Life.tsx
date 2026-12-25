import Prints from "@/components/Prints";
import { life } from "@/content/life";
import { posts } from "@/content/posts";
import { prints } from "@/lib/posts";
import "@/styles/life.css";

const published = (kind: "book" | "training") => posts.filter((p) => p.published && p.kind === kind).sort((a, b) => b.date.localeCompare(a.date));
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function Life() {
  const { training, reading, learning } = life;
  const photos = prints(posts);
  const books = published("book");
  return (
    <section className="block" id="life">
      <h2>{life.heading}</h2>
      <p className="lede">{life.lede}</p>
      <div className="life">
        {photos.length > 0 && <Prints prints={photos} note={life.prints.note} tidy={life.prints.tidy} />}
        <div className="stack3">
          <div>
            <h3>{training.heading}</h3>
            <ul className="rows">
              {training.rows.map(([name, note]) => (
                <li key={name}>
                  <span>{name}</span>
                  <span>{note}</span>
                </li>
              ))}
              {published("training").map((p) => (
                <li key={p.date + p.text}>
                  <span>{p.text}</span>
                  <span>{day(p.date)}</span>
                </li>
              ))}
            </ul>
          </div>
          {books.length > 0 && (
            <div>
              <h3>{reading.heading}</h3>
              <ul className="rows">
                {books.map((b) => (
                  <li key={b.date + b.text}>
                    <span>{b.text}</span>
                    <span>{day(b.date)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h3>{learning.heading}</h3>
            <ul className="rows">
              {learning.rows.map(([name, note]) => (
                <li key={name}>
                  <span>{name}</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
