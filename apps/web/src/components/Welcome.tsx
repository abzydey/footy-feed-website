import { CSSProperties, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { ALERT_KINDS } from "../lib/alerts";
import { api, Team } from "../lib/api";
import { GENERAL_NEWS_TARGET_ID } from "../lib/constants";
import { useFollow } from "../lib/follows";
import { markWelcomed, MyTeam, setMyTeam, useMyTeam } from "../lib/myTeam";
import { clubIconName, currentAppIcon, setAppIcon } from "../lib/nativeExtras";
import { tapHaptic } from "../lib/platform";
import { getStoredFcmToken, needsIosHomeScreenInstall } from "../lib/push";
import { APP_STORE_URL } from "./AppStoreBadge";
import BrandLogo from "./BrandLogo";
import ClubCanvas from "./ClubCanvas";
import TeamBadge from "./TeamBadge";
import Switch from "./ui/Switch";

type Spot = { x: number; y: number };
const WHITE_BUTTON = "w-full rounded-full bg-[#fff] py-3.5 text-lg font-bold text-[#0B1533] disabled:opacity-60";

// "Who's your team?": pick a club, its colours sweep over the whole screen,
// then choose alerts. Opens by itself the first time the app is used; "Change"
// on the My club card opens it again. `start` skips to the sweep, for a club
// already tapped on Home.
export default function Welcome({ start, onDone }: { start?: MyTeam; onDone: () => void }) {
  const current = useMyTeam();
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [picked, setPicked] = useState<{ team: MyTeam; from: Spot } | null>(start ? { team: start, from: { x: window.innerWidth / 2, y: window.innerHeight / 3 } } : null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    markWelcomed();
    if (!start) api.listTeams().then(setTeams).catch(() => setTeams([]));
    else setMyTeam(start);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    headingRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (team: Team, el: HTMLElement) => {
    tapHaptic();
    const r = el.getBoundingClientRect();
    setPicked({ team, from: { x: r.left + r.width / 2, y: r.top + r.height / 2 } });
    setMyTeam(team);
  };

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Choose your club" className="force-dark fixed inset-0 z-[70] overflow-hidden bg-app text-white">
      <div className="h-full overflow-y-auto px-5 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]" aria-hidden={picked !== null}>
        <div className="mx-auto flex min-h-full max-w-md flex-col">
          <BrandLogo className="mx-auto h-[34px] w-auto" />
          <h1 ref={headingRef} tabIndex={-1} className="mt-8 text-center font-display text-4xl font-black italic uppercase leading-none outline-none">
            Who's your team?
          </h1>
          <p className="mt-2.5 text-center text-base text-slate-300">Full Set opens in their colours, with their news first.</p>
          <div className="my-7 grid grid-cols-4 gap-x-1 gap-y-3">
            {(teams ?? Array.from({ length: 19 }, () => null)).map((t, i) =>
              t ? (
                <button
                  key={t.id}
                  type="button"
                  onClick={(e) => pick(t, e.currentTarget)}
                  aria-pressed={current?.slug === t.slug}
                  className={`welcome-badge flex flex-col items-center gap-2 rounded-2xl py-2.5 ${current?.slug === t.slug ? "bg-white/[.09]" : ""}`}
                  style={{ "--i": i } as CSSProperties}
                >
                  <TeamBadge team={t} size="lg" />
                  <span className="whitespace-nowrap text-meta font-semibold text-slate-200">{t.shortName}</span>
                </button>
              ) : (
                <span key={i} className="h-[103px]" />
              )
            )}
          </div>
          {teams?.length === 0 && <p className="pb-6 text-center text-base text-slate-300">Couldn't load the clubs. Check your connection and try again.</p>}
          <div className="mt-auto flex justify-center gap-7 text-base font-bold text-slate-300">
            {current && !picked && (
              <button
                type="button"
                className="px-3 py-2"
                onClick={() => {
                  setMyTeam(null);
                  onDone();
                }}
              >
                No club
              </button>
            )}
            <button type="button" className="px-3 py-2" onClick={onDone}>
              {current ? "Cancel" : "Not now"}
            </button>
          </div>
        </div>
      </div>
      {picked && <ClubReveal key={picked.team.slug} team={picked.team} from={picked.from} onDone={onDone} />}
    </div>,
    document.body
  );
}

function ClubReveal({ team, from, onDone: close }: { team: MyTeam; from: Spot; onDone: () => void }) {
  const alerts = useFollow("TEAM", team.id);
  const [had] = useState(alerts.following); // on before they got here
  // Every club's news too. Off unless they choose it: it's several a day.
  const league = useFollow("LEAGUE", GENERAL_NEWS_TARGET_ID);
  const [allNews, setAllNews] = useState(league.following);
  const [muted, setMuted] = useState<string[]>([]);
  const [finishing, setFinishing] = useState(false);
  const needsApp = needsIosHomeScreenInstall();
  // iPhone app, last step: the club's app icon too, unless it's already on.
  const [offerIcon, setOfferIcon] = useState(false);
  const [step, setStep] = useState<"alerts" | "icon">("alerts");
  useEffect(() => {
    currentAppIcon().then((c) => setOfferIcon(c.supported && c.name !== clubIconName(team.slug)));
  }, [team.slug]);
  const onDone = () => (offerIcon ? setStep("icon") : close());
  const nameRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => nameRef.current?.focus({ preventScroll: true }), []);

  // Alerts went on: save the kinds they left off, then into the app.
  useEffect(() => {
    if (had || !alerts.following || finishing) return;
    setFinishing(true);
    const token = getStoredFcmToken();
    Promise.all([
      token && muted.length ? api.alertChoices(token, { muted }).catch(() => {}) : null,
      // A second go if the connection drops: they can't see this one fail.
      allNews !== league.following ? league.toggle().then((ok) => ok || league.toggle()) : null,
    ]).finally(onDone);
  }, [alerts.following]); // eslint-disable-line react-hooks/exhaustive-deps

  const busy = alerts.busy || finishing;
  return (
    <div className="club-reveal absolute inset-0 overflow-hidden" style={{ "--x": `${from.x}px`, "--y": `${from.y}px` } as CSSProperties}>
      <ClubCanvas team={team} />
      <div className="reveal-sweep" aria-hidden="true" />
      <div className="relative h-full overflow-y-auto px-6 pt-[calc(2.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto flex min-h-full max-w-md flex-col">
          <div className="reveal-badge w-fit origin-left">
            <TeamBadge team={team} size="xl" />
          </div>
          <h2 ref={nameRef} tabIndex={-1} className={`reveal-name mt-5 font-display font-black italic uppercase leading-[.95] outline-none ${team.shortName.length > 7 ? "text-6xl" : "text-6xl"}`}>
            {team.shortName}
          </h2>
          <div className="reveal-rest mt-auto pt-10">
            {step === "icon" ? (
              <IconOffer team={team} onDone={close} />
            ) : had ? (
              <>
                <p className="mb-5 text-lg font-semibold">Your {team.shortName} alerts are on.</p>
                <button type="button" onClick={onDone} className={WHITE_BUTTON}>
                  Done
                </button>
              </>
            ) : needsApp ? (
              <>
                <p className="mb-5 text-lg font-semibold leading-snug">Want {team.shortName} news as it happens? Alerts come with the free app.</p>
                <a href={APP_STORE_URL} target="_blank" rel="noreferrer" className={`${WHITE_BUTTON} block text-center`}>
                  Get the app
                </a>
                <button type="button" onClick={onDone} className="mt-2 w-full py-3 text-base font-bold text-white/80">
                  Carry on here
                </button>
              </>
            ) : (
              <>
                <h3 className="text-xl font-bold tracking-[-.01em]">What do you want alerts for?</h3>
                <div className="mt-2 divide-y divide-white/15">
                  {ALERT_KINDS.map((k) => (
                    <div key={k.id} className="flex min-h-[52px] items-center justify-between gap-3">
                      <span className="text-base font-semibold">{k.id === "NEWS" ? `Other ${team.shortName} news` : k.label}</span>
                      <Switch
                        on={!muted.includes(k.id)}
                        disabled={busy}
                        label={k.id === "NEWS" ? `Other ${team.shortName} news` : k.label}
                        onChange={() => {
                          tapHaptic();
                          if (k.id === "NEWS" && !muted.includes("NEWS")) setAllNews(false);
                          setMuted((m) => (m.includes(k.id) ? m.filter((x) => x !== k.id) : [...m, k.id]));
                        }}
                      />
                    </div>
                  ))}
                  <div className="flex min-h-[60px] items-center justify-between gap-3 py-1.5">
                    <span>
                      <span className="block text-base font-semibold">All NRL news</span>
                      <span className="block text-meta text-white/80">Every club's stories, around 5 a day</span>
                    </span>
                    <Switch
                      on={allNews}
                      disabled={busy}
                      label="All NRL news"
                      onChange={() => {
                        tapHaptic();
                        // Needs the News kind on, or none of it would arrive.
                        if (!allNews) setMuted((m) => m.filter((x) => x !== "NEWS"));
                        setAllNews(!allNews);
                      }}
                    />
                  </div>
                </div>
                {alerts.error && <p role="alert" className="mt-3 text-sm leading-snug">{alerts.error}</p>}
                <button type="button" onClick={alerts.toggle} disabled={busy || muted.length === ALERT_KINDS.length} className={`${WHITE_BUTTON} mt-5`}>
                  {busy ? "Turning on…" : "Turn on alerts"}
                </button>
                <button type="button" onClick={onDone} className="mt-2 w-full py-3 text-base font-bold text-white/80">
                  Not now
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function IconOffer({ team, onDone }: { team: MyTeam; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);

  const use = async () => {
    tapHaptic();
    setBusy(true);
    setError(false);
    try {
      await setAppIcon(clubIconName(team.slug));
      onDone();
    } catch {
      setError(true);
      setBusy(false);
    }
  };
  return (
    <div className="animate-fade-in">
      <img src={`/app-icons/${team.slug}.webp`} alt="" width={104} height={104} className="rounded-[24px] shadow-[0_14px_34px_rgb(4_9_27/.55)]" />
      <h3 ref={headingRef} tabIndex={-1} className="mt-6 text-2xl font-bold leading-tight tracking-[-.01em] outline-none">
        Want the {team.shortName} icon too?
      </h3>
      <p className="mt-1.5 text-base leading-snug text-white/80">It replaces the Full Set icon on your Home Screen. Change it any time under More.</p>
      {error && <p role="alert" className="mt-3 text-sm">That didn't work. You can try again under More.</p>}
      <button type="button" onClick={use} disabled={busy} className={`${WHITE_BUTTON} mt-6`}>
        Use this icon
      </button>
      <button type="button" onClick={onDone} className="mt-2 w-full py-3 text-base font-bold text-white/80">
        No thanks
      </button>
    </div>
  );
}
