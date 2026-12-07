import { Share } from "@capacitor/share";

import { isNativeApp } from "./platform";
import { SITE_URL } from "./useDocumentMeta";

// Share a Full Set link: the phone's own share sheet in the app (Capacitor
// Share — Android's WebView has no navigator.share), the browser's share
// sheet where there is one (phones), otherwise copy the link (desktop).
// Resolves "copied" only when it fell back to the clipboard, so the button
// can say so; a cancelled share sheet is not an error.
export async function shareLink(path: string, title: string): Promise<"shared" | "copied" | "failed"> {
  const url = `${SITE_URL}${path}`;
  try {
    if (isNativeApp) {
      await Share.share({ title, text: title, url, dialogTitle: "Share" });
      return "shared";
    }
    if (typeof navigator.share === "function") {
      await navigator.share({ title, url });
      return "shared";
    }
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch (err) {
    // The person closed the share sheet.
    if (err instanceof Error && /cancel|abort/i.test(`${err.name} ${err.message}`)) return "shared";
    return "failed";
  }
}

// Where a story lives on the site: an original's article page, else its
// story page. Club copies share one canonical URL when the API gives it.
export function storyPath(e: { id: string; isOriginalArticle?: boolean | null; slug?: string | null; canonicalPath?: string }): string {
  return e.canonicalPath ?? (e.isOriginalArticle && e.slug ? `/news/${e.slug}` : `/story/${e.id}`);
}
