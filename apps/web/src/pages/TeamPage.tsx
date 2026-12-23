import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Best19Link from "../components/Best19Link";
import ClubSnapshot from "../components/ClubSnapshot";
import SquadView from "../components/SquadView";

import { api, EventItem, Game, LadderRow, Player, Team, TeamListStages } from "../lib/api";
import { ordinal } from "../lib/format";
import { isNativeApp, isStandalone, tapHaptic } from "../lib/platform";
import { teamColors } from "../lib/teamBadge";
import EventCard from "../components/EventCard";
import ClubCanvas from "../components/ClubCanvas";
import FollowButton from "../components/FollowButton";
import TeamBadge from "../components/TeamBadge";
import TeamListCard from "../components/TeamListCard";
import TeamMovesCard from "../components/TeamMovesCard";
import { FeedSkeleton } from "../components/ui/Skeleton";
import { SITE_URL, useDocumentMeta, useJsonLd } from "../lib/useDocumentMeta";
import { kickoffTimeTbc } from "../lib/sydneyTime";
import { usePlayerSlugs } from "../lib/playerLinks";

// Brand rule: no green/amber/red status colours — Siren (the one warm
// accent) is reserved for things that matter right now, which "OUT" for an
// upcoming match genuinely is. A pending "questionable" call isn't, so it
// stays neutral/typographic like everything else.
const INJURY_COLOR: Record<string, string> = {
  QUESTIONABLE: "text-white/50",
  OUT: "text-brand-siren",
  INJURED: "text-brand-siren",
  SUSPENDED: "text-brand-siren",
};

const TEAM_TABS = ["Overview", "Squad", "Fixtures", "Stats"] as const;
type TeamTab = (typeof TEAM_TABS)[number];

