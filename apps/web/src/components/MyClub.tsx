import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { api, ClubSummary, EventItem, Game, Team } from "../lib/api";
import { dedupeStories } from "../lib/feed";
import { timeAgo } from "../lib/format";
import { useFollow } from "../lib/follows";
import { needsIosHomeScreenInstall } from "../lib/push";
import { APP_STORE_URL } from "./AppStoreBadge";
import { MyTeam, useMyTeam } from "../lib/myTeam";
import { tapHaptic } from "../lib/platform";
import { useRefreshTick } from "../lib/refresh";
import { MorphLink } from "../lib/morph";
import { kickoffTimeTbc } from "../lib/sydneyTime";
import { useSinceLastVisit } from "../lib/lastVisit";
import { getStoredFcmToken } from "../lib/push";
import { SCORE_ALERT_KINDS } from "../lib/alerts";
import { markAskedAboutScores, wasAskedAboutScores } from "../lib/spoilers";
import ClubCanvas from "./ClubCanvas";
import MatchDay, { useMatchDay } from "./MatchDay";
import { hrefFor } from "./HeadlineList";
import TeamBadge from "./TeamBadge";

// Home's personal opening: your club's next game, squad numbers and latest
// news in its colours. Until a club is picked, a row of shields to choose from.
export default function MyClub({ leadHeadline }: { leadHeadline?: string }) {
  const team = useMyTeam();
  if (!team) return <ClubPicker />;
  return <ClubCard key={team.slug} team={team} leadHeadline={leadHeadline} />;
}

