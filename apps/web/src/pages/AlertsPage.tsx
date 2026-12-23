import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api, Team } from "../lib/api";
import { ALERT_KINDS, SCORE_ALERT_KINDS } from "../lib/alerts";
import { GENERAL_NEWS_TARGET_ID } from "../lib/constants";
import { useFollow, useFollows } from "../lib/follows";
import { tapHaptic } from "../lib/platform";
import { getStoredFcmToken, needsIosHomeScreenInstall } from "../lib/push";
import { markAskedAboutScores, setHideScores, useHideScores } from "../lib/spoilers";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import { APP_STORE_URL } from "../components/AppStoreBadge";
import TeamBadge from "../components/TeamBadge";
import PageHero from "../components/ui/PageHero";
import Switch from "../components/ui/Switch";

const CARD = "rounded-[22px] bg-surface border border-white/[.07] px-4 divide-y divide-white/[.06]";

function FollowRow({ targetType, targetId, label, detail, team }: { targetType: "TEAM" | "LEAGUE"; targetId: string; label: string; detail?: string; team?: Team }) {
  const { following, busy, error, toggle } = useFollow(targetType, targetId);
  return (
    <div className="py-2.5">
      <div className="flex min-h-[40px] items-center gap-3">
        {team && <TeamBadge team={team} size="sm" />}
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold text-white">{label}</span>
          {detail && <span className="block text-[13px] text-slate-400">{detail}</span>}
        </span>
        <Switch on={following} busy={busy} onChange={toggle} label={`${label} alerts`} />
      </div>
      {error && <p role="alert" className="mt-1 text-[13px] text-slate-300">{error}</p>}
    </div>
  );
}

function HideScores({ on }: { on: boolean }) {
  return (
    <div className={CARD}>
      <div className="flex min-h-[60px] items-center gap-3 py-2.5">
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold text-white">Hide scores on Home</span>
          <span className="block text-[13px] text-slate-400">Watching later? Scores stay covered until you tap</span>
        </span>
        <Switch
          on={on}
          onChange={() => {
            tapHaptic();
            setHideScores(!on);
          }}
          label="Hide scores on Home"
        />
      </div>
    </div>
  );
}

// What this phone gets alerts about: which clubs, and which kinds. No
// account: it's tied to the device's own notification address.
export default function AlertsPage() {
  const follows = useFollows();
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [muted, setMuted] = useState<string[] | null>(null);
  const [scores, setScores] = useState<string[] | null>(null);
  const hideScores = useHideScores();
  const [error, setError] = useState<string | null>(null);
  const following = Object.keys(follows).length > 0;
  // Clubs first until one is on. Decided once, so nothing moves under a tap.
  const [clubsFirst] = useState(!following);
  const needsApp = needsIosHomeScreenInstall();

  useDocumentMeta({ title: "Your alerts", description: "Choose your clubs and the kinds of NRL news you want alerts for.", path: "/alerts" });

  useEffect(() => {
    api.listTeams().then(setTeams).catch(() => setTeams([]));
  }, []);
  useEffect(() => {
    const token = getStoredFcmToken();
    if (!following || !token) return;
    api.alertChoices(token).then((r) => {
      setMuted(r.muted);
      setScores(r.scores ?? []);
    }).catch(() => setError("Couldn't load your choices. Check your connection and try again."));
  }, [following]);

  const flip = async (kind: string) => {
    const token = getStoredFcmToken();
    if (!muted || !token) return;
    tapHaptic();
    const before = muted;
    const next = muted.includes(kind) ? muted.filter((k) => k !== kind) : [...muted, kind];
    setMuted(next);
    setError(null);
    try {
      await api.alertChoices(token, { muted: next });
    } catch {
      setMuted(before);
      setError("That didn't save. Check your connection and try again.");
    }
  };

  const flipScore = async (kind: string) => {
    const token = getStoredFcmToken();
    if (!scores || !token) return;
    tapHaptic();
    const before = scores;
    const next = scores.includes(kind) ? scores.filter((k) => k !== kind) : [...scores, kind];
    setScores(next);
    setError(null);
    try {
      await api.alertChoices(token, { scores: next });
      markAskedAboutScores();
    } catch {
      setScores(before);
      setError("That didn't save. Check your connection and try again.");
    }
  };

  // Clubs you already follow first.
  const sorted = teams && [...teams].sort((a, b) => Number(`TEAM:${b.id}` in follows) - Number(`TEAM:${a.id}` in follows));

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <PageHero title="Your alerts" subtitle="Choose your clubs, then what you hear about." />

      {needsApp ? (
        <section className="rounded-[22px] bg-surface border border-white/[.07] p-5">
          <h2 className="card-title">Alerts need the app on iPhone</h2>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-slate-300">
            Safari can't send alerts from a website. Get the free app, then choose your clubs there.
          </p>
          <a href={APP_STORE_URL} target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-full bg-brand-violet px-5 py-2.5 text-[14px] font-bold text-white hover:bg-brand-hover">
            Get the app
          </a>
        </section>
      ) : (
        <>
          <div className={`flex gap-6 ${clubsFirst ? "flex-col-reverse" : "flex-col"}`}>
          <section>
            <h2 className="section-title mb-2.5">Kinds of alert</h2>
            <div className={CARD}>
              {ALERT_KINDS.map((k) => (
                <div key={k.id} className="flex min-h-[60px] items-center gap-3 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-bold text-white">{k.label}</span>
                    <span className="block text-[13px] text-slate-400">{k.detail}</span>
                  </span>
                  <Switch on={following && muted !== null && !muted.includes(k.id)} busy={following && !muted} disabled={!following} onChange={() => flip(k.id)} label={k.label} />
                </div>
              ))}
            </div>
            {!following && <p className="mt-2 text-[13px] text-slate-400">Turn on a club first.</p>}

            <h2 className="section-title mt-6">Live scores</h2>
            <p className="mb-2.5 mt-1 text-[13.5px] text-slate-400">Off until you turn them on, so a game you're saving for later isn't spoiled. For the clubs you follow.</p>
            <div className={CARD}>
              {SCORE_ALERT_KINDS.map((k) => (
                <div key={k.id} className="flex min-h-[60px] items-center gap-3 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-bold text-white">{k.label}</span>
                    <span className="block text-[13px] text-slate-400">{k.detail}</span>
                  </span>
                  <Switch on={following && scores !== null && scores.includes(k.id)} busy={following && !scores} disabled={!following} onChange={() => flipScore(k.id)} label={`${k.label} score alerts`} />
                </div>
              ))}
            </div>
            {error && <p role="alert" className="mt-2 text-[13px] text-slate-300">{error}</p>}
          </section>

          <section>
            <h2 className="section-title mb-2.5">Clubs</h2>
            <div className={CARD}>
              <FollowRow targetType="LEAGUE" targetId={GENERAL_NEWS_TARGET_ID} label="All NRL news" detail="Every club's stories" />
              {!sorted && Array.from({ length: 19 }).map((_, i) => <div key={i} className="h-[61px]" aria-hidden="true" />)}
              {sorted?.map((t) => (
                <FollowRow key={t.id} targetType="TEAM" targetId={t.id} label={t.shortName} team={t} />
              ))}
            </div>
          </section>
          </div>
          <p className="text-[13px] leading-relaxed text-slate-400">
            Saved for this device only. More on how we handle it in our{" "}
            <Link to="/privacy" className="text-brand-violet hover:text-brand-hover">
              privacy policy
            </Link>
            .
          </p>
        </>
      )}
      <HideScores on={hideScores} />
    </div>
  );
}
