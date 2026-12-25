"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { say } from "@/lib/halo";
import { BADGES, parseFound, type BadgeKey } from "@/lib/quest";
import { read, write } from "@/lib/storage";

// The stored string, kept in memory too so the game still works when storage is blocked.
let stored: string | null | undefined;
const listeners = new Set<() => void>();
const snapshot = () => (stored === undefined ? (stored = read("found")) : stored);
const serverSnapshot = () => null; // the server and the first client render show nothing found
function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => void listeners.delete(onChange);
}

type Quest = { found: ReadonlySet<BadgeKey>; active: BadgeKey[]; award(key: BadgeKey): void };
const QuestContext = createContext<Quest | null>(null);

export function QuestProvider({ active, children }: { active: BadgeKey[]; children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);

  const award = useCallback(
    (key: BadgeKey) => {
      const mine = parseFound(snapshot(), active);
      if (!active.includes(key) || mine.includes(key)) return;
      const saved = parseFound(read("found"), active); // another tab may have found more since
      const have = active.filter((k) => k !== key && (mine.includes(k) || saved.includes(k)));
      stored = JSON.stringify([...have, key]);
      write("found", stored);
      listeners.forEach((l) => l());
      const n = have.length + 1;
      if (n === active.length) say(`All ${n} found. You have seen more of this site than most people will.`, { ms: 7000 });
      else say(`Found: ${BADGES[key].title}. ${n} of ${active.length}.`);
    },
    [active],
  );

  const quest = useMemo(() => ({ found: new Set(parseFound(raw, active)), active, award }), [raw, active, award]);
  return <QuestContext.Provider value={quest}>{children}</QuestContext.Provider>;
}

export function useQuest(): Quest {
  const quest = useContext(QuestContext);
  if (!quest) throw new Error("useQuest needs a QuestProvider");
  return quest;
}
