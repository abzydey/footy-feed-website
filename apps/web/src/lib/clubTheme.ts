import { useEffect, useState } from "react";

import { getMyTeam, MyTeam, useMyTeam } from "./myTeam";

// The site in your club's colours: once a club is picked, links, buttons and
// highlights take its accent colour and the glow at the top of every page
// takes its colours. The logo and club posters are untouched, and with no club
// it's Full Set Purple. The colour variables are read in index.css.
//
// Two accents per club because each has to stay readable: `dark` as small
// text on navy, `light` as small text on white (4.5:1 or better; checked by
// scripts/check-club-theme.mjs). Picked by hand from the club's own colours,
// lightened or deepened where the true shade can't be read.
export const CLUB_ACCENTS: Record<string, { dark: string; light: string; glow: [string, string] }> = {
  broncos: { dark: "#FABF16", light: "#7A2350", glow: ["#8E2A5E", "#FABF16"] },
  raiders: { dark: "#5CCB4B", light: "#1F7A12", glow: ["#36AF24", "#FFFFFF"] },
  bulldogs: { dark: "#8D9BFF", light: "#1A1ED5", glow: ["#2B34FF", "#FFFFFF"] },
  sharks: { dark: "#6FD0EF", light: "#0B6A8C", glow: ["#6FD0EF", "#FFFFFF"] },
  titans: { dark: "#35BDF5", light: "#006D99", glow: ["#00A4E2", "#FFD02F"] },
  "sea-eagles": { dark: "#E892B7", light: "#741B47", glow: ["#A02A66", "#FFFFFF"] },
  storm: { dark: "#F9B019", light: "#5A129F", glow: ["#6A14C2", "#F9B019"] },
  warriors: { dark: "#43BE7E", light: "#0D249F", glow: ["#1F3FE0", "#008643"] },
  knights: { dark: "#FF7D6F", light: "#0254A6", glow: ["#0A6CD0", "#EE3524"] },
  cowboys: { dark: "#FFDD02", light: "#1A4C94", glow: ["#1E5FC0", "#FFDD02"] },
  "png-chiefs": { dark: "#FAAC1A", light: "#B23A12", glow: ["#F05A25", "#FAAC1A"] },
  eels: { dark: "#FFD326", light: "#0063A5", glow: ["#0A86DA", "#FFD326"] },
  panthers: { dark: "#E8D148", light: "#A92827", glow: ["#BB302F", "#2C9C29"] },
  "perth-bears": { dark: "#FF7A90", light: "#C80026", glow: ["#E4002B", "#E4002B"] },
  rabbitohs: { dark: "#3FC76C", light: "#0F7A30", glow: ["#15943B", "#FD2500"] },
  dragons: { dark: "#FF7F8E", light: "#C00F2B", glow: ["#C8102E", "#FFFFFF"] },
  roosters: { dark: "#FF7F80", light: "#C2181B", glow: ["#1D5FA8", "#E82C2E"] },
  dolphins: { dark: "#E5CC7A", light: "#C50F18", glow: ["#FC141D", "#E5CC7A"] },
  "wests-tigers": { dark: "#FF9142", light: "#A84700", glow: ["#F6730B", "#F6730B"] },
};

const VARS_KEY = "fs-club-vars"; // ready-made, for index.html to set before first paint
const OFF_KEY = "fs-club-theme"; // "off" = the owner of the phone prefers purple

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (hex: string, to: number, amount: number) => rgb(hex).map((c) => Math.round(c + (to - c) * amount)).join(" ");
const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
// Text on a solid accent fill: navy on gold, white on maroon.
const textOn = (hex: string) => (luminance(hex) > 0.3 ? "11 21 51" : "255 255 255");

function varsFor(slug: string): Record<string, string> | null {
  const a = CLUB_ACCENTS[slug];
  if (!a) return null;
  return {
    "--accent-dark": rgb(a.dark).join(" "),
    "--accent-dark-hover": mix(a.dark, 255, 0.25),
    "--on-accent-dark": textOn(a.dark),
    "--accent-light": rgb(a.light).join(" "),
    "--accent-light-hover": mix(a.light, 0, 0.18),
    "--on-accent-light": textOn(a.light),
    "--glow-1": rgb(a.glow[0]).join(" "),
    "--glow-2": rgb(a.glow[1]).join(" "),
    "--glow-2-on": "1",
    "--glow-strength": "0.42",
  };
}
const ALL_VARS = Object.keys(varsFor("eels")!);

export function clubThemeOn(): boolean {
  try {
    return localStorage.getItem(OFF_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setClubThemeOn(on: boolean): void {
  try {
    if (on) localStorage.removeItem(OFF_KEY);
    else localStorage.setItem(OFF_KEY, "off");
  } catch {
    // Storage blocked: lasts for this visit.
  }
  applyClubTheme(on ? getMyTeam()?.slug : null);
  window.dispatchEvent(new CustomEvent(SWITCHED, { detail: on }));
}

const SWITCHED = "fullset:club-theme";

// The club whose colours are on right now, if any.
export function useClubTheme(): MyTeam | null {
  const team = useMyTeam();
  const [on, setOn] = useState(clubThemeOn);
  useEffect(() => {
    const change = (e: Event) => setOn((e as CustomEvent<boolean>).detail);
    window.addEventListener(SWITCHED, change);
    return () => window.removeEventListener(SWITCHED, change);
  }, []);
  return on ? team : null;
}

export function applyClubTheme(slug: string | null | undefined): void {
  const vars = slug ? varsFor(slug) : null;
  const style = document.documentElement.style;
  for (const name of ALL_VARS) vars ? style.setProperty(name, vars[name]) : style.removeProperty(name);
  try {
    if (vars) localStorage.setItem(VARS_KEY, JSON.stringify(vars));
    else localStorage.removeItem(VARS_KEY);
  } catch {
    // Storage blocked: set again once the app starts.
  }
}

// Started once in main.tsx: applies the saved club, then follows changes.
export function watchClubTheme(): void {
  const sync = () => applyClubTheme(clubThemeOn() ? getMyTeam()?.slug : null);
  sync();
  window.addEventListener("fullset:my-team", sync);
}
