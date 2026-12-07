import { useEffect, useRef, useState } from "react";

import { tapHaptic } from "../lib/platform";
import { useRefresh } from "../lib/refresh";

// "You're offline" card floating above the tab bar, shown when the phone reports no
// connection or an API request gets no response at all (lib/api.ts). Pages
// keep showing whatever they last loaded. When the connection returns,
// everything refreshes by itself; Try again does the same on demand.
export default function OfflineNotice() {
  const refresh = useRefresh();
  const [offline, setOffline] = useState(() => typeof navigator !== "undefined" && navigator.onLine === false);
  const wasOffline = useRef(offline);

  useEffect(() => {
    const goOffline = () => {
      wasOffline.current = true;
      setOffline(true);
    };
    const backOnline = () => {
      if (wasOffline.current) {
        wasOffline.current = false;
        setOffline(false);
        refresh();
      }
    };
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", backOnline);
    window.addEventListener("fullset:network-error", goOffline);
    window.addEventListener("fullset:network-ok", backOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", backOnline);
      window.removeEventListener("fullset:network-error", goOffline);
      window.removeEventListener("fullset:network-ok", backOnline);
    };
  }, [refresh]);

  if (!offline) return null;

  return (
    <div role="status" className="fixed inset-x-0 z-30 px-3 bottom-[calc(3.5rem+env(safe-area-inset-bottom)+10px)] lg:bottom-5 pointer-events-none">
      <div className="pointer-events-auto max-w-md mx-auto rounded-2xl bg-surface border border-white/10 shadow-lg shadow-black/30 px-4 py-2.5 flex items-center gap-3">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-slate-400" aria-hidden="true">
          <path d="M2 8.8a15 15 0 0 1 4.2-2.6M9.9 5.2A15 15 0 0 1 22 8.8M5 12.6a10 10 0 0 1 5-2.5M16.8 11.3A10 10 0 0 1 19 12.6M8.5 16.4a5 5 0 0 1 7 0M12 20h.01M3 3l18 18" />
        </svg>
        <p className="flex-1 min-w-0 text-[13px] leading-snug text-slate-300">
          <b className="text-white">You're offline.</b> Showing what was last loaded.
        </p>
        <button
          type="button"
          onClick={() => {
            tapHaptic();
            refresh();
          }}
          className="shrink-0 rounded-full bg-brand-violet px-3.5 py-1.5 text-[12.5px] font-bold text-white hover:bg-brand-hover transition-colors duration-150"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
