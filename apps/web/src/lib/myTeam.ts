import { useEffect, useState } from "react";

import { Team } from "./api";

// "My club": the club Home opens with. Kept on this device only (no account),
// with enough of the club saved to draw its card before anything loads.
export type MyTeam = Pick<Team, "id" | "slug" | "name" | "shortName" | "primaryColor">;

const KEY = "fs-my-team";
const CHANGED = "fullset:my-team";

export function getMyTeam(): MyTeam | null {
  try {
    const t = JSON.parse(localStorage.getItem(KEY) ?? "null") as MyTeam | null;
    // Saved before the Eels' blue was matched to their logo (24 Dec 2026).
    if (t?.primaryColor === "#006EB5") t.primaryColor = "#043674";
    return t?.slug && t.name && t.shortName ? t : null;
  } catch {
    return null;
  }
}

export function setMyTeam(team: MyTeam | null): void {
  try {
    if (team) {
      const { id, slug, name, shortName, primaryColor } = team;
      localStorage.setItem(KEY, JSON.stringify({ id, slug, name, shortName, primaryColor }));
    } else localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the choice just isn't remembered.
  }
  window.dispatchEvent(new CustomEvent(CHANGED, { detail: team }));
}

export function useMyTeam(): MyTeam | null {
  const [team, setTeam] = useState(getMyTeam);
  useEffect(() => {
    const onChange = (e: Event) => setTeam((e as CustomEvent<MyTeam | null>).detail);
    window.addEventListener(CHANGED, onChange);
    return () => window.removeEventListener(CHANGED, onChange);
  }, []);
  return team;
}

// Whether "Who's your team?" has been shown on this device.
const SEEN = "fs-welcomed";
export const markWelcomed = () => {
  try {
    localStorage.setItem(SEEN, "1");
  } catch {
    // Storage blocked: it may show again next time.
  }
};
export const wasWelcomed = () => {
  try {
    return localStorage.getItem(SEEN) !== null;
  } catch {
    return true;
  }
};
