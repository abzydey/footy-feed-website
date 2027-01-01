import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { askForReviewAfterSharing } from "../lib/appReview";
import { tapHaptic } from "../lib/platform";

// "Share as a picture": makes the picture in the browser, shows it, then
// hands it to the phone's share sheet (computers download it). It's drawn
// before the Share button appears because phones only open the sheet
// straight after a tap.
export default function SharePicture({ draw, name, children, variant = "card" }: { draw: (canvas: HTMLCanvasElement) => Promise<void>; name: string; children: string; variant?: "card" | "solid" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          tapHaptic();
          setOpen(true);
        }}
        className={variant === "solid" ? "flex w-full items-center justify-center gap-2.5 rounded-full bg-[#fff] py-3.5 text-lg font-bold text-[#0B1533]" : "flex w-full items-center justify-between rounded-[18px] border border-white/[.07] bg-surface px-4 py-3 text-left text-base font-bold text-white"}
      >
        {children}
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={variant === "solid" ? "" : "text-brand-violet"} aria-hidden="true">
          <path d="M12 3v12" />
          <path d="M7.5 7.5 12 3l4.5 4.5" />
          <path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8" />
        </svg>
      </button>
      {open && createPortal(<Preview draw={draw} name={name} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function Preview({ draw, name, onClose }: { draw: (canvas: HTMLCanvasElement) => Promise<void>; name: string; onClose: () => void }) {
  const [picture, setPicture] = useState<{ url: string; file: File } | null>(null);
  const [failed, setFailed] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawRef = useRef(draw);

  useEffect(() => {
    let live = true;
    let url: string | null = null;
    const canvas = document.createElement("canvas");
    drawRef
      .current(canvas)
      .then(() => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png")))
      .then((blob) => {
        if (!live) return;
        if (!blob) return setFailed(true);
        url = URL.createObjectURL(blob);
        setPicture({ url, file: new File([blob], `${name}.png`, { type: "image/png" }) });
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [name]);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      before?.focus?.();
    };
  }, [onClose]);

  const touch = matchMedia("(pointer: coarse)").matches;
  const canShare = touch && picture && typeof navigator.canShare === "function" && navigator.canShare({ files: [picture.file] });
  const button = "flex-1 rounded-full py-3 text-center text-base font-bold";
  return (
    <div role="dialog" aria-modal="true" aria-label="Share as a picture" className="force-dark fixed inset-0 z-[80] flex flex-col items-center justify-center gap-4 bg-[rgb(5_10_26/.985)] p-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1.25rem+env(safe-area-inset-bottom))]" onClick={(e) => e.target === e.currentTarget && onClose()}>
      {picture ? (
        <img src={picture.url} alt="The picture to share" className="min-h-0 max-w-full rounded-[20px] object-contain" style={{ maxHeight: "calc(100% - 96px)", aspectRatio: "4 / 5" }} />
      ) : (
        <div className={`w-full max-w-[420px] rounded-[20px] bg-white/10 ${failed ? "flex items-center justify-center p-6 text-center text-base text-white" : "animate-pulse"}`} style={{ aspectRatio: "4 / 5" }}>
          {failed && "Couldn't make the picture. Please try again."}
        </div>
      )}
      <div className="flex w-full max-w-[420px] gap-3">
        <button ref={closeRef} type="button" onClick={onClose} className={`${button} border border-white/25 text-white`}>
          Close
        </button>
        {picture &&
          (canShare ? (
            <button type="button" onClick={() => navigator.share({ files: [picture.file] }).then(askForReviewAfterSharing).catch(() => {})} className={`${button} bg-[#fff] text-[#0B1533]`}>
              Share
            </button>
          ) : (
            <a href={picture.url} download={picture.file.name} className={`${button} bg-[#fff] text-[#0B1533]`}>
              Download
            </a>
          ))}
      </div>
    </div>
  );
}
