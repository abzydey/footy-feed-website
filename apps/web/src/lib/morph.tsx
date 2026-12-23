import { CSSProperties, MouseEvent, ReactNode } from "react";
import { flushSync } from "react-dom";
import { Link, useNavigate } from "react-router-dom";

import { tapHaptic } from "./platform";

// Tap a club, player or game and its card grows into the top of the page it
// opens (the browser's View Transitions; older ones just open the page). The
// page's header has class "morph-hero", and draws itself straight away from
// `state` rather than waiting for the API. Styles are at the end of index.css.
const PAGES = {
  team: () => import("../pages/TeamPage"),
  player: () => import("../pages/PlayerPage"),
  game: () => import("../pages/GamePage"),
};

let morphing = false;
export const isMorphing = () => morphing;

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
type ViewTransition = { finished: Promise<void> };
type Doc = Document & { startViewTransition?: (cb: () => Promise<void>) => ViewTransition };

export function MorphLink({ to, page, state, className, children, ...rest }: { to: string; page: keyof typeof PAGES; state?: unknown; className?: string; style?: CSSProperties; children: ReactNode; "aria-label"?: string }) {
  const navigate = useNavigate();

  const onClick = async (e: MouseEvent<HTMLAnchorElement>) => {
    tapHaptic();
    const doc = document as Doc;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (morphing) return;
    morphing = true;
    const card = e.currentTarget;
    const badge = page === "game" ? null : card.querySelector<HTMLElement>(".team-badge");
    const root = document.documentElement;
    await Promise.race([PAGES[page]().catch(() => {}), wait(350)]);
    card.style.setProperty("view-transition-name", "morph-hero");
    badge?.style.setProperty("view-transition-name", "morph-badge");
    root.classList.add("morphing");
    try {
      const t = doc.startViewTransition(async () => {
        card.style.removeProperty("view-transition-name");
        badge?.style.removeProperty("view-transition-name");
        flushSync(() => navigate(to, { state }));
        root.classList.add("morph-new");
        // The new page's code may need a moment to run.
        for (let i = 0; i < 25 && !document.querySelector("main .morph-hero"); i++) await wait(10);
      });
      await t.finished;
    } catch {
      // Skipped by the browser (e.g. the app went to the background).
    } finally {
      root.classList.remove("morphing", "morph-new");
      card.style.removeProperty("view-transition-name");
      badge?.style.removeProperty("view-transition-name");
      morphing = false;
    }
  };

  return (
    <Link to={to} state={state} className={className} onClick={onClick} {...rest}>
      {children}
    </Link>
  );
}
