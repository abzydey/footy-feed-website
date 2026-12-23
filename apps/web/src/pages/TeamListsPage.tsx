import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api, RoundLineups } from "../lib/api";
import TeamBadge from "../components/TeamBadge";
import TeamListCard from "../components/TeamListCard";
import PageHero from "../components/ui/PageHero";
import SectionLabel from "../components/ui/SectionLabel";
import { FeedSkeleton } from "../components/ui/Skeleton";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import { LISTS_DUE_MS } from "../lib/season";
import { kickoffTimeTbc } from "../lib/sydneyTime";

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

// Every game in the current round, all in one scrollable page — same
// per-team INITIAL/24HR/FINAL stage tracker as an individual game page (see
// GamePage.tsx), just for the whole round at once instead of one match at a
// time. "Current round" is whatever GET /games/current-round resolves to
// (see routes/games.ts) — the round of the next kickoff, or the most
// recently played one once the season's done.
export default function TeamListsPage() {
  const [data, setData] = useState<RoundLineups | null>(null);
  const [error, setError] = useState<string | null>(null);

  useDocumentMeta({
    title: "Team Lists",
    description: "Official NRL team lists for the current round — Initial, 24hr, and Final, as they're released.",
    path: "/team-lists",
  });

  useEffect(() => {
    api.getCurrentRoundLineups().then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="p-4 text-red-400 text-sm">{error}</p>;

  if (!data) {
    return (
      <div className="max-w-3xl mx-auto p-4 space-y-6">
        <div className="space-y-2">
          <div className="h-3 w-20 bg-white/10 rounded animate-pulse" />
          <div className="h-9 w-64 bg-white/10 rounded animate-pulse" />
        </div>
        <FeedSkeleton count={3} />
      </div>
    );
  }

  const upcoming = data.games.filter(({ game }) => game.status !== "FULL_TIME");
  const noListsYet =
    upcoming.length > 0 &&
    upcoming.every(
      ({ game, homeTeamLineup, awayTeamLineup }) =>
        new Date(game.kickoffAt).getTime() - Date.now() > LISTS_DUE_MS &&
        [homeTeamLineup, awayTeamLineup].every((l) => !l.INITIAL && !l.TWENTY_FOUR_HOUR && !l.FINAL)
    );

  // Weeks out from the round: one short list of the matchups, not a page of
  // empty "Pending" boxes.
  if (noListsYet) {
    return (
      <div className="max-w-3xl mx-auto p-4 space-y-5">
        <PageHero eyebrow={data.round ?? undefined} title="Team lists" subtitle="Clubs usually name their teams on the Tuesday before each round." />
        <div className="rounded-[18px] bg-surface border border-white/[.07] px-4">
          {upcoming.map(({ game }, i) => (
            <Link
              key={game.id}
              to={`/games/${game.id}`}
              className={`flex items-center gap-3 py-3 hover:opacity-80 ${i > 0 ? "border-t border-white/[.06]" : ""}`}
            >
              <span className="flex shrink-0">
                <TeamBadge team={game.homeTeam} size="sm" />
                <TeamBadge team={game.awayTeam} size="sm" className="-ml-1.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-bold text-white">
                  {game.homeTeam.shortName} v {game.awayTeam.shortName}
                </span>
                <span className="block text-[12px] text-slate-400 truncate">
                  {formatKickoff(game.kickoffAt)}
                  {game.venue && ` · ${game.venue}`}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-8">
      <PageHero eyebrow={data.round ?? undefined} title="Team lists" subtitle="Every matchup's team list, all in one place." />

      {/* Once a game's finished, its team lists are historical rather than
          something to check ahead of kickoff — they stay fully visible on
          the game's own page (see GamePage.tsx, unaffected by this filter),
          just no longer clutter this "what's coming up" round view. */}
      {data.games.filter(({ game }) => game.status !== "FULL_TIME").length === 0 && (
        <p className="text-slate-500 text-sm">No fixtures found.</p>
      )}

      {data.games
        .filter(({ game }) => game.status !== "FULL_TIME")
        .map(({ game, homeTeamLineup, awayTeamLineup }) => (
          <section key={game.id}>
            <SectionLabel>
              <Link to={`/games/${game.id}`} className="hover:text-white transition-colors duration-150">
                {game.homeTeam.shortName} vs {game.awayTeam.shortName}
              </Link>
            </SectionLabel>
            <p className="text-[11.5px] font-semibold text-white/42 -mt-2 mb-2.5">
              {formatKickoff(game.kickoffAt)}
              {game.venue && ` · ${game.venue}`}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TeamListCard team={game.homeTeam} title={`${game.round} v ${game.awayTeam.shortName}`} stages={homeTeamLineup} kickoffAt={game.kickoffAt} />
              <TeamListCard team={game.awayTeam} title={`${game.round} v ${game.homeTeam.shortName}`} stages={awayTeamLineup} kickoffAt={game.kickoffAt} />
            </div>
          </section>
      ))}
    </div>
  );
}
