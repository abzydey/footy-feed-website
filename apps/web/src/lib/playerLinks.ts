import { useEffect, useState } from "react";

import { api } from "./api";

// Links player names the app only has as text (team lists) to their player
// pages. Same name normalising as the API's playerNameKey.
export const playerNameKey = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’‘`.]/g, "")
    .replace(/[^a-z]+/g, " ")
    .trim();

let loaded: Record<string, string> | null = null;
let loading: Promise<Record<string, string>> | null = null;

function load(): Promise<Record<string, string>> {
  if (loaded) return Promise.resolve(loaded);
  loading ??= api
    .playerSlugs()
    .then((m) => (loaded = m))
    .catch(() => {
      loading = null;
      return {};
    });
  return loading;
}

// Returns slugFor(name): the player page slug, or null.
export function usePlayerSlugs(): (name: string) => string | null {
  const [map, setMap] = useState<Record<string, string> | null>(loaded);
  useEffect(() => {
    if (!map) load().then(setMap);
  }, [map]);
  return (name) => (map ? map[playerNameKey(name)] ?? null : null);
}
