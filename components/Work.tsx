import FailureSim from "@/components/FailureSim";
import LiloDiagram from "@/components/LiloDiagram";
import StackDiagrams from "@/components/StackDiagrams";
import { work } from "@/content/work";
import "@/styles/work.css";

export default function Work() {
  const { coffeespace } = work;
  return (
    <section className="block" id="work">
      <h2>{work.heading}</h2>
      <p className="lede">{work.lede}</p>

      <article className="tile feat" style={{ marginBottom: 14 }}>
        <div>
          <p>{coffeespace.meta}</p>
          <h3>{coffeespace.title}</h3>
          <p>{coffeespace.text}</p>
        </div>
        <ol className="flow" aria-label={coffeespace.flowLabel}>
          {coffeespace.flow.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </article>

      <LiloDiagram />
      <FailureSim />

      <div className="notes">
        {work.notes.map((note) => (
          <article key={note.title}>
            <h3>{note.title}</h3>
            <p>{note.text}</p>
          </article>
        ))}
      </div>
      <StackDiagrams />
    </section>
  );
}
