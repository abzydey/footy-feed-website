import { useEffect, useState } from "react";

import { Game } from "../lib/api";
import { followOnLockScreen, lockScreenStatus, stopOnLockScreen } from "../lib/nativeExtras";
import { tapHaptic } from "../lib/platform";
import { enablePushNotifications, getStoredFcmToken } from "../lib/push";

// iPhones keep a live card for up to 8 hours, so it's offered from 4 hours
// before kick-off.
const OPEN_FROM_MS = 4 * 60 * 60 * 1000;

// iPhone app only: the live score on the Lock Screen (and Dynamic Island).
export default function LockScreenButton({ game }: { game: Game }) {
  const [state, setState] = useState<{ supported: boolean; active: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    lockScreenStatus(game.id).then(setState);
  }, [game.id]);

  if (!state?.supported || new Date(game.kickoffAt).getTime() - Date.now() > OPEN_FROM_MS) return null;

  const tap = async () => {
    tapHaptic();
    setBusy(true);
    setError(null);
    try {
      if (state.active) await stopOnLockScreen(game.id);
      else {
        if (!getStoredFcmToken() && !(await enablePushNotifications())) throw new Error("off");
        await followOnLockScreen(game);
      }
      setState({ supported: true, active: !state.active });
    } catch {
      setError("That didn't work. Check that notifications and Live Activities are on for Full Set in your phone's Settings.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" onClick={tap} disabled={busy} className="w-full rounded-full bg-[#fff] py-3 text-[15px] font-bold text-[#0B1533] disabled:opacity-60">
        {state.active ? "Take it off my Lock Screen" : "Live score on my Lock Screen"}
      </button>
      {error && <p role="alert" className="text-center text-[13px] leading-snug">{error}</p>}
    </>
  );
}
