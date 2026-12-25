import { useCallback, useEffect, useState } from "react";

import { api } from "./api";
import { isNativeApp, tapHaptic } from "./platform";
import { followTarget, getStoredFcmToken } from "./push";

// Which alerts this device has on: "TEAM:<id>" -> the follow's id on the
// server. One copy shared by every button, so a club's card on Home and its
// own page always agree. Saved on the device so buttons are right from the
// first paint, then checked against the server once per visit.
type TargetType = "TEAM" | "PLAYER" | "LEAGUE";
type Follows = Record<string, string>;

const KEY = "fs-follows";
const CHANGED = "fullset:follows";
let follows: Follows = read();
let checked = false;

function read(): Follows {
  try {
    return getStoredFcmToken() ? ((JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {}) as Follows) : {};
  } catch {
    return {};
  }
}

function save(next: Follows) {
  follows = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: right for this visit, checked again next time.
  }
  window.dispatchEvent(new Event(CHANGED));
}

function checkWithServer() {
  if (checked) return;
  checked = true;
  let token: string | null = null;
  try {
    token = getStoredFcmToken();
  } catch {
    return;
  }
  if (!token) return;
  const before = follows;
  api
    .myFollows(token)
    // Someone who tapped a button while this loaded keeps what they tapped.
    .then((rows) => follows === before && save(Object.fromEntries(rows.map((f) => [`${f.targetType}:${f.targetId}`, f.id]))))
    .catch(() => (checked = false));
}

// Everything this device follows, for the Alerts page.
export function useFollows(): Follows {
  const [all, setAll] = useState(follows);
  useEffect(() => {
    const sync = () => setAll(follows);
    sync();
    window.addEventListener(CHANGED, sync);
    checkWithServer();
    return () => window.removeEventListener(CHANGED, sync);
  }, []);
  return all;
}

export function useFollow(targetType: TargetType, targetId: string) {
  const key = `${targetType}:${targetId}`;
  const [following, setFollowing] = useState(() => key in follows);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setFollowing(key in follows);
    sync();
    window.addEventListener(CHANGED, sync);
    checkWithServer();
    return () => window.removeEventListener(CHANGED, sync);
  }, [key]);

  // True when it saved.
  const toggle = useCallback(async (): Promise<boolean> => {
    tapHaptic();
    setBusy(true);
    setError(null);
    try {
      if (key in follows) {
        await api.unfollow(follows[key]);
        const { [key]: _gone, ...rest } = follows;
        save(rest);
      } else {
        const row = (await followTarget(targetType, targetId)) as { id: string };
        save({ ...follows, [key]: row.id });
      }
      return true;
    } catch (err) {
      setError(
        isNativeApp && !getStoredFcmToken()
          ? "Notifications are off for Full Set. Turn them on in your phone's Settings, then try again."
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
      );
      return false;
    } finally {
      setBusy(false);
    }
  }, [key, targetType, targetId]);

  return { following, busy, error, toggle };
}
