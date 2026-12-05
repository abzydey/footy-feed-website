// Formatting shared by the squad tab, player pages and player search.

// $1,250,000 → "$1.25m", $750,000 → "$750k".
export function formatSalary(dollars: number): string {
  if (dollars >= 1_000_000) return `$${(dollars / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}m`;
  return `$${Math.round(dollars / 1000)}k`;
}

export const LIST_LABEL = { TOP_30: "Top 30", DEVELOPMENT: "Development" } as const;
