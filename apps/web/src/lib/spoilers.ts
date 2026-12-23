import { useEffect, useState } from "react";

// "Hide scores on Home" (Alerts page), for fans who watch games later: Home
// shows a game without its score until they ask for it. This device only.
const KEY = "fs-hide-scores";
const CHANGED = "fullset:hide-scores";

const read = () => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};
export function setHideScores(on: boolean): void {
  try {
    if (on) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: lasts for this visit only.
  }
  window.dispatchEvent(new CustomEvent(CHANGED, { detail: on }));
}
export function useHideScores(): boolean {
  const [on, setOn] = useState(read);
  useEffect(() => {
    const sync = (e: Event) => setOn((e as CustomEvent<boolean>).detail);
    window.addEventListener(CHANGED, sync);
    return () => window.removeEventListener(CHANGED, sync);
  }, []);
  return on;
}

// Whether they've answered "Want live scores?", so Home asks only once.
const ASKED = "fs-score-ask";
export const wasAskedAboutScores = () => {
  try {
    return localStorage.getItem(ASKED) !== null;
  } catch {
    return true;
  }
};
export const markAskedAboutScores = () => {
  try {
    localStorage.setItem(ASKED, "1");
  } catch {
    // Storage blocked: never asked again anyway (see above).
  }
};
