import { Link } from "react-router-dom";

import { Team } from "../lib/api";
import { FIELD_SPOTS, markerColors, surnameOf } from "../lib/field";
import { usePlayerSlugs } from "../lib/playerLinks";
import { currentSheet, NumberedPlayer } from "../lib/teamSheet";
import { STAGE_LABEL } from "../lib/teamListStage";

type Props = { team: Team } & NonNullable<ReturnType<typeof currentSheet>>;

// The starting 13 where they play, attacking up the screen, in the club's
// colours, with the bench underneath. The order of the list says who plays
// where; the shirt keeps the player's own number.
export default function TeamField({ team, sheet, stage, changed, out, later }: Props) {
  const slugFor = usePlayerSlugs();
  const { fill, ring, text, turf } = markerColors(team);
  const stateOf = (p: NumberedPlayer) => (out.has(p.name.toLowerCase()) ? "out" : changed.has(p.name.toLowerCase()) ? "new" : "");
  const linkFor = (name: string) => slugFor(name.replace(/\s*\(.*?\)\s*/g, " "));

  return (
    <div className="force-dark overflow-hidden rounded-[18px] text-white" style={{ background: turf }}>
      <div className="relative" style={{ aspectRatio: "10 / 12.4" }}>
        <Pitch />
        {sheet.starters.map((p, i) => {
          const [x, y] = FIELD_SPOTS[i];
          const state = stateOf(p);
          const slug = linkFor(p.name);
          const body = (
            <>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full font-display text-[17px] font-black italic tabular-nums ${state === "out" ? "opacity-40" : ""}`}
                style={{ background: fill, color: text, boxShadow: `0 0 0 2px ${ring}, 0 6px 14px rgb(4 9 27 / .55)` }}
              >
                {p.number}
              </span>
              <span className={`max-w-[104px] truncate ${surnameOf(p.name).length > 12 ? "text-[10.5px]" : "text-[12px]"} font-bold leading-tight [text-shadow:0_1px_3px_rgb(4_9_27/.9)] ${state === "out" ? "line-through opacity-60" : ""}`}>
                {state === "new" && <span className="mr-1 inline-block h-[7px] w-[7px] rounded-full bg-brand-siren" aria-label="Changed" />}
                {surnameOf(p.name)}
              </span>
            </>
          );
          const cls = "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1";
          const style = { left: `${x}%`, top: `${y}%` };
          return slug ? (
            <Link key={i} to={`/players/${slug}`} aria-label={`${p.number}. ${p.name}`} className={cls} style={style}>
              {body}
            </Link>
          ) : (
            <div key={i} className={cls} style={style}>
              {body}
            </div>
          );
        })}
      </div>
      <div className="bg-[rgb(11_21_51/.45)] px-4 pt-3 pb-3.5">
        <div className="text-[13px] font-semibold text-white/75">Bench</div>
        <ul className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
          {sheet.bench.map((p) => {
            const state = stateOf(p);
            const slug = linkFor(p.name);
            const cls = `truncate ${state === "out" ? "line-through opacity-60" : ""}`;
            return (
              <li key={p.number} className="flex min-w-0 items-baseline gap-2 text-[13.5px] font-semibold">
                <span className="w-5 shrink-0 font-display text-[14px] font-black italic tabular-nums text-white/70">{p.number}</span>
                {state === "new" && <span className="h-[7px] w-[7px] shrink-0 self-center rounded-full bg-brand-siren" aria-label="Changed" />}
                {slug ? (
                  <Link to={`/players/${slug}`} className={cls}>
                    {p.name}
                  </Link>
                ) : (
                  <span className={cls}>{p.name}</span>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-2.5 text-[12.5px] leading-snug text-white/70">
          {STAGE_LABEL[stage]}
          {changed.size > 0 && (
            <>
              {" · "}
              <span className="inline-block h-[7px] w-[7px] rounded-full bg-brand-siren" aria-hidden="true" /> changed since the first list
            </>
          )}
        </p>
        {later && <p className="mt-1.5 text-[13px] leading-snug text-white/85">{later}</p>}
      </div>
    </div>
  );
}

// Mown bands and the markings, try line at the top.
export function Pitch() {
  return (
    <svg viewBox="0 0 100 124" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      {[0, 2, 4, 6].map((i) => (
        <rect key={i} x="0" y={i * 17.7} width="100" height="17.7" fill="#fff" opacity=".045" />
      ))}
      <g stroke="#fff" strokeOpacity=".22" strokeWidth=".45" fill="none">
        <path d="M4 0V124M96 0V124M4 35.4H96M4 70.8H96M4 106.2H96" />
        <path d="M16 0V124M84 0V124" strokeDasharray="1.6 3.2" strokeOpacity=".16" />
      </g>
      <defs>
        <linearGradient id="fs-pitch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1533" stopOpacity="0" />
          <stop offset="1" stopColor="#0B1533" stopOpacity=".5" />
        </linearGradient>
      </defs>
      <rect width="100" height="124" fill="url(#fs-pitch)" />
    </svg>
  );
}
