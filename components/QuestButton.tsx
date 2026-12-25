"use client";

import { useQuest } from "@/components/quest";
import { BADGES, progressLabel } from "@/lib/quest";
import "@/styles/quest.css";

// The counter in the top bar.
export default function QuestButton() {
  const { found, active } = useQuest();
  return (
    <button className={found.size === active.length ? "quest-btn all" : "quest-btn"} id="quest-btn" type="button" popoverTarget="quest">
      {progressLabel(found.size, active.length)}
    </button>
  );
}

// The list the counter opens.
export function QuestList() {
  const { found, active } = useQuest();
  return (
    <div id="quest" popover="auto">
      <h3>Things to find</h3>
      <p className="small" style={{ margin: 0 }}>
        {active.length} small things on this page do something when you play with them.
      </p>
      <ul id="quest-list">
        {active.map((k) => (
          <li key={k} className={found.has(k) ? "got" : ""}>
            <i />
            <span>
              <b>
                {BADGES[k].title}
                {found.has(k) && <em>Found</em>}
              </b>
              {BADGES[k].hint}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
