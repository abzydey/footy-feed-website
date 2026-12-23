import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { api, Game } from "../lib/api";
import { RowListSkeleton } from "../components/ui/Skeleton";
import TeamBadge from "../components/TeamBadge";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import { needsLivePolling, usePolling } from "../lib/liveGamePolling";
import { kickoffTimeTbc } from "../lib/sydneyTime";

const LIVE_POLL_MS = 20_000;

// One game as a card: a club each side, the time or score in the middle.
function GameRow({ game }: { game: Game }) {
  const d = new Date(game.kickoffAt);
  const played = game.status !== "SCHEDULED";
  const side = (team: Game["homeTeam"], away: boolean) => (
    <span className={`flex min-w-0 flex-1 items-center gap-2 ${away ? "flex-row-reverse text-right" : ""}`}>
      <TeamBadge team={team} size="sm" />
      <span className="min-w-0 font-bold text-[14.5px] lg:text-[16px] leading-tight text-white">{team.shortName}</span>
    </span>
  );
  return (
    <Link to={`/games/${game.id}`} className="block rounded-[22px] border border-white/[.07] bg-surface px-4 pt-4 pb-3">
      <span className="flex items-center gap-2">
        {side(game.homeTeam, false)}
        <span className="shrink-0 text-center">
          <span className="block font-display italic font-black text-[18px] leading-none text-white tabular-nums whitespace-nowrap">
            {played
              ? `${game.homeScore ?? 0}–${game.awayScore ?? 0}`
              : kickoffTimeTbc(game.kickoffAt)
                ? "TBC"
                : d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
          </span>
          <span className={`mt-1 block text-[12px] font-semibold ${game.status === "LIVE" ? "text-brand-siren" : "text-slate-400"}`}>
            {game.status === "LIVE"
              ? `● Live${game.liveClock ? ` ${game.liveClock}` : ""}`
              : d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
          </span>
        </span>
        {side(game.awayTeam, true)}
      </span>
      {(game.venue || game.weatherFlag) && (
        <span className="mt-3 block border-t border-white/[.06] pt-2.5 text-center text-[12px] text-slate-400 truncate">
          {game.venue}
          {game.weatherFlag && ` · ☔ ${game.weatherNote ?? "Weather-affected"}`}
        </span>
      )}
    </Link>
  );
}

const ChevronLeft = () => (
  <svg width="7" height="11" viewBox="0 0 7 11" fill="none" className="shrink-0">
    <path d="M6 1L1.5 5.5L6 10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ChevronRight = () => (
  <svg width="7" height="11" viewBox="0 0 7 11" fill="none" className="shrink-0">
    <path d="M1 1L5.5 5.5L1 10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Defaults to the current round — same definition as Home's next-game card
// and the Team Lists page (GET /games/current-round: the round of the next
// future kickoff, or the most recently played round once the season's
// fixtures are all done). Previous/next arrows step through every round
// that has at least one fixture (GET /games/rounds, chronological by that
// round's earliest kickoff — not sorted as text, so "Round 10" doesn't sort
// before "Round 9") for browsing back through past rounds.
export default function GamesPage() {
  const [rounds, setRounds] = useState<string[] | null>(null);
  const [round, setRound] = useState<string | null>(null);
  const [games, setGames] = useState<Game[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useDocumentMeta({
    title: round ? `${round} Fixtures` : "Fixtures",
    description: "NRL fixtures and results by round — kickoff times, venues, and full-time scores for every club.",
    path: "/games",
  });

  // Resolve the initial round once, from the same source as Home/Team Lists.
  useEffect(() => {
    Promise.all([api.getCurrentRoundLineups(), api.listRounds()])
      .then(([current, allRounds]) => {
        setRound(current.round);
        setRounds(allRounds);
      })
      .catch((err) => setError(err.message));
  }, []);

  // Re-fetch whenever the selected round changes (including the first time
  // it's resolved above).
  useEffect(() => {
    if (!round) return;
    setGames(null);
    api.listGames(round).then(setGames).catch((err) => setError(err.message));
  }, [round]);

  const gamesRef = useRef(games);
  gamesRef.current = games;
  const roundRef = useRef(round);
  roundRef.current = round;

  // Keeps scores/LIVE badges current for whichever round is on screen — see
  // liveGamePolling.ts. Harmless no-op tick for a round with nothing live or
  // imminent (finished rounds, or one still days away).
  usePolling(() => {
    const currentRound = roundRef.current;
    if (currentRound && gamesRef.current?.some(needsLivePolling)) {
      api.listGames(currentRound).then(setGames).catch(() => {});
    }
  }, LIVE_POLL_MS);

  const roundIndex = rounds && round ? rounds.indexOf(round) : -1;
  const hasPrev = roundIndex > 0;
  const hasNext = rounds !== null && roundIndex >= 0 && roundIndex < rounds.length - 1;

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-5">
      <h1 className="font-display italic font-black text-[32px] lg:text-[40px] leading-tight tracking-tight text-white">Games</h1>

      {rounds && round && (
        <div className="flex items-center justify-between gap-2 rounded-full bg-surface border border-white/[.07] px-2 py-1.5">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => hasPrev && setRound(rounds[roundIndex - 1])}
            className="flex items-center justify-center h-10 w-10 rounded-full text-white/60 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent transition-colors duration-150"
            aria-label="Previous round"
          >
            <ChevronLeft />
          </button>
          <span className="text-[15px] font-bold text-white">{round}</span>
          <button
            type="button"
            disabled={!hasNext}
            onClick={() => hasNext && setRound(rounds[roundIndex + 1])}
            className="flex items-center justify-center h-10 w-10 rounded-full text-white/60 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent transition-colors duration-150"
            aria-label="Next round"
          >
            <ChevronRight />
          </button>
        </div>
      )}

      {error && <p className="text-red-400 text-sm">{error}</p>}
      {!games && !error && <RowListSkeleton count={5} />}
      {games && games.length === 0 && <p className="text-slate-500 text-sm">No games scheduled yet.</p>}
      <div className="space-y-3">
        {games?.map((game) => (
          <GameRow key={game.id} game={game} />
        ))}
      </div>
    </div>
  );
}
