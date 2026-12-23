import { ReactNode, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Game } from "../lib/api";
import ClubCanvas from "./ClubCanvas";
import TeamBadge from "./TeamBadge";
import { MorphLink } from "../lib/morph";
import { kickoffTimeTbc } from "../lib/sydneyTime";

// "2d 06h" / "6h 12m" / "12m" until kickoff.
function countdownTo(iso: string, now: number): string {
  const ms = Math.max(0, new Date(iso).getTime() - now);
  const d = Math.floor(ms / 86_400_000);
  const h = Math.floor((ms % 86_400_000) / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  if (d > 0) return `${d}d ${String(h).padStart(2, "0")}h`;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  return `${m}m`;
}

export function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

function kickoffLabel(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
  const time = kickoffTimeTbc(iso) ? "Time TBC" : d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return `${day} · ${time}`;
}

function HeroTeam({ team, align, linkTeam }: { team: Game["homeTeam"]; align: "start" | "end"; linkTeam: boolean }) {
  const name = (
    <span className="font-display italic font-black text-[19px] leading-tight text-white truncate max-w-full lg:text-[32px] uppercase">
      {team.shortName}
    </span>
  );
  return (
    <div
      className={`flex flex-col items-center gap-2 min-w-0 lg:flex-row lg:gap-4 ${
        align === "end" ? "lg:flex-row-reverse lg:text-right" : ""
      }`}
    >
      <TeamBadge team={team} size="xl" />
      {linkTeam ? (
        <Link to={`/teams/${team.slug}`} className="min-w-0 max-w-full truncate hover:opacity-80">
          {name}
        </Link>
      ) : (
        name
      )}
    </div>
  );
}

interface MatchHeroProps {
  game: Game;
  // Home: the whole card opens the game page. On the game page itself it
  // isn't a link — the team names link to their team pages instead.
  linkTo?: string;
  // Extra rows under the scoreline, e.g. the try scorers on the game page.
  children?: ReactNode;
}

// One match card for every state: a countdown before kickoff, the live
// score and clock during the game, the final score after. The two clubs'
// colours clash behind it. Used on Home, the game page and Finals.
export default function MatchHero({ game, linkTo, children }: MatchHeroProps) {
  const live = game.status === "LIVE";
  const finished = game.status === "FULL_TIME";
  const now = useNow(30_000);

  const status = live
    ? { text: `● Live${game.liveClock ? ` · ${game.liveClock}` : ""}`, cls: "text-brand-siren" }
    : finished
      ? {
          // A finished Grand Final names the premiers instead of "Full time".
          text:
            /grand final/i.test(game.round) && game.homeScore != null && game.awayScore != null && game.homeScore !== game.awayScore
              ? `🏆 ${(game.homeScore > game.awayScore ? game.homeTeam : game.awayTeam).shortName} · Premiers`
              : "Full time",
          cls: "text-white/80",
        }
      : { text: kickoffLabel(game.kickoffAt), cls: "text-white/80" };

  const body = (
    <>
      <ClubCanvas team={game.homeTeam} away={game.awayTeam} />
      <div className="relative px-5 pt-5 pb-5 lg:px-7 lg:pt-[22px] lg:pb-6 flex flex-col gap-4 lg:gap-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[14px] lg:text-[16px] font-bold text-white">
            {game.round}
          </span>
          <span className={`text-[12.5px] lg:text-[14px] font-semibold ${status.cls}`}>{status.text}</span>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-3 items-center">
          <HeroTeam team={game.homeTeam} align="start" linkTeam={!linkTo} />
          <div className="flex flex-col items-center gap-0.5">
            <span className="font-display italic font-black text-[34px] lg:text-[56px] leading-none text-white tabular-nums whitespace-nowrap">
              {live || finished ? `${game.homeScore ?? 0}–${game.awayScore ?? 0}` : countdownTo(game.kickoffAt, now)}
            </span>
            <span className="text-[12px] lg:text-[13px] font-semibold text-white/75">
              {live ? "Score" : finished ? "Final" : "to kick-off"}
            </span>
          </div>
          <HeroTeam team={game.awayTeam} align="end" linkTeam={!linkTo} />
        </div>

        {children}

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/15">
          <span className="text-[12.5px] lg:text-[13.5px] text-white/75 truncate">
            {game.venue}
            {game.weatherFlag && <span title={game.weatherNote ?? "Weather-affected fixture"}> · ☔ {game.weatherNote ?? ""}</span>}
          </span>
          {linkTo && <span className="shrink-0 text-[12.5px] lg:text-[14px] font-bold text-white">Match centre →</span>}
        </div>
      </div>
    </>
  );

  const shell = "force-dark poster relative block rounded-[26px] overflow-hidden text-white";
  return linkTo ? (
    <MorphLink to={linkTo} page="game" state={{ game }} className={shell}>
      {body}
    </MorphLink>
  ) : (
    <div className={shell}>{body}</div>
  );
}
