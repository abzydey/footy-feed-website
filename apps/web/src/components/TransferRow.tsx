import { ReactNode } from "react";
import { Link } from "react-router-dom";

import { Transfer, TransferTeam } from "../lib/api";
import TeamBadge from "./TeamBadge";

const KIND_LABEL: Record<Transfer["kind"], string> = {
  SIGNED: "Signed",
  RE_SIGNED: "Re-signed",
  UPGRADED: "Upgraded",
  RELEASED: "Released",
  RETIRED: "Retired",
};

// Re-signings in violet, arrivals white, departures dimmed — wins/losses
// stay typographic per the brand rules, never red/green.
const KIND_CLASS: Record<Transfer["kind"], string> = {
  SIGNED: "text-white bg-white/[.08]",
  RE_SIGNED: "text-brand-violet bg-brand-violet/[.12]",
  UPGRADED: "text-white bg-white/[.08]",
  RELEASED: "text-white/55 bg-white/[.05]",
  RETIRED: "text-white/55 bg-white/[.05]",
};

const name = (team: TransferTeam | null, label: string | null) => team?.shortName ?? label ?? null;

// "Storm → Cowboys", "Stays at Knights", "Raiders → St Helens".
function routeText(t: Transfer): string {
  const from = name(t.fromTeam, t.fromLabel);
  const to = name(t.toTeam, t.toLabel);
  if (t.kind === "RE_SIGNED") return `Stays at ${to ?? "club"}`;
  if (t.kind === "SIGNED") return from ? `${from} → ${to}` : `Joins ${to}`;
  if (t.kind === "UPGRADED") return from && from !== to ? `${from} → ${to}` : `Upgraded by the ${to ?? "club"}`;
  if (t.kind === "RETIRED") return `Retires from ${from}`;
  return to ? `${from} → ${to}` : `Leaves ${from}`;
}

function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

// One player move. A deal the club has announced opens its poster
// (/signings/:id), which links to his page and the story. The badge is the club the move is "for" (the new or
// staying club; the old club for a release/retirement). Anything else opens
// the player's page (owner, 12 Dec 2026: every player should be tappable), which
// lists the move and its story; a player without a page opens the story it
// came from: a Full Set article in-app, anything else on the outlet's site.
export default function TransferRow({ transfer: t, divider = true }: { transfer: Transfer; divider?: boolean }) {
  const badgeTeam = t.kind === "RELEASED" || t.kind === "RETIRED" ? t.fromTeam : t.toTeam;

  const content: ReactNode = (
    <>
      {badgeTeam ? (
        <TeamBadge team={badgeTeam} size="sm" />
      ) : (
        // A club outside the NRL (Leeds, St Helens…): the same shield, no club colours.
        <TeamBadge team={{ slug: "", shortName: "", primaryColor: null }} size="sm" />
      )}
      <span className="min-w-0 flex-1 flex flex-col gap-[1px]">
        {/* One chip per row, so a player's name never gets cut off: a deal the
            club hasn't announced shows Reported or Cooling-off in place of
            Signed (the line below already says where he's going). */}
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
          <span className="font-bold text-[14px] text-white">{t.player}</span>
          {!t.reported && (
            <span className={`shrink-0 rounded-full px-2 py-[2px] text-[10px] font-extrabold uppercase tracking-wider ${KIND_CLASS[t.kind]}`}>
              {KIND_LABEL[t.kind]}
            </span>
          )}
          {t.reported && (
            <span
              className="shrink-0 rounded-full px-2 py-[1px] text-[10px] font-extrabold uppercase tracking-wider text-brand-violet border border-dashed border-brand-violet/60"
              title={t.coolingOff ? "Signed, in the cooling-off period before the club can announce it" : "Reported, not yet confirmed by the club"}
            >
              {t.coolingOff ? "Cooling-off" : "Reported"}
            </span>
          )}
        </span>
        <span className="text-[12.5px] text-slate-400 truncate">
          {routeText(t)}
          {t.contractUntil ? ` · until ${t.contractUntil}` : ""}
        </span>
      </span>
      <span className="shrink-0 text-[11.5px] font-semibold text-slate-500">{shortDate(t.announcedAt)}</span>
    </>
  );

  const cls = `flex items-center gap-3 py-[11px] ${divider ? "border-t border-white/[.05]" : ""}`;
  if (!t.reported && t.toTeam && (t.kind === "SIGNED" || t.kind === "RE_SIGNED" || t.kind === "UPGRADED")) {
    return (
      <Link to={`/signings/${t.id}`} className={`${cls} hover:opacity-80`}>
        {content}
      </Link>
    );
  }
  if (t.playerSlug) {
    return (
      <Link to={`/players/${t.playerSlug}`} className={`${cls} hover:opacity-80`}>
        {content}
      </Link>
    );
  }
  const ev = t.event;
  if (ev?.isOriginalArticle && ev.slug) {
    return (
      <Link to={`/news/${ev.slug}`} className={`${cls} hover:opacity-80`}>
        {content}
      </Link>
    );
  }
  if (ev?.sourceUrl) {
    return (
      <a href={ev.sourceUrl} target="_blank" rel="noreferrer" className={`${cls} hover:opacity-80`}>
        {content}
      </a>
    );
  }
  return <div className={cls}>{content}</div>;
}