function formatKickoff(iso: string) {
  if (kickoffTimeTbc(iso)) {
    return `${new Date(iso).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}, time TBC`;
  }
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** One row of a team's own fixture list — opponent, home/away, date, venue, and the score once available. */
function FixtureRow({ team, game }: { team: Team; game: Game }) {
  const isHome = game.homeTeam.id === team.id;
  const opponent = isHome ? game.awayTeam : game.homeTeam;
  const hasScore = game.status !== "SCHEDULED";
  const ownScore = hasScore ? (isHome ? game.homeScore : game.awayScore) : null;
  const oppScore = hasScore ? (isHome ? game.awayScore : game.homeScore) : null;

  return (
    <Link
      to={`/games/${game.id}`}
      className="block border-b border-white/10 hover:bg-white/[0.03] transition-colors duration-150 active:scale-[0.99] py-4"
    >
      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
        <span className="font-bold text-brand-heliotrope uppercase tracking-wider">{game.round}</span>
        <span>{formatKickoff(game.kickoffAt)}</span>
      </div>
      <div className="font-display font-extrabold text-lg text-white tracking-tight">
        {isHome ? "vs" : "@"} {opponent.shortName}
        {hasScore && (
          <span className="ml-2 text-slate-300 font-semibold text-base">
            {ownScore}–{oppScore}
          </span>
        )}
        {game.status === "LIVE" && (
          <span className="ml-2 text-[10px] font-bold uppercase tracking-wider text-brand-siren animate-pulse align-middle">
            ● Live{game.liveClock ? ` ${game.liveClock}` : ""}
          </span>
        )}
      </div>
      {game.venue && <div className="text-xs text-slate-500 mt-0.5">{game.venue}</div>}
    </Link>
  );
}

export default function TeamPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const slugFor = usePlayerSlugs();
  const [data, setData] = useState<{
    team: Team;
    players: Player[];
    currentGame: Game | null;
    lineupStages: TeamListStages | null;
    lastGame: Game | null;
    nextFixture: Game | null;
    recentEvents: EventItem[];
    socialPosts: EventItem[];
  } | null>(null);
  const [ladderRow, setLadderRow] = useState<LadderRow | null>(null);
  const [ladderLoaded, setLadderLoaded] = useState(false);
  const [allGames, setAllGames] = useState<Game[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  // ?tab=squad opens straight on the contract grid (linked from Players).
  const [searchParams] = useSearchParams();
  const startTab = TEAM_TABS.find((t) => t.toLowerCase() === searchParams.get("tab")?.toLowerCase());
  const [teamTab, setTeamTab] = useState<TeamTab>(startTab ?? "Overview");

  useEffect(() => {
    if (!slug) return;
    setData(null);
    api.getTeamBrief(slug).then(setData).catch((err) => setError(err.message));
  }, [slug]);

  // Whole-season game list for the Fixtures tab — same data source as the
  // Games page/admin, just filtered client-side to this team rather than a
  // dedicated per-team endpoint (the full list is already small enough).
  // Fetched when that tab is opened: it's the biggest list on the site.
  useEffect(() => {
    if (teamTab !== "Fixtures" || allGames) return;
    api.listGames().then(setAllGames).catch(() => setAllGames([]));
  }, [teamTab, allGames]);

  useEffect(() => {
    if (!data) return;
    api
      .getLadder()
      .then((ladder) => setLadderRow(ladder.rows.find((r) => r.team.id === data.team.id) ?? null))
      .catch(() => setLadderRow(null))
      .finally(() => setLadderLoaded(true));
  }, [data]);

  useDocumentMeta({
    title: data ? data.team.name : "Team",
    description: data
      ? `${data.team.name} on Full Set — team lists, injury news, fixtures, and ladder position, updated in real time.`
      : "Team news, lists, and fixtures on Full Set.",
    path: slug ? `/teams/${slug}` : undefined,
    noindex: Boolean(error),
  });
  useJsonLd(
    useMemo(
      () =>
        data
          ? {
              "@context": "https://schema.org",
              "@type": "SportsTeam",
              name: data.team.name,
              sport: "Rugby league",
              memberOf: { "@type": "SportsOrganization", name: "National Rugby League" },
              url: `${SITE_URL}/teams/${data.team.slug}`,
            }
          : null,
      [data]
    )
  );

  if (error) return <p className="p-4 text-red-400 text-sm">{error}</p>;

  if (!data) {
    // Opened from a list: the club is already known, so its header shows now.
    const known = (location.state as { team?: Team } | null)?.team;
    return (
      // Same heights as the header, tabs and first cards, so nothing jumps.
      <div key="loading" className="min-h-screen">
        {known?.slug === slug && known ? (
          <div className="morph-hero force-dark relative h-[199px] overflow-hidden px-5 pt-[60px] text-white">
            <ClubCanvas team={known} />
            <div className="relative max-w-3xl mx-auto flex items-center gap-3.5">
              <TeamBadge team={known} size="xl" />
              <div className="font-display italic font-black text-[36px] lg:text-[46px] leading-[.95] tracking-[.01em] uppercase">
                {known.name.endsWith(known.shortName) && known.name !== known.shortName && (
                  <>
                    {known.name.slice(0, -known.shortName.length).trim()}
                    <br />
                  </>
                )}
                {known.shortName}
              </div>
            </div>
          </div>
        ) : (
          <div className="h-[199px] bg-surface animate-pulse" />
        )}
        <div className="max-w-3xl mx-auto p-4 space-y-6">
          <div className="h-[44px] bg-surface rounded-xl animate-pulse" />
          <div className="h-[362px] bg-surface rounded-[18px] animate-pulse" />
          <FeedSkeleton count={2} />
        </div>
      </div>
    );
  }

  const { team, players, currentGame, lineupStages, lastGame, nextFixture, recentEvents, socialPosts } = data;

  // "Brisbane Broncos" -> "Brisbane" / "Broncos" — name always ends with
  // shortName in the seeded data, so this derives the design's two-line
  // team name split without a separate field.
  const line1 = team.name.endsWith(team.shortName)
    ? team.name.slice(0, team.name.length - team.shortName.length).trim()
    : "";

  const injured = players.filter((p) => p.currentStatus !== "AVAILABLE" && p.currentStatus !== "UNKNOWN");
  const form = ladderRow?.form ? ladderRow.form.split("") : [];
  const opponent = currentGame && (currentGame.homeTeam.id === team.id ? currentGame.awayTeam : currentGame.homeTeam);

  // The round has moved on — currentGame (whichever game this team's latest
  // LINEUP_CHANGE belongs to) is finished — so the card below is showing
  // real but historical data. True regardless of whether nextFixture exists:
  // it used to require one, which meant a team with no next fixture at all
  // (missed the finals, season over for them) never tripped this and just
  // kept showing last week's list with no indication it was stale — exactly
  // backwards, since "no next fixture" is the strongest case for "this
  // definitely isn't current" of the two.
  const isStaleTeamList = currentGame?.status === "FULL_TIME";
  // Off-season: the last list is from a finished season and the next game is
  // in a new one (e.g. the 2026 Round 27 list still showing in December
  // once the 2027 draw is loaded). Treated like "no next fixture": the team
  // list section hides and the club's moves lead instead.
  // A club with no list at all yet (the Bears before their first season)
  // counts too until its first game is a fortnight away, rather than
  // showing an empty "No team list logged yet".
  const isOffSeason =
    (isStaleTeamList &&
      (!nextFixture || new Date(nextFixture.kickoffAt).getFullYear() !== new Date(currentGame!.kickoffAt).getFullYear())) ||
    (!currentGame && (!nextFixture || new Date(nextFixture.kickoffAt).getTime() - Date.now() > 14 * 24 * 60 * 60 * 1000));
  const nextOpponent = nextFixture && (nextFixture.homeTeam.id === team.id ? nextFixture.awayTeam : nextFixture.homeTeam);

  const teamGames = (allGames ?? []).filter((g) => g.homeTeam.id === team.id || g.awayTeam.id === team.id);
  const upcomingGames = teamGames
    .filter((g) => g.status === "SCHEDULED")
    .sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime());
  const pastGames = teamGames
    .filter((g) => g.status !== "SCHEDULED")
    .sort((a, b) => new Date(b.kickoffAt).getTime() - new Date(a.kickoffAt).getTime());

  const lastResult = (() => {
    if (!lastGame || lastGame.homeScore == null || lastGame.awayScore == null) return null;
    const isHome = lastGame.homeTeam.id === team.id;
    const ownScore = isHome ? lastGame.homeScore : lastGame.awayScore;
    const oppScore = isHome ? lastGame.awayScore : lastGame.homeScore;
    const lastOpponent = isHome ? lastGame.awayTeam : lastGame.homeTeam;
    const letter = ownScore > oppScore ? "W" : ownScore < oppScore ? "L" : "D";
    return { gameId: lastGame.id, letter, ownScore, oppScore, opponentShortName: lastOpponent.shortName };
  })();
  // Brand rule: wins/losses are typographic, never colour-coded.
  const LAST_RESULT_COLOR: Record<string, string> = { W: "text-white", L: "text-white", D: "text-white" };

  return (
    <div>
      <div className="morph-hero force-dark relative overflow-hidden px-5 pt-5 pb-6 text-white">
        <ClubCanvas team={team} />
        <div className="relative">
        <div className="max-w-3xl mx-auto flex items-center justify-between mb-4">
          {/* In the app the top bar already has a Back arrow. */}
          {isNativeApp || isStandalone ? <span /> : (
          <button type="button" onClick={() => navigate(-1)} aria-label="Back" className="text-white/70 hover:text-white transition-colors duration-150">
            <svg width="20" height="16" viewBox="0 0 20 16" fill="none">
              <path d="M8 1L1 8l7 7M1 8h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          )}
          <FollowButton targetType="TEAM" targetId={team.id} label="Follow" followingLabel="Following" glass />
        </div>

        <div className="max-w-3xl mx-auto flex items-center gap-3.5">
          <TeamBadge team={team} size="xl" />
          <div className="min-w-0">
            <h1 className="font-display italic font-black text-[36px] lg:text-[46px] leading-[.95] tracking-[.01em] text-white uppercase">
              {line1 && (
                <>
                  {line1}
                  <br />
                </>
              )}
              {team.shortName}
            </h1>
            {!ladderLoaded && <div className="h-4 mt-1.5" aria-hidden="true" />}
            {ladderRow && (
              <div className="flex items-center gap-2 text-[13px] font-semibold text-white/80 mt-1.5">
                <span>{ordinal(ladderRow.rank)}</span>
                <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                <span>
                  {ladderRow.wins}W-{ladderRow.losses}L
                </span>
                <span className="w-[3px] h-[3px] rounded-full bg-white/40" />
                <span>{ladderRow.pointsDifferential > 0 ? `+${ladderRow.pointsDifferential}` : ladderRow.pointsDifferential}</span>
              </div>
            )}
            {lastResult && (
              <Link
                to={`/games/${lastResult.gameId}`}
                className="block text-[13px] font-semibold text-white/80 hover:text-white mt-1 transition-colors duration-150"
              >
                Last:{" "}
                <span className={`font-bold ${LAST_RESULT_COLOR[lastResult.letter]}`}>
                  {lastResult.letter} {lastResult.ownScore}-{lastResult.oppScore}
                </span>{" "}
                vs {lastResult.opponentShortName}
              </Link>
            )}
          </div>
        </div>

        {form.length > 0 && (
          <div className="max-w-3xl mx-auto flex items-center gap-2.5 mt-[18px]">
            <span className="font-display font-bold text-[11px] tracking-[.14em] text-white/42">FORM</span>
            <div className="flex gap-1.5">
              {form.map((r, i) => (
                <span
                  key={i}
                  // Brand rule: wins/losses are typographic, never coloured —
                  // W is the brighter chip, L the dimmer one, distinguished
                  // by the letter itself.
                  className={`w-[22px] h-[22px] rounded-md flex items-center justify-center font-display font-bold text-xs border ${
                    r === "W"
                      ? "bg-white/10 border-white/[.26] text-white"
                      : r === "L"
                        ? "bg-transparent border-white/[.12] text-white/42"
                        : "bg-white/10 border-white/20 text-white"
                  }`}
                >
                  {r}
                </span>
              ))}
            </div>
            <span className="ml-auto text-[11.5px] font-semibold text-white/42">last {form.length}</span>
          </div>
        )}
        </div>
      </div>

      {/* An iOS-style segmented control rather than three boxed buttons. */}
      <div className="max-w-3xl mx-auto px-4 pt-3 pb-1">
        <div role="tablist" className="flex rounded-xl bg-white/[.05] border border-white/[.06] p-1">
          {TEAM_TABS.map((t) => {
            const active = teamTab === t;
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  tapHaptic();
                  setTeamTab(t);
                }}
                className={`flex-1 text-[13px] font-bold rounded-[9px] py-2 transition-colors duration-150 ${
                  active ? "bg-surface-hover text-white shadow-[0_1px_4px_rgba(0,0,0,0.4)]" : "text-white/50 hover:text-white"
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-3xl mx-auto p-4">
        {teamTab === "Squad" && <SquadView teamSlug={team.slug} teamName={team.shortName} />}

        {teamTab === "Stats" &&
          (ladderRow ? (
            <div className="bg-surface border border-white/[.07] rounded-2xl overflow-hidden">
              <div className="grid grid-cols-4 divide-x divide-white/[.055]">
                {[
                  { label: "Played", value: ladderRow.played },
                  { label: "Won", value: ladderRow.wins },
                  { label: "Lost", value: ladderRow.losses },
                  { label: "Drawn", value: ladderRow.draws },
                ].map((s) => (
                  <div key={s.label} className="text-center py-3.5">
                    <div className="font-display font-black text-xl text-white">{s.value}</div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/42 mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 divide-x divide-white/[.055] border-t border-white/[.055]">
                {[
                  { label: "Points For", value: ladderRow.pointsFor },
                  { label: "Points Against", value: ladderRow.pointsAgainst },
                  {
                    label: "Differential",
                    value: ladderRow.pointsDifferential > 0 ? `+${ladderRow.pointsDifferential}` : ladderRow.pointsDifferential,
                  },
                ].map((s) => (
                  <div key={s.label} className="text-center py-3.5">
                    <div className="font-display font-black text-xl text-white">{s.value}</div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/42 mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-slate-500 text-sm">Season record not available yet.</p>
          ))}

        {teamTab === "Fixtures" && (
          <>
            {!allGames && <FeedSkeleton count={4} />}
            {allGames && teamGames.length === 0 && (
              <p className="text-slate-500 text-sm">No fixtures scheduled yet.</p>
            )}
            {upcomingGames.length > 0 && (
              <>
                <h2 className="section-title mb-2.5">
                  Upcoming
                </h2>
                <div>
                  {upcomingGames.map((game) => (
                    <FixtureRow key={game.id} team={team} game={game} />
                  ))}
                </div>
              </>
            )}
            {pastGames.length > 0 && (
              <>
                <h2 className="section-title mt-[26px] mb-2.5">
                  Past results
                </h2>
                <div>
                  {pastGames.map((game) => (
                    <FixtureRow key={game.id} team={team} game={game} />
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {teamTab === "Overview" && (
          <>
            <ClubSnapshot teamSlug={team.slug} onOpenSquad={() => setTeamTab("Squad")} />
            <Best19Link side={team} className="-mt-2 mb-[26px]" />
            {/* No games left this season: lead with the club's off-season
                moves instead (the team list section below hides itself). */}
            {(!nextFixture || isOffSeason) && <TeamMovesCard teamId={team.id} teamSlug={team.slug} teamName={team.shortName} />}
            {/* A team with no next fixture at all is eliminated — season
                over for them. Per direct request, that case drops the team
                list section entirely (no banner, no heading, no stale
                roster card) rather than relabeling it — Overview just opens
                straight on Injury list/News/Social for a team that's out.
                A team still alive (nextFixture exists, list just not
                released yet for the next round) keeps the normal
                stale-list banner + card below, unchanged. */}
            {isOffSeason ? null : (
              <>
                {isStaleTeamList && nextFixture && nextOpponent && (
                  <div className="rounded-lg border border-dashed border-white/15 px-3.5 py-3 mb-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Last team list — {nextFixture.round} team list not yet released
                    </p>
                    <Link
                      to={`/games/${nextFixture.id}`}
                      className="block text-[12.5px] font-semibold text-white/70 hover:text-white mt-1.5 transition-colors duration-150"
                    >
                      Next: {team.shortName} vs {nextOpponent.shortName},{" "}
                      {new Date(nextFixture.kickoffAt).toLocaleDateString(undefined, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}
                    </Link>
                  </div>
                )}
                <div className="mb-2.5">
                  <h2 className="section-title">
                    {currentGame && opponent ? `Team list for ${team.shortName} vs ${opponent.shortName}` : "Team list"}
                  </h2>
                  {currentGame && opponent && (
                    <Link
                      to={`/games/${currentGame.id}`}
                      className="text-[11.5px] font-semibold text-white/42 hover:text-white transition-colors duration-150"
                    >
                      {currentGame.round} ·{" "}
                      {new Date(currentGame.kickoffAt).toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </Link>
                  )}
                </div>

                {currentGame && lineupStages ? (
                  <TeamListCard team={team} stages={lineupStages} kickoffAt={currentGame.kickoffAt} />
                ) : (
                  <p className="text-slate-500 text-sm">No team list logged yet.</p>
                )}
              </>
            )}

            <h2 className="section-title mt-[26px] mb-2.5">
              Injury list
            </h2>
            {injured.length === 0 ? (
              <p className="text-slate-500 text-sm">No injuries reported.</p>
            ) : (
              <div className="bg-surface border border-white/[.07] rounded-2xl overflow-hidden">
                {injured.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between gap-2.5 px-3.5 py-3 border-b border-white/[.055] last:border-0"
                  >
                    <span className="flex flex-col gap-0.5 min-w-0">
                      {slugFor(player.name) ? (
                        <Link to={`/players/${slugFor(player.name)}`} className="text-[13.5px] font-bold text-white truncate hover:text-brand-hover">
                          {player.name}
                        </Link>
                      ) : (
                        <span className="text-[13.5px] font-bold text-white truncate">{player.name}</span>
                      )}
                      <span className="text-[11px] font-medium text-white/42 truncate">
                        {player.currentStatusNote ?? "No details provided"}
                      </span>
                    </span>
                    <span className={`shrink-0 text-[11px] font-extrabold tracking-[.04em] uppercase whitespace-nowrap ${INJURY_COLOR[player.currentStatus] ?? "text-white/50"}`}>
                      {player.currentStatus}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {recentEvents.length > 0 && (
              <>
                <h2 className="section-title mt-[26px] mb-2.5">
                  {team.shortName} news
                </h2>
                <div>
                  {recentEvents.map((event) => (
                    <EventCard key={event.id} event={event} compact />
                  ))}
                </div>
              </>
            )}

            {socialPosts.length > 0 && (
              <>
                <h2 className="section-title mt-[26px] mb-2.5">
                  Social
                </h2>
                <div>
                  {socialPosts.map((post) => (
                    <EventCard key={post.id} event={post} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
