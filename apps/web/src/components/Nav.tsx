import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import { ClubLogo } from "./BrandLogo";
import { FooterContent } from "./Footer";
import ThemePicker from "./ThemePicker";
import ThemeToggle from "./ThemeToggle";
import { isNativeApp, isStandalone, tapHaptic } from "../lib/platform";
import { FINALS_IN_MENU, IN_SEASON, WORLD_CUP_IN_MENU } from "../lib/season";

// Navigation, two layouts from one list of pages:
// - Phones/tablets (below lg): a slim top bar (logo, search) plus a bottom
//   tab bar — Home, Finals (or Signings), World Cup while it's on, News,
//   Teams, More — the standard app pattern.
//   "More" opens a sheet with every other page. Same in the app and on the
//   phone website, on purpose: someone arriving from a shared link already
//   knows their way around the app.
// - Computers (lg and up): a normal top menu bar with a More dropdown.
// Admin is deliberately in neither — it's an unlisted route reached by
// typing /admin (or the © link in installed/native apps, see Footer.tsx).

type NavItem = { to: string; label: string; end?: boolean };

// Bottom tabs on phones.
const TABS: (NavItem & { icon: () => JSX.Element })[] = [
  { to: "/", label: "Home", end: true, icon: HomeIcon },
  // Finals is in the menu only while finals are on (back next September);
  // in the off-season its slot goes to the signings tracker.
  ...(FINALS_IN_MENU
    ? [{ to: "/finals", label: "Finals", icon: TrophyIcon }]
    : [{ to: "/signings", label: "Signings", icon: SwapIcon }]),
  ...(WORLD_CUP_IN_MENU ? [{ to: "/world-cup", label: "World Cup", icon: GlobeIcon }] : []),
  { to: "/news", label: "News", icon: NewsIcon },
  { to: "/teams", label: "Teams", icon: ShieldIcon },
];

// Shown inline in the computer menu bar, before "More". In season the bar carries the weekly pages (Games, Team Lists, Injuries);
// in the off-season those have nothing new, so they move into More and the
// bar gets what people follow over summer.
const DESKTOP_LINKS: NavItem[] = IN_SEASON
  ? [
      { to: "/", label: "Home", end: true },
      FINALS_IN_MENU ? { to: "/finals", label: "Finals" } : { to: "/ladder", label: "Ladder" },
      { to: "/news", label: "News" },
      { to: "/teams", label: "Teams" },
      { to: "/games", label: "Games" },
      { to: "/team-lists", label: "Team Lists" },
      { to: "/injuries", label: "Injuries" },
    ]
  : [
      { to: "/", label: "Home", end: true },
      { to: "/signings", label: "Signings" },
      { to: "/games", label: "Games" },
      { to: "/news", label: "News" },
      { to: "/teams", label: "Teams" },
      { to: "/ladder", label: "Ladder" },
    ];

// Everything else. The phone More sheet lists all of these; the computer
// dropdown skips the ones already in its menu bar. My Teams / Signing News /
// Top Stories used to be the pills on Home — this is their home now.
type MoreGroup = "Clubs and Players" | "Match Day" | "News and Shows";
const MORE_LINKS: (NavItem & { group: MoreGroup })[] = [
  { to: "/players", label: "Players", group: "Clubs and Players" },
  { to: "/best-19", label: "Pick Your Best 19", group: "Clubs and Players" },
  { to: "/compare", label: "Compare Players", group: "Clubs and Players" },
  { to: "/signings", label: "Signings Tracker", group: "Clubs and Players" },
  { to: "/free-agents", label: "Free Agents", group: "Clubs and Players" },
  { to: "/feed/signings", label: "Signing News", group: "Clubs and Players" },
  { to: "/ladder", label: "Ladder", group: "Match Day" },
  { to: "/games", label: "Games", group: "Match Day" },
  { to: "/team-lists", label: "Team Lists", group: "Match Day" },
  { to: "/injuries", label: "Injuries", group: "Match Day" },
  { to: "/judiciary", label: "Judiciary", group: "Match Day" },
  { to: "/world-cup", label: "World Cup 2026", group: "Match Day" },
  { to: "/alerts", label: "Your Alerts", group: "News and Shows" },
  { to: "/feed/my-teams", label: "My Teams", group: "News and Shows" },
  { to: "/feed/top", label: "Top Stories", group: "News and Shows" },
  { to: "/social", label: "Social", group: "News and Shows" },
  { to: "/podcasts", label: "Podcasts", group: "News and Shows" },
  { to: "/highlights", label: "Highlights", group: "News and Shows" },
  { to: "/graphs", label: "Graphs and Videos", group: "News and Shows" },
  { to: "/search", label: "What's Been Said", group: "News and Shows" },
];
const MORE_GROUPS: MoreGroup[] = ["Clubs and Players", "Match Day", "News and Shows"];
const DESKTOP_MORE = MORE_LINKS.filter((m) => !DESKTOP_LINKS.some((d) => d.to === m.to));