// Tapping a shield opens the club's welcome (its colours, then alerts).
export function ClubPicker({ back }: { back?: string }) {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const navigate = useNavigate();
  useEffect(() => {
    api.listTeams().then(setTeams).catch(() => setTeams([]));
  }, []);
  if (teams?.length === 0) return null;

  return (
    <section className="rounded-[26px] bg-surface border border-white/[.07] pt-4 pb-3.5 overflow-hidden">
      <h2 className="px-5 text-lg font-bold tracking-[-.01em] text-white">Who's your team?</h2>
      <p className="px-5 mt-0.5 text-meta text-slate-400">Full Set opens in their colours, with their news first.</p>
      <div className="mt-3 flex min-h-[70px] gap-1 overflow-x-auto scrollbar-hide px-3">
        {teams?.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              tapHaptic();
              navigate("/welcome", { state: { team: t, back } });
            }}
            className="flex w-[74px] shrink-0 flex-col items-center gap-1.5 rounded-2xl py-1.5"
          >
            <TeamBadge team={t} size="md" />
            <span className="text-xs font-semibold text-slate-300 whitespace-nowrap">{t.shortName}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function nextGameLine(game: Game, team: MyTeam): { title: string; when: string } {
  const home = game.homeTeam.slug === team.slug;
  const d = new Date(game.kickoffAt);
  const day = d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
  const time = kickoffTimeTbc(game.kickoffAt) ? "time TBC" : d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return {
    title: `${game.round} ${home ? "v" : "at"} ${(home ? game.awayTeam : game.homeTeam).shortName}`,
    when: game.status === "LIVE" ? "Live now" : `${day}, ${time}`,
  };
}

// Offered until the club's alerts are on; then it links to the Alerts page.
// iPhone browsers can't get alerts, so there it points to the app.
function AlertsRow({ team, busy, error, onTap }: { team: MyTeam; busy: boolean; error: string | null; onTap: () => void }) {
  const button = "shrink-0 rounded-full bg-[#fff] px-4 py-2 text-meta font-bold text-[#0B1533] disabled:opacity-60";
  const needsApp = needsIosHomeScreenInstall();
  return (
    <div className="border-t border-white/15 pt-3 pb-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm leading-snug text-white/80">
          {needsApp ? `Get ${team.shortName} alerts in the app` : `${team.shortName} news, as it happens`}
        </span>
        {needsApp ? (
          <a href={APP_STORE_URL} target="_blank" rel="noreferrer" className={button}>
            Get the app
          </a>
        ) : (
          <button type="button" onClick={onTap} disabled={busy} className={button}>
            {busy ? "Turning on…" : "Get alerts"}
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-2 text-meta text-white">{error}</p>}
    </div>
  );
}

// Asked once, near a game: a live score can spoil one they're watching later,
// so nothing is sent unless they say yes (owner, 24 Dec 2026).
const ASK_FROM_MS = 10 * 86_400_000;
function ScoresAsk({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const done = () => {
    markAskedAboutScores();
    onDone();
  };
  const yes = async () => {
    const token = getStoredFcmToken();
    if (!token) return done();
    tapHaptic();
    setBusy(true);
    setError(false);
    try {
      await api.alertChoices(token, { scores: SCORE_ALERT_KINDS.map((k) => k.id) });
      done();
    } catch {
      setError(true);
      setBusy(false);
    }
  };
  return (
    <div className="border-t border-white/15 pb-3.5 pt-3.5">
      <p className="text-base font-bold">Want live score alerts?</p>
      <p className="mt-0.5 text-sm leading-snug text-white/80">Kick-off, tries, half-time and full time. If you watch games later, say no and we won't spoil them.</p>
      <div className="mt-3 flex gap-2.5">
        <button type="button" onClick={yes} disabled={busy} className="flex-1 rounded-full bg-[#fff] py-2.5 text-sm font-bold text-[#0B1533] disabled:opacity-60">
          {busy ? "Turning on\u2026" : "Yes, send scores"}
        </button>
        <button type="button" onClick={() => (tapHaptic(), done())} disabled={busy} className="glass flex-1 rounded-full py-2.5 text-sm font-bold">
          No spoilers
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-meta">That didn't save. Check your connection and try again.</p>}
    </div>
  );
}

// One line on the card: a story, a team list that's come out, or a game
// that's finished (never its score).
interface CardItem {
  key: string;
  text: string;
  href: string;
  at: string;
  first: number; // sorts what's new: 0 leads
}

function ClubCard({ team, leadHeadline }: { team: MyTeam; leadHeadline?: string }) {
  // On match day the game takes over the top of Home, and the club card
  // follows without its "next game" line.
  const today = useMatchDay(team);
  const [summary, setSummary] = useState<ClubSummary | null>(null);
  const [next, setNext] = useState<Game | null | undefined>(undefined);
  const [stories, setStories] = useState<EventItem[] | null>(null);
  const [others, setOthers] = useState<CardItem[]>([]);
  const since = useSinceLastVisit();
  const [asked, setAsked] = useState(wasAskedAboutScores);
  const refreshTick = useRefreshTick();

  useEffect(() => {
    api.getClubSummary(team.slug).then(setSummary).catch(() => {});
    api
      .getTeamBrief(team.slug)
      .then((b) => {
        setNext(b.nextFixture);
        const extra: CardItem[] = [];
        const lists = Object.values(b.lineupStages ?? {}).filter((e): e is EventItem => Boolean(e));
        const latest = lists.sort((x, y) => y.createdAt.localeCompare(x.createdAt))[0];
        if (latest && b.currentGame) {
          const stage = latest.teamListStage === "FINAL" ? "final team is" : latest.teamListStage === "TWENTY_FOUR_HOUR" ? "24-hour team list is" : "team list is";
          extra.push({ key: latest.id, text: `The ${team.shortName} ${stage} in`, href: `/games/${b.currentGame.id}`, at: latest.createdAt, first: 1 });
        }
        if (b.lastGame) {
          // Roughly when it ended.
          const over = new Date(new Date(b.lastGame.kickoffAt).getTime() + 2 * 3_600_000).toISOString();
          extra.push({ key: b.lastGame.id, text: `${b.lastGame.homeTeam.shortName} v ${b.lastGame.awayTeam.shortName} has been played`, href: `/games/${b.lastGame.id}`, at: over, first: 0 });
        }
        setOthers(extra);
        setStories(dedupeStories(b.recentEvents.filter((e) => e.type === "GENERAL_NEWS" || e.type === "TRANSFER")));
      })
      .catch(() => {
        setNext((n) => n ?? null);
        setStories((s) => s ?? []);
      });
  }, [team.slug, refreshTick]);

  const alerts = useFollow("TEAM", team.id);

  const line = next ? nextGameLine(next, team) : null;
  const hasSquad = summary && summary.squad.top30 > 0;
  const stats = summary
    ? [
        hasSquad ? { value: `${summary.squad.top30}/30`, label: `${summary.season} squad` } : null,
        { value: `${summary.nextSeason.signed}/30`, label: `Signed for ${summary.nextSeason.season}` },
        summary.seasonMoves ? { value: `+${summary.seasonMoves.ins} −${summary.seasonMoves.outs}`, label: `${summary.seasonMoves.season} ins and outs` } : null,
      ].filter((s): s is { value: string; label: string } => s !== null)
    : null;
  const listed: CardItem[] | undefined = stories
    ?.filter((s) => s.headline !== leadHeadline)
    .map((s) => ({ key: s.id, text: s.headline, href: hrefFor(s), at: s.createdAt, first: s.type === "TRANSFER" ? 2 : 3 }));
  // Back after a while: what's new comes first, the rest fills the card.
  const isNew = (i: CardItem) => since !== null && new Date(i.at).getTime() > since;
  const fresh = since !== null && listed ? [...others, ...listed].filter(isNew).sort((a, b) => a.first - b.first || b.at.localeCompare(a.at)) : [];
  const shown = since === null ? listed?.slice(0, 2) : listed && [...fresh, ...listed.filter((i) => !isNew(i))].slice(0, 3);
  const gameSoon = today !== null || (next != null && new Date(next.kickoffAt).getTime() - Date.now() < ASK_FROM_MS);

  return (
    <>
    {today && <MatchDay game={today.game} detail={today.detail} team={team} />}
    <section aria-label={team.name} className="force-dark poster relative overflow-hidden rounded-[26px] text-white">
      <ClubCanvas team={team} />
      <div className="relative p-5 pb-2 lg:px-7 lg:pt-6">
        <div className="flex items-start justify-between gap-4">
          <MorphLink to={`/teams/${team.slug}`} page="team" state={{ team }} className="flex min-w-0 items-center gap-3.5">
            <TeamBadge team={team} size="lg" />
            <span className="min-w-0">
              <span className="block text-meta font-semibold text-white/75">My club</span>
              <span className={`block font-display italic font-black ${team.shortName.length > 7 ? "text-2xl" : "text-3xl"} lg:text-5xl leading-[1.1] uppercase whitespace-nowrap`}>
                {team.shortName}
              </span>
            </span>
          </MorphLink>
          <Link to="/welcome" className="glass shrink-0 rounded-full px-3.5 py-1.5 text-meta font-bold">
            Change
          </Link>
        </div>

        <div className={`mt-5 min-h-[42px] ${today ? "hidden" : ""}`}>
          {line && next && (
            <Link to={`/games/${next.id}`} className="block">
              <span className="block text-lg font-bold leading-tight">{line.title}</span>
              <span className="block mt-0.5 text-meta text-white/75">
                {line.when}
                {next.venue && ` · ${next.venue}`}
              </span>
            </Link>
          )}
          {next === null && <span className="text-sm text-white/75">No game scheduled yet.</span>}
        </div>

        <div className="mt-4 flex min-h-[45px] divide-x divide-white/15">
          {stats?.map((s, i) => (
            <Link key={s.label} to={`/teams/${team.slug}?tab=squad`} className={`flex-1 min-w-0 ${i > 0 ? "pl-4" : ""}`}>
              <span className="block font-display italic font-black text-2xl leading-none tabular-nums whitespace-nowrap">{s.value}</span>
              <span className="block mt-1.5 text-xs leading-snug text-white/70">{s.label}</span>
            </Link>
          ))}
        </div>

        <div className={`mt-4 border-t border-white/15 ${since === null ? "min-h-[128px]" : "min-h-[222px]"}`}>
          {since !== null && listed && (
            <div className="flex items-baseline justify-between gap-3 pt-3 text-meta font-semibold text-white/75">
              <h3>{fresh.length ? `${fresh.length} new since you were last here` : "Nothing new since you were last here"}</h3>
              {fresh.length > 3 && (
                <Link to={`/teams/${team.slug}`} className="font-bold text-white">
                  See all
                </Link>
              )}
            </div>
          )}
          {shown?.map((s, i) => (
            <Link key={s.key} to={s.href} className={`flex items-baseline gap-3 py-3 ${i > 0 ? "border-t border-white/10" : ""}`}>
              <span className="min-w-0 flex-1 text-base font-semibold leading-[1.35] line-clamp-2">{s.text}</span>
              <span className="shrink-0 text-xs text-white/60">{timeAgo(s.at)}</span>
            </Link>
          ))}
          {shown?.length === 0 && <p className="py-3 text-sm text-white/70">No other news from the {team.shortName} right now.</p>}
        </div>
        {alerts.following && !asked && gameSoon ? (
          <ScoresAsk onDone={() => setAsked(true)} />
        ) : alerts.following ? (
          <Link to="/alerts" className="flex items-center justify-between border-t border-white/15 py-3.5 text-sm text-white/80">
            Alerts are on
            <span className="font-bold text-white">Choose what you get</span>
          </Link>
        ) : (
          <AlertsRow team={team} busy={alerts.busy} error={alerts.error} onTap={alerts.toggle} />
        )}
      </div>
    </section>
    </>
  );
}
