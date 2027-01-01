import { App as CapApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { useEffect, useState } from "react";

import { api } from "../lib/api";
import { newerVersion } from "../lib/appVersion";
import { APP_STORE_URL } from "./AppStoreBadge";

const KEY = "fs-update-dismissed";

// iPhone app only, on Home: a newer version is on the App Store. The app
// carries its own copy of the screens, so without this someone with automatic
// updates off never learns of new ones. Once closed, quiet until the next.
export default function UpdateNote() {
  const [version, setVersion] = useState<string | null>(null);
  useEffect(() => {
    if (Capacitor.getPlatform() !== "ios") return;
    let live = true;
    Promise.all([CapApp.getInfo(), api.appVersion()])
      .then(([mine, store]) => {
        if (live && store.ios && newerVersion(store.ios, mine.version) && localStorage.getItem(KEY) !== store.ios) setVersion(store.ios);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  if (!version) return null;
  return (
    <div className="flex items-center gap-3 rounded-[18px] border border-white/[.07] bg-surface py-2.5 pl-4 pr-2">
      <span className="min-w-0 flex-1 text-base font-bold text-white">A new Full Set is out</span>
      <a href={APP_STORE_URL} target="_blank" rel="noreferrer" className="shrink-0 rounded-full bg-brand-violet px-4 py-2 text-sm font-bold text-[rgb(var(--c-on-violet))]">
        Update
      </a>
      <button
        type="button"
        aria-label="Not now"
        onClick={() => {
          try {
            localStorage.setItem(KEY, version);
          } catch {
            // Storage blocked: closed for this visit.
          }
          setVersion(null);
        }}
        className="flex h-10 w-10 shrink-0 items-center justify-center text-slate-400"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>
    </div>
  );
}