function matches(pathname: string, item: NavItem) {
  return item.end ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);
}

// The bottom tabs' own pages: switching between them fades rather than slides.
export const isTabPath = (pathname: string) => TABS.some((t) => t.to === pathname);

export default function Nav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [sheetOpen, setSheetOpen] = useState(false);

  // The app (and a Home Screen web app) has no browser back button (owner,
  // 11 Dec 2026: "on this page on the app how do I go back"). Off the four
  // tab pages, the top bar's left button becomes Back in place of the
  // light/dark toggle (still under More → Appearance). Opened straight onto
  // a page (a notification or link) with nothing to go back to, it goes Home.
  const showBack = (isNativeApp || isStandalone) && !TABS.some((t) => pathname === t.to);
  const goBack = () => {
    tapHaptic();
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate("/", { replace: true });
  };

  // Picking a page anywhere closes the sheet.
  useEffect(() => setSheetOpen(false), [pathname]);

  const moreActive = !TABS.some((t) => matches(pathname, t)) && MORE_LINKS.some((m) => matches(pathname, m));

  // Which slot the highlight sits behind: a tab, or More.
  const tabIndex = TABS.findIndex((t) => matches(pathname, t));
  const activeSlot = sheetOpen || (tabIndex < 0 && moreActive) ? TABS.length : tabIndex;
  const slots = TABS.length + 1;

  return (
    <>
      {/* force-dark: the top bar stays navy in the light theme too (owner,
          7 Dec 2026), with the white wordmark. */}
      <header className="force-dark sticky top-0 z-20 bg-app/95 backdrop-blur-sm border-b border-white/[.07] pt-[env(safe-area-inset-top)]">
        {/* Phones: light/dark toggle (Back off the tab pages, in the app) left, logo centred, search right. */}
        <div className="lg:hidden flex items-center justify-between px-2 h-[52px]">
          {showBack ? (
            <button
              type="button"
              onClick={goBack}
              aria-label="Back"
              className="w-11 h-11 flex items-center justify-center text-slate-300 hover:text-white"
            >
              <svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden="true">
                <path d="M8 1L1 8l7 7M1 8h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : (
            <ThemeToggle className="w-11 h-11" />
          )}
          <Link to="/" aria-label="Full Set home">
            <ClubLogo className="h-[30px] w-auto" />
          </Link>
          <Link
            to="/search"
            aria-label="Search"
            onClick={tapHaptic}
            className="w-11 h-11 flex items-center justify-center text-slate-300 hover:text-white"
          >
            <SearchIcon />
          </Link>
        </div>

        {/* Computers: logo left, menu, search pill right. */}
        <div className="hidden lg:flex max-w-6xl mx-auto items-center gap-9 px-5 h-[68px]">
          <Link to="/" aria-label="Full Set home" className="shrink-0">
            <ClubLogo className="h-[32px] w-auto" />
          </Link>
          <nav aria-label="Main" className="flex-1 flex items-center gap-6 h-full">
            {DESKTOP_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `h-full flex items-center border-b-2 text-base transition-colors duration-150 ${
                    isActive
                      ? "border-brand-violet text-white font-bold"
                      : "border-transparent text-slate-400 font-semibold hover:text-white"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <DesktopMore active={DESKTOP_MORE.some((m) => matches(pathname, m))} />
          </nav>
          <ThemeToggle className="shrink-0 w-10 h-10 -mr-5" />
          <Link
            to="/search"
            className="shrink-0 h-10 flex items-center gap-2 rounded-full border border-white/10 bg-surface pl-3 pr-4 text-sm text-slate-400 hover:text-white hover:border-white/20 transition-colors duration-150"
          >
            <SearchIcon size={18} />
            Search
          </Link>
        </div>
      </header>

      {/* Siblings of <header>, not inside it: the header's backdrop-blur
          makes it the containing block for position:fixed children, which
          would size these against the header instead of the screen. */}
      <div className="tab-scrim lg:hidden fixed inset-x-0 bottom-0 z-10 pointer-events-none" aria-hidden="true" />
      <nav aria-label="Main" className="tab-bar lg:hidden fixed inset-x-3 z-30 mx-auto max-w-md rounded-[31px]">
        <div className="relative grid h-[62px] px-1.5" style={{ gridTemplateColumns: `repeat(${slots}, minmax(0, 1fr))` }}>
          {activeSlot >= 0 && (
            <span
              className="tab-marker absolute inset-y-1.5 left-1.5 rounded-[25px] bg-white/[.09] transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]"
              style={{ width: `calc((100% - 12px) / ${slots})`, transform: `translateX(${activeSlot * 100}%)` }}
              aria-hidden="true"
            />
          )}
          {TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              onClick={() => {
                tapHaptic();
                // Already on that page, the path doesn't change, so close here too.
                setSheetOpen(false);
              }}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-[3px] text-tag transition-colors duration-150 ${
                  isActive && !sheetOpen ? "text-brand-violet font-bold" : "text-slate-400 font-semibold"
                }`
              }
            >
              <tab.icon />
              {tab.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => {
              tapHaptic();
              setSheetOpen((o) => !o);
            }}
            aria-expanded={sheetOpen}
            className={`relative flex flex-col items-center justify-center gap-[3px] text-tag transition-colors duration-150 ${
              sheetOpen || moreActive ? "text-brand-violet font-bold" : "text-slate-400 font-semibold"
            }`}
          >
            <DotsIcon />
            More
          </button>
        </div>
      </nav>

      <MoreSheet open={sheetOpen} onClose={() => setSheetOpen(false)} pathname={pathname} />
    </>
  );
}

