import { useEffect, useState } from "react";

import { api, DataUpdated } from "../lib/api";

// "Updated 18 Dec, 12:33pm" in Sydney time: when the data on a page last
// changed, so fans can trust it's current.
export function updatedLabel(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-AU", { day: "numeric", month: "short", timeZone: "Australia/Sydney" });
  const time = d
    .toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Australia/Sydney" })
    .replace(/\s/g, "")
    .toLowerCase();
  return `Updated ${date}, ${time}`;
}

// Holds its line while loading, so the page below doesn't jump.
// The line under a data page's title: signings tracker, free agency list.
export default function LastUpdated({ kind, className = "" }: { kind: keyof DataUpdated; className?: string }) {
  const [iso, setIso] = useState<string | null>(null);
  useEffect(() => {
    api
      .getDataUpdated()
      .then((d) => setIso(d[kind]))
      .catch(() => {});
  }, [kind]);
  return <p className={`text-[12px] text-slate-500 ${className}`}>{iso ? updatedLabel(iso) : "\u00a0"}</p>;
}
