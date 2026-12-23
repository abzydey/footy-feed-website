import { teamColors } from "./teamBadge";

// Where each of the 13 lines up, as [x%, y%] of the field, attacking up the
// page. In team-list order: 1 fullback, 2 and 5 wings, 3 and 4 centres,
// 6 five-eighth, 7 halfback, 8 and 10 props, 9 hooker, 11 and 12 second row,
// 13 lock.
export const FIELD_SPOTS: [number, number][] = [
  [50, 89],
  [86, 73],
  [67, 61],
  [33, 61],
  [14, 73],
  [66, 44],
  [34, 44],
  [26, 9.5],
  [50, 9.5],
  [74, 9.5],
  [17, 27],
  [83, 27],
  [50, 27],
];

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// The club's shirt as a round marker on turf tinted with its colour.
export function markerColors(team: { slug: string; primaryColor: string | null }) {
  const [c1 = "#25346A", c2 = "#FFFFFF"] = teamColors(team);
  const base = [11, 21, 51];
  const turf = `rgb(${[1, 3, 5].map((i, k) => Math.round(base[k] + (parseInt(c1.slice(i, i + 2), 16) - base[k]) * 0.42)).join(" ")})`;
  return { fill: c1, ring: c2, text: luminance(c1) > 0.4 ? "#0B1533" : "#FFFFFF", turf };
}

export function surnameOf(name: string): string {
  const clean = name.replace(/\s*\(.*?\)\s*/g, " ").trim();
  const at = clean.indexOf(" ");
  return at < 0 ? clean : clean.slice(at + 1);
}