// Slides up from above the tab bar. Every other page in grouped lists with
// arrows, names in title capitals (owner, 1 Jan 2027: the two-column buttons
// didn't look professional); in the app, About/partners/© sit at the bottom too,
// since the app hides the site footer (see App.tsx).
function MoreSheet({ open, onClose, pathname }: { open: boolean; onClose: () => void; pathname: string }) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  // Pull down to close: from the bar at any time, or from anywhere once the
  // list is at its top. Plain listeners, because React's touchmove can't
  // stop the page's own scrolling.
  useEffect(() => {
    const el = sheetRef.current;
    if (!el || !open) return;
    let startY = 0;
    let startX = 0;
    let startAt = 0;
    let pulled = 0;
    let mode: "undecided" | "pull" | "scroll" = "scroll";
    let onBar = false;

    const settle = () => {
      el.style.transition = "";
      el.style.transform = "";
    };
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
      startAt = e.timeStamp;
      pulled = 0;
      onBar = (e.target as Element).closest("[data-sheet-bar]") !== null;
      mode = onBar || el.scrollTop <= 0 ? "undecided" : "scroll";
    };
    const onMove = (e: TouchEvent) => {
      if (mode === "scroll") return;
      const dy = e.touches[0].clientY - startY;
      const dx = e.touches[0].clientX - startX;
      if (mode === "undecided") {
        if (dy === 0 && dx === 0) return;
        if (dy <= 0 || Math.abs(dx) > dy) {
          if (!onBar) mode = "scroll";
          return;
        }
        mode = "pull";
        el.style.transition = "none";
      }
      if (e.cancelable) e.preventDefault();
      pulled = Math.max(0, dy);
      el.style.transform = `translateY(${pulled}px)`;
    };
    const onEnd = (e: TouchEvent) => {
      if (mode !== "pull") return;
      mode = "scroll";
      const speed = pulled / Math.max(1, e.timeStamp - startAt);
      if (e.type === "touchend" && (pulled > 110 || (pulled > 30 && speed > 0.5))) {
        // Carry on downwards while it fades, then hand back to the classes.
        el.style.transition = "";
        el.style.transform = `translateY(${pulled + 120}px)`;
        window.setTimeout(settle, 320);
        closeRef.current();
      } else settle();
    };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <div className={`lg:hidden fixed inset-0 z-20 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-label="More pages"
        className={`absolute inset-x-3 bottom-[var(--tab-space)] mx-auto max-h-[76vh] max-w-md overflow-y-auto overscroll-contain rounded-[28px] bg-surface-alt border border-white/10 px-4 pt-3 pb-5 transition-[transform,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
          open ? "translate-y-0 opacity-100" : "translate-y-16 opacity-0"
        }`}
      >
        <div data-sheet-bar onClick={onClose} className="sticky -top-3 z-10 -mx-4 -mt-3 bg-surface-alt pb-3 pt-3" aria-hidden="true">
          <div className="mx-auto h-1 w-10 rounded-full bg-white/25" />
        </div>
        <div className="space-y-5">
          {MORE_GROUPS.map((group) => (
            <div key={group}>
              <h2 className="mb-2 px-1 text-lg font-bold text-white">{group}</h2>
              <div className="divide-y divide-white/[.07] overflow-hidden rounded-2xl border border-white/[.07] bg-surface">
                {MORE_LINKS.filter((l) => l.group === group && !TABS.some((t) => t.to === l.to)).map((link) => {
                  const active = matches(pathname, link);
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => {
                        tapHaptic();
                        onClose();
                      }}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-[48px] items-center justify-between gap-3 px-4 py-2.5 text-base font-semibold active:bg-white/[.06] ${
                        active ? "bg-brand-violet/10 text-brand-violet" : "text-white"
                      }`}
                    >
                      {link.label}
                      <svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true" className={`shrink-0 ${active ? "" : "text-slate-500"}`}>
                        <path d="M1 1l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        {/* The app hides the site footer, so the whole footer (with the
            Appearance switch) lives here; on the phone website the footer
            is at the bottom of every page, so just the switch. The top-bar
            sun/moon is the quick dark/light flip. */}
        <div className="mt-5 pt-4 border-t border-white/10 flex justify-center">
          {isNativeApp ? <FooterContent stacked /> : <ThemePicker />}
        </div>
      </div>
    </div>
  );
}

function DesktopMore({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative h-full flex items-center">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`h-full flex items-center gap-1 border-b-2 text-base transition-colors duration-150 ${
          active ? "border-brand-violet text-white font-bold" : "border-transparent text-slate-400 font-semibold hover:text-white"
        }`}
      >
        More
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={open ? "rotate-180" : ""}>
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="absolute left-0 top-[calc(100%-6px)] w-56 rounded-xl border border-white/10 bg-surface-hover p-1.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.8)]">
          {DESKTOP_MORE.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-150 ${
                  isActive ? "bg-brand-violet/15 text-white" : "text-slate-300 hover:bg-white/[.05] hover:text-white"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

function SearchIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
    </svg>
  );
}

function TrophyIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" />
      <path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
    </svg>
  );
}

function NewsIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 8h10M7 12h10M7 16h6" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
    </svg>
  );
}

function SwapIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4L3 8l4 4" />
      <path d="M3 8h13" />
      <path d="M17 20l4-4-4-4" />
      <path d="M21 16H8" />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="12" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="19" cy="12" r="1.8" />
    </svg>
  );
}
