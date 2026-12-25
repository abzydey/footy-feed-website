import { useState } from "react";
import { Link } from "react-router-dom";

import { Team } from "../lib/api";
import { useFollow } from "../lib/follows";
import { addTeam, MyTeam, removeTeam } from "../lib/myTeam";
import { tapHaptic } from "../lib/platform";
import { needsIosHomeScreenInstall } from "../lib/push";
import { APP_STORE_URL } from "./AppStoreBadge";
import TeamBadge from "./TeamBadge";

const TILE = "flex flex-col items-center gap-1.5 rounded-2xl py-1.5";
const NAME = "text-xs font-semibold text-slate-300 whitespace-nowrap";
const BUTTON = "rounded-full bg-brand-violet px-4 py-2 text-meta font-bold text-white hover:bg-brand-hover disabled:opacity-60";

// My teams' clubs. Adding one shows its news straight away; alerts are asked
// about afterwards and are never needed (owner, 25 Dec 2026).
export default function MyTeamsBar({ clubs, teams, mainSlug }: { clubs: MyTeam[]; teams: Team[]; mainSlug?: string }) {
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState<Team | null>(null);
  const [removed, setRemoved] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex min-h-[78px] gap-1 overflow-x-auto scrollbar-hide -mx-1">
        {clubs.map((t) => (
          <Link key={t.slug} to={`/teams/${t.slug}`} className={`${TILE} w-[74px] shrink-0`}>
            <TeamBadge team={t} size="md" />
            <span className={NAME}>{t.shortName}</span>
          </Link>
        ))}
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            tapHaptic();
            setOpen(!open);
            setAdded(null);
            setRemoved(null);
          }}
          className={`${TILE} w-[74px] shrink-0`}
        >
          <span aria-hidden="true" className="grid h-[46px] w-[46px] place-items-center rounded-full border border-white/[.18] text-2xl font-semibold text-brand-violet">
            +
          </span>
          <span className={NAME}>Add a club</span>
        </button>
      </div>

      {open && (
        <section className="rounded-[22px] bg-surface border border-white/[.07] p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="card-title">Your clubs</h2>
            <button type="button" onClick={() => setOpen(false)} className="-my-2 px-2 py-2 text-sm font-bold text-brand-violet">
              Done
            </button>
          </div>
          <p role="status" className="mt-0.5 text-meta text-slate-400">
            {removed ?? "Tap a club to add it. Tap one with a tick to remove it."}
          </p>
          <div className="mt-3 grid grid-cols-4 gap-1 sm:grid-cols-6">
            {teams.map((t) => (
              <PickTile
                key={t.id}
                team={t}
                on={clubs.some((c) => c.slug === t.slug)}
                main={t.slug === mainSlug}
                onAdded={() => {
                  setAdded(t);
                  setOpen(false);
                }}
                onRemoved={setRemoved}
              />
            ))}
          </div>
        </section>
      )}

      {added && <AskAlerts key={added.id} team={added} onClose={() => setAdded(null)} />}
    </div>
  );
}

function PickTile({ team, on, main, onAdded, onRemoved }: { team: Team; on: boolean; main: boolean; onAdded: () => void; onRemoved: (note: string) => void }) {
  const alerts = useFollow("TEAM", team.id);
  const tap = async () => {
    if (!on) {
      tapHaptic();
      addTeam(team);
      onAdded();
      return;
    }
    // A club with alerts on always shows here, so removing it stops them too.
    if (alerts.following) {
      if (!(await alerts.toggle())) return onRemoved(`Couldn't remove the ${team.shortName}. Check your connection and try again.`);
      onRemoved(`${team.shortName} removed, and their alerts are off.`);
    } else {
      tapHaptic();
      onRemoved(`${team.shortName} removed.`);
    }
    removeTeam(team.slug);
  };
  return (
    <button type="button" aria-pressed={on} disabled={main || alerts.busy} onClick={tap} className={`${TILE} ${on ? "bg-white/[.07]" : ""}`}>
      <span className="relative">
        <TeamBadge team={team} size="md" />
        {on && (
          <span aria-hidden="true" className="absolute -right-1.5 -top-1 grid h-5 w-5 place-items-center rounded-full bg-brand-violet text-tag font-bold text-white">
            ✓
          </span>
        )}
      </span>
      <span className={NAME}>{main ? "Your club" : team.shortName}</span>
    </button>
  );
}

// Asked once, right after adding. iPhone browsers can't get alerts, so there
// it points to the app.
function AskAlerts({ team, onClose }: { team: Team; onClose: () => void }) {
  const { following, busy, error, toggle } = useFollow("TEAM", team.id);
  const needsApp = needsIosHomeScreenInstall();
  return (
    <section role="status" className="rounded-[22px] bg-surface border border-white/[.07] p-4">
      <h2 className="card-title">{following ? `${team.shortName} alerts are on` : `Get ${team.shortName} alerts?`}</h2>
      <p className="mt-1 text-sm text-slate-400">
        {following
          ? "Choose what you hear about in Your alerts."
          : needsApp
            ? "They're added to My teams. Alerts need the free app on iPhone."
            : "They're added to My teams. Want to know when they have news or name a team?"}
      </p>
      <div className="mt-3 flex items-center gap-2">
        {following ? (
          <Link to="/alerts" className={BUTTON}>
            Your alerts
          </Link>
        ) : needsApp ? (
          <a href={APP_STORE_URL} target="_blank" rel="noreferrer" className={BUTTON}>
            Get the app
          </a>
        ) : (
          <button type="button" onClick={toggle} disabled={busy} className={BUTTON}>
            {busy ? "Turning on…" : "Turn on alerts"}
          </button>
        )}
        <button type="button" onClick={onClose} className="px-3 py-2 text-meta font-bold text-slate-300">
          {following ? "Done" : "Not now"}
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-meta text-slate-300">{error}</p>}
    </section>
  );
}
