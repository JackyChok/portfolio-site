import ToolsOrb from "@/components/ToolsOrb";
import { tools } from "@/content/tools";
import "@/styles/tools.css";

export default function Tools() {
  return (
    <section className="block" id="tools">
      <h2>{tools.heading}</h2>
      <p className="lede">{tools.lede}</p>
      <ToolsOrb />
    </section>
  );
}
