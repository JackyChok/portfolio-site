import Clock from "@/components/Clock";
import CountUp from "@/components/CountUp";
import { now } from "@/content/now";
import { getGrid } from "@/lib/github";
import "@/styles/now.css";

export default async function Now() {
  const grid = await getGrid();
  return (
    <section className="block" id="now">
      <h2>{now.heading}</h2>
      <p className="lede">{grid ? now.lede : now.ledeNoGithub}</p>
      <div className="bento">
        <div className="tile t-time">
          <p>{now.clock.label}</p>
          <Clock />
        </div>
        <div className="tile t-build">
          <p>{now.building.label}</p>
          <h3 style={{ fontSize: "1.5rem", margin: "8px 0" }}>{now.building.title}</h3>
          <p>{now.building.text}</p>
        </div>
        <div className="tile t-nums">
          <CountUp items={now.numbers} />
        </div>
        {grid && (
          <div className="tile t-git">
            <p>{now.github.label}</p>
            <div className="heat" aria-hidden="true">
              {grid.map((level, i) => (
                <i key={i} data-l={level} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
