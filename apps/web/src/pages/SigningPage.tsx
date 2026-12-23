import { CSSProperties, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useParams } from "react-router-dom";

import { api, Signing } from "../lib/api";
import { drawSigningCard } from "../lib/playerCard";
import { dealLine, dealTitle } from "../lib/signings";
import { teamColors } from "../lib/teamBadge";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import BrandLogo from "../components/BrandLogo";
import ClubCanvas from "../components/ClubCanvas";
import SharePicture from "../components/SharePicture";
import TeamBadge from "../components/TeamBadge";
import NotFoundPage from "./NotFoundPage";

// A confirmed deal as a full-screen poster: it opens in the club he's leaving,
// then his new club's colours sweep across. Only deals the club has announced
// get one (the API answers 404 for anything reported).
export default function SigningPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [s, setSigning] = useState<Signing | null>(null);
  const [missing, setMissing] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.getSigning(id).then(setSigning).catch(() => setMissing(true));
  }, [id]);

  const close = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate("/signings", { replace: true });
  };
  useEffect(() => {
    if (missing) return;
    dialogRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !document.querySelector('[aria-label="Share as a picture"]') && close();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [missing]); // eslint-disable-line react-hooks/exhaustive-deps

  useDocumentMeta({
    title: s ? dealTitle(s) : "Signing",
    description: s ? `${dealTitle(s)}. ${dealLine(s)}.` : "A confirmed NRL signing on Full Set.",
    path: `/signings/${id}`,
    noindex: missing,
  });

  if (missing) return <NotFoundPage />;

  const space = s ? s.player.indexOf(" ") : -1;
  const first = s && space > 0 ? s.player.slice(0, space) : "";
  const last = s ? s.player.slice(space + 1) : "";
  // The biggest size the surname fits on one line at.
  const size = `min(${Math.floor(130 / Math.max(last.length, 5))}vw, 124px)`;
  const story = s?.event ? (s.event.isOriginalArticle && s.event.slug ? `/news/${s.event.slug}` : `/story/${s.event.id}`) : null;
  const moving = s && s.kind === "SIGNED" && s.fromTeam && s.fromTeam.slug !== s.toTeam.slug;

  return createPortal(
    <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={s ? dealTitle(s) : "Signing"} className="outline-none force-dark fixed inset-0 z-[60] overflow-hidden bg-app text-white">
      {s && (
        <>
          {moving && <ClubCanvas team={s.fromTeam} />}
          <div className="signing-wipe absolute inset-0">
            <ClubCanvas team={s.toTeam} />
          </div>
        </>
      )}
      <div className="relative h-full overflow-y-auto px-6 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto flex min-h-full max-w-xl flex-col">
          <div className="flex items-center justify-between">
            <BrandLogo className="h-[28px] w-auto" />
            <button type="button" onClick={close} aria-label="Close" className="glass -mr-1 flex h-11 w-11 items-center justify-center rounded-full">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M2 2l12 12M14 2L2 14" />
              </svg>
            </button>
          </div>

          {s && (
            <>
              <div className="signing-in mt-auto pt-16" style={{ "--d": "650ms" } as CSSProperties}>
                <p className="text-[17px] font-bold text-white/85">{s.kind === "RE_SIGNED" ? "Staying" : s.kind === "UPGRADED" ? "Upgraded to the top 30" : "Signed"}</p>
                <h1 className="mt-1 font-display font-black italic uppercase leading-[.92]">
                  <span className="block text-[30px] text-white/80">{first}</span>
                  <span className="block whitespace-nowrap" style={{ fontSize: size }}>{last}</span>
                </h1>
                {s.position && <p className="mt-2 text-[15px] font-semibold text-white/80">{s.position}</p>}
              </div>

              <div className="signing-in mt-7 flex items-center gap-3.5" style={{ "--d": "850ms" } as CSSProperties}>
                {moving && (
                  <>
                    <Link to={`/teams/${s.fromTeam!.slug}`} className="flex items-center gap-2.5 text-white/80">
                      <TeamBadge team={s.fromTeam!} size="sm" />
                      <span className="text-[17px] font-bold">{s.fromTeam!.shortName}</span>
                    </Link>
                    <span className="text-[20px]" aria-label="to">→</span>
                  </>
                )}
                {!moving && s.kind === "SIGNED" && s.fromLabel && (
                  <>
                    <span className="text-[17px] font-bold text-white/80">{s.fromLabel}</span>
                    <span className="text-[20px]" aria-label="to">→</span>
                  </>
                )}
                <Link to={`/teams/${s.toTeam.slug}`} className="flex items-center gap-2.5">
                  <TeamBadge team={s.toTeam} size="md" />
                  <span className="text-[21px] font-bold">{s.toTeam.shortName}</span>
                </Link>
              </div>

              <div className="signing-in mt-7" style={{ "--d": "1000ms" } as CSSProperties}>
                <Years s={s} />
              </div>

              <div className="signing-in mt-8 space-y-2.5" style={{ "--d": "1150ms" } as CSSProperties}>
                <SharePicture name={`fullset-signing-${s.playerSlug ?? s.id}`} draw={(c) => drawSigningCard(c, s)} variant="solid">
                  Share this signing
                </SharePicture>
                <div className="flex gap-2.5">
                  {story && (
                    <Link to={story} className="glass flex-1 rounded-full py-3 text-center text-[14.5px] font-bold">
                      Read the story
                    </Link>
                  )}
                  {s.playerSlug && (
                    <Link to={`/players/${s.playerSlug}`} className="glass flex-1 rounded-full py-3 text-center text-[14.5px] font-bold">
                      Player page
                    </Link>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

// The deal, a block a season in the club's colours.
function Years({ s }: { s: Signing }) {
  const [c1, c2 = c1] = teamColors(s.toTeam);
  return (
    <>
      <p className="text-[16px] font-bold">{dealLine(s)}</p>
      {s.seasons.length > 1 && (
        <div className="mt-3 flex gap-1.5" aria-hidden="true">
          {s.seasons.map((y) => (
            <div key={y} className="min-w-0 flex-1">
              <div className="h-[7px] -skew-x-[16deg] rounded-[2px]" style={{ background: `linear-gradient(90deg, ${c2}, ${c2})`, boxShadow: "inset 0 0 0 1px rgb(255 255 255 / .15)" }} />
              <div className="mt-2 font-display text-[19px] font-black italic tabular-nums">{y}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
