import { isNativeApp } from "../lib/platform";

// The App Store listing (live 11 Dec 2026).
export const APP_STORE_URL = "https://apps.apple.com/app/full-set/id6813437087";

// "Download on the App Store" button for the website. Black badge with the
// Apple mark, in the shape of Apple's own badge (their artwork host wasn't
// reachable to copy the official file). Hidden inside the app itself.
export default function AppStoreBadge({ className = "" }: { className?: string }) {
  if (isNativeApp) return null;
  return (
    <a
      href={APP_STORE_URL}
      target="_blank"
      rel="noreferrer"
      aria-label="Download Full Set on the App Store"
      className={`force-dark inline-flex items-center gap-2 rounded-lg bg-black border border-white/30 px-3 py-1.5 hover:border-white/60 transition-colors duration-150 ${className}`}
    >
      <svg viewBox="0 0 384 512" className="w-5 h-5 shrink-0" aria-hidden="true">
        <path
          fill="#fff"
          d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"
        />
      </svg>
      <span className="flex flex-col leading-none text-white">
        <span className="text-[9px] tracking-wide">Download on the</span>
        <span className="text-[16px] font-semibold tracking-tight mt-0.5">App Store</span>
      </span>
    </a>
  );
}
