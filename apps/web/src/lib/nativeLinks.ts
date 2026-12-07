import { Browser } from "@capacitor/browser";

// App only. A web link (an outlet's story, a club page, X, YouTube) opens in
// an in-app browser sheet (SFSafariViewController / Chrome Custom Tabs) with
// a Done button, instead of throwing the person out to Safari. A link to
// fullset.au itself stays inside the app. Anything else (mailto:, tel:) is
// left to the system.
const OWN_HOSTS = new Set(["fullset.au", "www.fullset.au"]);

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
        window.location.assign(url.pathname + url.search + url.hash);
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
