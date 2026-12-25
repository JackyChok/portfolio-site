import { detect } from "@/content/detect";
import { projects } from "@/content/projects";

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));

// Accuracy per detector, one dot for each of the 13 variants.
export default function DetectorChart() {
  const { axis, rowLabel, rangeLabel, dotLabel } = projects.detector;
  return (
    <div id="strips">
      {detect.map(([name, variants]) => {
        const lo = Math.round(Math.min(...variants));
        const hi = Math.round(Math.max(...variants));
        return (
          <div className="strip" key={name}>
            <b>{name}</b>
            <span className="track" role="img" aria-label={fill(rowLabel, { name, lo, hi })}>
              {variants.map((v, i) => (
                <i key={i} style={{ left: `${v}%` }} title={fill(dotLabel, { n: i + 1, v })} />
              ))}
            </span>
            <span>{fill(rangeLabel, { lo, hi })}</span>
          </div>
        );
      })}
      <div className="strip axis" aria-hidden="true">
        <b />
        <span className="track">
          {axis.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </span>
        <span />
      </div>
    </div>
  );
}
