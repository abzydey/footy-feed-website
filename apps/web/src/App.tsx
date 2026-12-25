import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Route, Routes, useLocation, useNavigate, useNavigationType } from "react-router-dom";

import Nav, { isTabPath } from "./components/Nav";
import Footer from "./components/Footer";
import { onForegroundMessage, onNotificationTap } from "./lib/push";
import { onOwnLinkOpen } from "./lib/nativeLinks";
import { isNativeApp } from "./lib/platform";
import { isMorphing } from "./lib/morph";
import { PullToRefresh, RefreshProvider } from "./lib/refresh";
import OfflineNotice from "./components/OfflineNotice";
import { useScrollRestoration } from "./lib/scrollRestoration";
import { getMyTeam, wasWelcomed } from "./lib/myTeam";
import { api, type PageLabel } from "./lib/api";
import HomePage from "./pages/HomePage";

// Every page but Home loads on demand, so a first visit downloads only the
// app shell and the page it landed on — a much smaller first load (good for
// people on mobile data, and for search ranking, which scores load speed).
const FeedPage = lazy(() => import("./pages/FeedPage"));
const GeneralNewsPage = lazy(() => import("./pages/GeneralNewsPage"));
const NewsArticlePage = lazy(() => import("./pages/NewsArticlePage"));
const TeamsPage = lazy(() => import("./pages/TeamsPage"));
const TeamPage = lazy(() => import("./pages/TeamPage"));
const PlayerPage = lazy(() => import("./pages/PlayerPage"));
const ComparePage = lazy(() => import("./pages/ComparePage"));
const Best19Page = lazy(() => import("./pages/Best19Page"));
const PlayersPage = lazy(() => import("./pages/PlayersPage"));
const GamesPage = lazy(() => import("./pages/GamesPage"));
const GamePage = lazy(() => import("./pages/GamePage"));
const TeamListsPage = lazy(() => import("./pages/TeamListsPage"));
const LadderPage = lazy(() => import("./pages/LadderPage"));
const FinalsPage = lazy(() => import("./pages/FinalsPage"));
const JudiciaryPage = lazy(() => import("./pages/JudiciaryPage"));
const InjuriesPage = lazy(() => import("./pages/InjuriesPage"));
const SocialPage = lazy(() => import("./pages/SocialPage"));
const PodcastsPage = lazy(() => import("./pages/PodcastsPage"));
const HighlightsPage = lazy(() => import("./pages/HighlightsPage"));
const GraphsPage = lazy(() => import("./pages/GraphsPage"));
const GraphPage = lazy(() => import("./pages/GraphPage"));
const SearchPage = lazy(() => import("./pages/SearchPage"));
const SigningPage = lazy(() => import("./pages/SigningPage"));
const WelcomePage = lazy(() => import("./pages/WelcomePage"));
const Welcome = lazy(() => import("./components/Welcome"));
const SigningsPage = lazy(() => import("./pages/SigningsPage"));
const FreeAgentsPage = lazy(() => import("./pages/FreeAgentsPage"));
const StoryPage = lazy(() => import("./pages/StoryPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const WorldCupPage = lazy(() => import("./pages/WorldCupPage"));
const WorldCupMatchPage = lazy(() => import("./pages/WorldCupMatchPage"));
const WorldCupTeamsPage = lazy(() => import("./pages/WorldCupTeamsPage"));
const WorldCupNationPage = lazy(() => import("./pages/WorldCupNationPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const ContractsExplainedPage = lazy(() => import("./pages/ContractsExplainedPage"));
const AlertsPage = lazy(() => import("./pages/AlertsPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));

// Maps a route to one of the fixed page labels the backend tracks (see
// api/src/routes/pageviews.ts). Detail routes count under their section
// ("/teams/broncos" -> "teams"); first match wins, so "/news/" (an article)
// comes before "/news". The club Squad tab is counted by SquadView itself.
// Admin and About aren't tracked.
const PAGE_BY_PATH_PREFIX: [prefix: string, page: PageLabel][] = [
  ["/feed", "news"],
  ["/news/", "article"],
  ["/news", "news"],
  ["/story/", "story"],
  ["/players", "players"],
  ["/compare", "players"],
  ["/teams", "teams"],
  ["/team-lists", "team-lists"],
  ["/games", "games"],
  ["/ladder", "ladder"],
  ["/social", "social"],
  ["/podcasts", "podcasts"],
  ["/highlights", "highlights"],
  ["/graphs", "graphs"],
  ["/judiciary", "judiciary"],
  ["/signings", "signings"],
  ["/free-agents", "free-agents"],
  ["/search", "search"],
  ["/injuries", "injuries"],
  ["/finals", "finals"],
  ["/world-cup", "world-cup"],
];

function usePageViewTracking() {
  const location = useLocation();

  useEffect(() => {
    const page =
      location.pathname === "/"
        ? "home"
        : PAGE_BY_PATH_PREFIX.find(([prefix]) => location.pathname.startsWith(prefix))?.[1];
    if (page) {
      // Fire-and-forget — a tracking failure should never affect the page.
      api.trackPageView(page).catch(() => {});
    }
  }, [location.pathname]);
}

// Phase 1 scope: team pages only — no standalone player pages yet. A
// player's status/news still shows inline on their team's page (see
// TeamPage's squad section).
export default function App() {
  usePageViewTracking();
  useScrollRestoration();
  const location = useLocation();
  // How the page arrives: nothing on first load (it would only delay it), a
  // slide in when you open something, from the left going back, a fade
  // between tabs.
  const navType = useNavigationType();
  const [firstKey] = useState(location.key);
  const moved = useRef(false);
  if (location.key !== firstKey) moved.current = true;
  // Decided once per page: a page a card grew into (lib/morph.tsx) must not
  // slide as well.
  const entranceRef = useRef({ key: "", value: "" });
  const entranceNow =
    !moved.current || isMorphing()
      ? ""
      : navType === "POP"
        ? "animate-page-back"
        : navType === "PUSH" && !isTabPath(location.pathname)
          ? "animate-page-push"
          : "animate-page-in";
  if (entranceRef.current.key !== location.pathname) entranceRef.current = { key: location.pathname, value: entranceNow };
  const entrance = entranceRef.current.value;

  // FCM only auto-shows a system notification when the tab isn't focused
  // (handled by the service worker) — a foreground/open tab has to be
  // handled manually, otherwise a push arriving while someone's looking at
  // the app would silently do nothing.
  // In the app, iOS/Android show the banner themselves (presentationOptions
  // in capacitor.config.ts) — and the app's web view has no Notification API.
  useEffect(() => {
    if (isNativeApp) return;
    return onForegroundMessage((title, body) => {
      if (Notification.permission === "granted") {
        new Notification(title, { body, icon: "/icon-192.png" });
      }
    });
  }, []);

  // Tapping a notification in the app opens its story.
  const navigate = useNavigate();
  useEffect(() => onNotificationTap((path) => navigate(path)), [navigate]);
  useEffect(() => (isNativeApp ? onOwnLinkOpen((path) => navigate(path)) : undefined), [navigate]);

  // The first time the app is opened: "Who's your team?". Only there: over a
  // website page someone came to read, it would just be in the way.
  const [welcome, setWelcome] = useState(() => isNativeApp && location.pathname === "/" && !getMyTeam() && !wasWelcomed());

  return (
    <RefreshProvider>
      {welcome && (
        <Suspense fallback={<div className="fixed inset-0 z-[70] bg-[#0B1533]" />}>
          <Welcome onDone={() => setWelcome(false)} />
        </Suspense>
      )}
      {/* Bottom padding keeps the phone tab bar (Nav.tsx) from covering the
          end of every page; computers have no tab bar. */}
      <div className="overflow-x-clip pb-[var(--tab-space)] lg:pb-0">
        <Nav />
        <PullToRefresh />
        <OfflineNotice />
        {/* At least a screen tall, so the footer never jumps up while a page loads.
            Keyed on the path so each page animates in like an app screen. */}
        <main key={location.pathname} className={`min-h-[calc(100svh-52px)] ${entrance}`}>
          <Suspense fallback={<div className="min-h-screen" />}>
          {/* New page? Add it to middleware.ts too (STATIC_META or a pattern),
              or search engines are told it doesn't exist (404). */}
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/feed/:view" element={<FeedPage />} />
            <Route path="/news" element={<GeneralNewsPage />} />
            <Route path="/news/:slug" element={<NewsArticlePage />} />
          <Route path="/story/:id" element={<StoryPage />} />
            <Route path="/teams" element={<TeamsPage />} />
            <Route path="/teams/:slug" element={<TeamPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/best-19" element={<Best19Page />} />
            <Route path="/best-19/:side" element={<Best19Page />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/players" element={<PlayersPage />} />
            <Route path="/players/:slug" element={<PlayerPage />} />
            <Route path="/games" element={<GamesPage />} />
            <Route path="/games/:id" element={<GamePage />} />
            <Route path="/team-lists" element={<TeamListsPage />} />
            <Route path="/ladder" element={<LadderPage />} />
            <Route path="/finals" element={<FinalsPage />} />
            <Route path="/social" element={<SocialPage />} />
            <Route path="/podcasts" element={<PodcastsPage />} />
            <Route path="/highlights" element={<HighlightsPage />} />
            <Route path="/graphs" element={<GraphsPage />} />
            <Route path="/graphs/:slug" element={<GraphPage />} />
            <Route path="/judiciary" element={<JudiciaryPage />} />
            <Route path="/injuries" element={<InjuriesPage />} />
            <Route path="/search" element={<SearchPage />} />
          <Route path="/signings" element={<SigningsPage />} />
          <Route path="/signings/:id" element={<SigningPage />} />
          <Route path="/welcome" element={<WelcomePage />} />
          <Route path="/free-agents" element={<FreeAgentsPage />} />
          <Route path="/world-cup" element={<WorldCupPage />} />
          <Route path="/world-cup/teams" element={<WorldCupTeamsPage />} />
          <Route path="/world-cup/teams/:abbr" element={<WorldCupNationPage />} />
          <Route path="/world-cup/:id" element={<WorldCupMatchPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/contracts-explained" element={<ContractsExplainedPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          </Suspense>
        </main>
        {/* In the app the footer's About/partners/© live in the More sheet
            instead, on phone-sized screens (Nav.tsx). */}
        <Footer className={isNativeApp ? "hidden lg:block" : ""} />
      </div>
    </RefreshProvider>
  );
}
