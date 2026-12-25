import { about } from "@/content/about";
import "@/styles/about.css";

export default function About() {
  const { heading, text, photo } = about;
  return (
    <section className="block split about" id="about">
      <div className="head">
        <h2>{heading}</h2>
        {photo && (
          // a plain img, like the other pictures on the page
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/${photo.src}`} width={photo.width} height={photo.height} alt={photo.alt} />
        )}
      </div>
      <div>
        {text.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </section>
  );
}
