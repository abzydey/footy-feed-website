import list from "./graphs.json";
import { isNativeApp } from "./platform";
import { SITE_URL } from "./useDocumentMeta";

// Our own graphs and videos (/graphs). Add one with scripts/add-graph.mjs.
export interface Graph {
  slug: string;
  title: string;
  text: string;
  date: string; // 2026-12-24
  width: number;
  height: number;
  seconds?: number; // videos only
  source?: string;
  link?: string[]; // [path, label] of a page with more on it
}

export const GRAPHS = list as Graph[];
export const VIDEOS = GRAPHS.filter((g) => g.seconds);
export const STILLS = GRAPHS.filter((g) => !g.seconds);

// The app's build leaves these files out (codemagic.yaml), so it loads them
// from the site.
export const graphFile = (g: Graph, end: ".webp" | "-small.webp" | "-share.jpg" | ".mp4") =>
  `${isNativeApp ? SITE_URL : ""}/media/${g.slug}${end}`;

export const graphDate = (g: Graph) =>
  new Date(`${g.date}T00:00:00Z`).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const graphLength = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
