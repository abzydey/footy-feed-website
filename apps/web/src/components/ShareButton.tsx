import { useState } from "react";

import { shareLink } from "../lib/share";
import { tapHaptic } from "../lib/platform";

// The share-sheet icon (box with an up arrow), as on iOS.
function ShareIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12" />
      <path d="M7.5 7.5 12 3l4.5 4.5" />
      <path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8" />
    </svg>
  );
}

// Share a story. `label` shows the word "Share" beside the icon (story and
// article pages); on feed cards it's the icon alone.
export default function ShareButton({ path, title, label = false, className = "" }: { path: string; title: string; label?: boolean; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label="Share"
      onClick={async (e) => {
        // Cards can sit inside a link; sharing shouldn't also open the story.
        e.preventDefault();
        e.stopPropagation();
        tapHaptic();
        if ((await shareLink(path, title)) === "copied") {
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }
      }}
      className={`shrink-0 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[.02em] text-slate-400 hover:text-white transition-colors duration-150 ${className}`}
    >
      <ShareIcon />
      {copied ? "Link copied" : label && "Share"}
    </button>
  );
}
