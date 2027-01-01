import { App as CapApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";

// App only. A web link (an outlet's story, a club page, X, YouTube) opens in
// an in-app browser sheet (SFSafariViewController / Chrome Custom Tabs) with
// a Done button, instead of throwing the person out to Safari. A link to
// fullset.au itself stays inside the app. Anything else (mailto:, tel:) is
// left to the system.
const OWN_HOSTS = new Set(["fullset.au", "www.fullset.au"]);
// YouTube links go to the system instead (owner, 11 Dec 2026): iOS opens
// them in the YouTube app when it's installed, and in Safari when it isn't.
// The in-app sheet loaded YouTube's mobile site slowly, often blank.
// X links too (owner, 12 Dec 2026): the X app, where people are logged in.
const SYSTEM_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "x.com",
  "www.x.com",
  "mobile.x.com",
  "twitter.com",
  "www.twitter.com",
  "mobile.twitter.com",
  // The App Store app, to rate or update Full Set.
  "apps.apple.com",
]);

export function openLinksInApp(): void {
  document.addEventListener(
    "click",
    (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.protocol !== "https:" && url.protocol !== "http:") return;
      if (url.origin === window.location.origin) return; // the app's own routes
      e.preventDefault();
      if (OWN_HOSTS.has(url.hostname)) {
        // Router navigation, not a reload: React Router follows popstate.
        window.history.pushState({}, "", url.pathname + url.search + url.hash);
        window.dispatchEvent(new PopStateEvent("popstate"));
        return;
      }
      if (SYSTEM_HOSTS.has(url.hostname)) {
        // Capacitor hands window.open to iOS (UIApplication.open).
        window.open(url.href, "_blank");
        return;
      }
      Browser.open({ url: url.href, presentationStyle: "popover", toolbarColor: "#0B1533" }).catch(() => {
        window.open(url.href, "_blank");
      });
    },
    true
  );
}

// No pinch or double-tap zoom in the app, as in a native app. The website
// keeps zoom (accessibility).
export function lockZoom(): void {
  document
    .querySelector('meta[name="viewport"]')
    ?.setAttribute("content", "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover");
}

// App only: a fullset.au link tapped anywhere on the phone (Messages,
// Instagram, Safari) opens the app (Associated Domains, App.entitlements and
// apps/web/public/.well-known/apple-app-site-association). Calls back with
// the in-app path to show.
export function onOwnLinkOpen(callback: (path: string) => void): () => void {
  let removed = false;
  let handle: { remove: () => void } | undefined;
  CapApp.addListener("appUrlOpen", ({ url }) => {
    try {
      const u = new URL(url);
      if (OWN_HOSTS.has(u.hostname)) callback(u.pathname + u.search + u.hash);
    } catch {
      /* not a link we can open */
    }
  }).then((h) => {
    if (removed) h.remove();
    else handle = h;
  });
  return () => {
    removed = true;
    handle?.remove();
  };
}
