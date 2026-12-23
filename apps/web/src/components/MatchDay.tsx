import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { api, Game, GameDetail, TryScorer } from "../lib/api";
import { surnameOf } from "../lib/field";
import { drawResultCard } from "../lib/playerCard";
import { useHideScores } from "../lib/spoilers";
import { needsLivePolling, usePolling } from "../lib/liveGamePolling";
import { matchDayGame, resultLine } from "../lib/matchDay";
import { MyTeam } from "../lib/myTeam";
import { useRefreshTick } from "../lib/refresh";
import ClubCanvas from "./ClubCanvas";
import LockScreenButton from "./LockScreenButton";
import SharePicture from "./SharePicture";
import { useNow } from "./MatchHero";
import TeamBadge from "./TeamBadge";

// Your club's game today, kept fresh: checked against the clock every minute
// (the day turning over, a game finishing) and every 20 seconds once it's on.
export function useMatchDay(team: MyTeam): { game: Game; detail: GameDetail | null } | null {
  const [games, setGames] = useState<Game[]>([]);
  const [detail, setDetail] = useState<GameDetail | null>(null);
  const refreshTick = useRefreshTick();
  const now = useNow(60_000);

  useEffect(() => {
    api.listGames().then(setGames).catch(() => {});
  }, [refreshTick]);

  const listed = matchDayGame(games, team.slug, now);
  const id = listed?.id;
  const load = useCallback(() => {
    if (id) api.getGame(id).then(setDetail).catch(() => {});
  }, [id]);
  useEffect(() => {
    setDetail(null);
    load();
  }, [load, refreshTick]);
  const current = detail && detail.game.id === id ? detail.game : listed;
  const currentRef = useRef(current);
  currentRef.current = current;
  usePolling(() => {
    if (needsLivePolling(currentRef.current)) load();
  }, 20_000);

  return current ? { game: current, detail: detail && detail.game.id === id ? detail : null } : null;
}

function Clock({ kickoffAt }: { kickoffAt: string }) {
  const now = useNow(1000);
  const left = Math.max(0, new Date(kickoffAt).getTime() - now);
  const two = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(left / 3_600_000);
  const text = left === 0 ? "Kick-off" : `${h > 0 ? `${h}:` : ""}${two(Math.floor(left / 60_000) % 60)}:${two(Math.floor(left / 1000) % 60)}`;
  return <span role="timer">{text}</span>;
}

function Side({ team }: { team: Game["homeTeam"] }) {
  return (
    <Link to={`/teams/${team.slug}`} className="flex min-w-0 flex-col items-center gap-3">
      <TeamBadge team={team} size="xl" />
      <span className={`max-w-full truncate font-display font-black italic uppercase leading-none ${team.shortName.length > 8 ? "text-[19px]" : "text-[23px]"} lg:text-[34px]`}>{team.shortName}</span>
    </Link>
  );
}

function Tries({ tries, align }: { tries: TryScorer[]; align: string }) {
  return (
    <ul className={`min-w-0 flex-1 space-y-1 text-[13.5px] ${align}`}>
      {tries.map((t) => (
        <li key={t.id} className={`flex gap-1.5 ${align ? "justify-end" : ""}`}>
          <span className="truncate">{surnameOf(t.scorer)}</span> <span className="text-white/65 tabular-nums">{t.minute}'</span>
        </li>
      ))}
    </ul>
  );
}

// Match day: the top of Home becomes the game. A clock to kick-off, then the
// live score, then the result.
export default function MatchDay({ game, detail, team }: { game: Game; detail: GameDetail | null; team: MyTeam }) {
  const live = game.status === "LIVE";
  const done = game.status === "FULL_TIME";
  const listsIn = detail && [detail.homeTeamLineup, detail.awayTeamLineup].some((l) => l.INITIAL || l.TWENTY_FOUR_HOUR || l.FINAL);
  const kickoff = new Date(game.kickoffAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const hideScores = useHideScores();
  const [shown, setShown] = useState(false);
  const covered = hideScores && !shown && (live || done);
  const home = game.homeTeam.slug === team.slug;
  const won = done && (home ? (game.homeScore ?? 0) > (game.awayScore ?? 0) : (game.awayScore ?? 0) > (game.homeScore ?? 0));
  const tries = !covered && (live || done) && detail && detail.homeTries.length + detail.awayTries.length > 0;

  return (
    <section aria-label={`${team.shortName} match day`} className="force-dark poster relative overflow-hidden rounded-[26px] text-white">
      <ClubCanvas team={game.homeTeam} away={game.awayTeam} />
      <div className="relative flex min-h-[min(62svh,520px)] flex-col px-5 pt-5 pb-5 lg:min-h-[440px] lg:px-8 lg:pt-7">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-[24px] font-black italic uppercase leading-none">{done ? "Full time" : live ? "Live" : "Match day"}</h2>
          <span className="truncate text-[13.5px] font-semibold text-white/80">{game.round}</span>
        </div>

        <div className="my-auto py-8">
          <div className="grid grid-cols-2 items-start gap-4">
            <Side team={game.homeTeam} />
            <Side team={game.awayTeam} />
          </div>
          <div className="mt-7 text-center">
            {covered ? (
              <button type="button" onClick={() => setShown(true)} className="rounded-full bg-[#fff] px-7 py-3 text-[16px] font-bold text-[#0B1533]">
                Show the score
              </button>
            ) : (
            <div className="font-display text-[72px] font-black italic leading-[.9] tabular-nums tracking-tight lg:text-[104px]" aria-live={live ? "polite" : undefined}>
              {live || done ? `${game.homeScore ?? 0}\u2013${game.awayScore ?? 0}` : <Clock kickoffAt={game.kickoffAt} />}
            </div>
            )}
            <div className={`mt-2.5 text-[15px] font-bold ${live ? "text-brand-siren" : "text-white/85"}`}>
              {live ? `\u25CF Live${game.liveClock ? ` \u00B7 ${game.liveClock}` : ""}` : done ? (covered ? "Tap when you're ready" : resultLine(game)) : `Kick-off ${kickoff}`}
            </div>
          </div>
          {tries && (
            <div className="mt-6 flex gap-5 border-t border-white/15 pt-4 font-semibold">
              <Tries tries={detail.homeTries} align="" />
              <Tries tries={detail.awayTries} align="text-right" />
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          {!done && <LockScreenButton game={game} />}
          {won && !covered && (
            <SharePicture name={`fullset-${team.slug}-win`} draw={(c) => drawResultCard(c, game, detail?.homeTries ?? [], detail?.awayTries ?? [])} variant="solid">
              Share the win
            </SharePicture>
          )}
          <Link to={`/games/${game.id}`} state={{ game }} className="glass block rounded-full py-3 text-center text-[15px] font-bold">
            {listsIn && !live && !done ? "See the teams" : "Match centre"}
          </Link>
          {game.venue && <p className="pt-1 text-center text-[13px] text-white/70">{game.venue}</p>}
        </div>
      </div>
    </section>
  );
}
