import { useEffect, useState } from "react";

// When this fan was last here, for "since you were last here" on Home. A new
// visit starts after 8 hours away, and its list stays up for an hour of
// coming and going. This device only.
const KEY = "fs-visit";
const AWAY_MS = 8 * 3_600_000;
const SHOW_MS = 3_600_000;

interface Visit {
  last: number; // last seen
  since: number | null; // the time before that, when they'd been away
  started: number;
}

function touch(): number | null {
  const now = Date.now();
  let v: Visit | null = null;
  try {
    v = JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
  const next: Visit =
    v && typeof v.last === "number" ? (now - v.last > AWAY_MS ? { last: now, since: v.last, started: now } : { ...v, last: now }) : { last: now, since: null, started: now };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return null;
  }
  return next.since && now - next.started < SHOW_MS ? next.since : null;
}

export function useSinceLastVisit(): number | null {
  const [since, setSince] = useState(touch);
  useEffect(() => {
    // The app stays open in the background for days: coming back counts too.
    const onChange = () => {
      const s = touch();
      if (document.visibilityState === "visible") setSince(s);
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);
  return since;
}
