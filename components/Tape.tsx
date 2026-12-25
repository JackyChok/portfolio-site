import { site } from "@/content/site";
import "@/styles/hero.css";

export default function Tape() {
  return (
    <div className="tape" aria-hidden="true">
      {/* the words twice, so the -50% loop has no gap */}
      <div>
        {[...site.tape, ...site.tape].map((word, i) => (
          <span key={i}>{word}</span>
        ))}
      </div>
    </div>
  );
}
