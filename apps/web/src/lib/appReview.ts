import { AppReview } from "@capawesome/capacitor-app-review";
import { isNativeApp } from "./platform";

// Apple's own "Enjoying Full Set?" star-rating pop-up (added for 1.0.1,
// 11 Dec 2026). Never on the first few opens: only from the 5th time the
// app is opened, a minute into that visit, and then at most once every
// 120 days. Apple itself also caps it at three showings a year and may
// choose not to show it, so a request can do nothing — that's fine.
const OPENS_KEY = "fs-app-opens";
const ASKED_KEY = "fs-review-asked-at";
const MIN_OPENS = 5;
const GAP_MS = 120 * 24 * 60 * 60 * 1000;
const DELAY_MS = 60 * 1000;

function ask(): void {
  // Checked again: sharing may have asked while this one was waiting.
  if (Date.now() - Number(localStorage.getItem(ASKED_KEY) ?? "0") < GAP_MS) return;
  localStorage.setItem(ASKED_KEY, String(Date.now()));
  AppReview.requestReview().catch(() => {});
}

// Just shared a picture or their best 19: they're enjoying it, so that's the
// best moment to ask, from their second visit on. Same 120-day gap.
export function askForReviewAfterSharing(): void {
  if (!isNativeApp) return;
  try {
    if (Number(localStorage.getItem(OPENS_KEY) ?? "0") < 2) return;
    setTimeout(() => {
      try {
        ask();
      } catch {
        /* storage unavailable: never ask */
      }
    }, 1500);
  } catch {
    /* storage unavailable: never ask */
  }
}

export function maybeAskForReview(): void {
  if (!isNativeApp) return;
  try {
    const opens = Number(localStorage.getItem(OPENS_KEY) ?? "0") + 1;
    localStorage.setItem(OPENS_KEY, String(opens));
    const askedAt = Number(localStorage.getItem(ASKED_KEY) ?? "0");
    if (opens < MIN_OPENS || Date.now() - askedAt < GAP_MS) return;
    setTimeout(ask, DELAY_MS);
  } catch {
    /* storage unavailable: never ask */
  }
}
