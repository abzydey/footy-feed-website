import { Link } from "react-router-dom";

import { isNativeApp, isStandalone } from "../lib/platform";
import AppStoreBadge from "./AppStoreBadge";
import ThemePicker from "./ThemePicker";

// Site-wide footer — About link + a single equal-treatment partner row.
// Earlier versions gave House Money its own larger "Presented by" lockup
// with Arcane Accountants/Dream Drafting Sydney as smaller "supporting"
// partners below — by explicit request, that tiering is gone: all three
// sit in one row at identical height/spacing so no partner reads as more
// prominent than the others. No Full Set wordmark in this row either — the
// "Full Set always leads" rule was about Full Set's own presence next to a
// single presenting partner's lockup, which no longer applies now that
// there's no single/primary partner; Full Set's identity is already
// covered by "© Full Set" alongside and by the site's branding elsewhere.
// The old 60%-of-wordmark sizing formula that only applied to House Money
// is gone along with the tiering it existed to express.
//
// All three logos are pixel-scanned/cropped to their true visible bounding
// box (not raw file dimensions, which vary a lot between source assets), but
// a single shared height still isn't equal *visual weight*: House Money is a
// solid-fill bold wordmark that reads instantly at any size, while Arcane's
// mark is a thin outline icon + a mix of medium/regular weight text, and
// Dream's is a thin line-art icon + a fully regular-weight (non-bold)
// wordmark — both objectively quieter marks per pixel of height. Rather than
// recolour/re-weight the source files (the logos themselves are off limits),
// each partner gets its own height + a brightness/contrast filter so the
// thinner two read with comparable punch instead of visually receding next
// to House Money — confirmed against a real dark-background render, not
// guessed from the flat files alone.
const PARTNERS = [
  {
    name: "House Money",
    href: "https://housemoney.au",
    logo: "/partners/house-money-wordmark.webp",
    height: 17,
  },
  {
    name: "Arcane Accountants",
    href: "https://arcaneaccountants.com",
    logo: "/partners/arcane-accountants-logo.webp",
    height: 30,
    filter: "brightness(1.35) contrast(1.25)",
  },
  {
    name: "Dream Drafting Sydney",
    href: "https://dreamdraftingsydney.com.au",
    logo: "/partners/dream-drafting-sydney-logo.webp",
    height: 32,
    filter: "brightness(1.4) contrast(1.3)",
  },
];

// An installed Home Screen web app has no address bar, so /admin (unlisted
// on purpose — see Nav.tsx) is unreachable there by typing the URL. Admin
// push alerts need that installed app on iPhone, so there only the plain
// "© Full Set" text quietly becomes the way in — no visible link styling,
// and the page is auth-gated regardless. Not in the App Store app (8 Dec
// 2026): a hidden staff login there is a review risk; use the website.
const adminViaCopyright = isStandalone && !isNativeApp;

// About + © + the partner row. Rendered by the site footer, and inside the
// More sheet in the app (where the footer itself is hidden — see App.tsx).
export function FooterContent({ stacked = false }: { stacked?: boolean }) {
  const copyright = `© ${new Date().getFullYear()} Full Set`;
  return (
    <div className={`flex flex-col items-center justify-between gap-4 ${stacked ? "w-full min-w-0" : "sm:flex-row"}`}>
      <div className="flex items-center gap-4 text-xs text-slate-500">
        <Link to="/about" className="hover:text-white transition-colors duration-150">
          About
        </Link>
        <Link to="/privacy" className="hover:text-white transition-colors duration-150">
          Privacy
        </Link>
        <Link to="/terms" className="hover:text-white transition-colors duration-150">
          Terms
        </Link>
        {adminViaCopyright ? <Link to="/admin">{copyright}</Link> : <span>{copyright}</span>}
      </div>

      <ThemePicker />

      <AppStoreBadge />

      {/* force-dark + partner-band: the logos are light artwork, so in the
          light theme this row sits on a navy band (index.css). */}
      <div className={`partner-band force-dark flex items-center gap-3 ${stacked ? "flex-wrap justify-center" : ""}`}>
        <span className="font-display font-extrabold text-[9.5px] tracking-[.24em] text-white/40 uppercase">
          Our partners
        </span>
        <div className="flex items-center gap-4">
          {PARTNERS.map((p) => (
            <a
              key={p.name}
              href={p.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center hover:opacity-80 transition-opacity duration-150"
            >
              <img
                src={p.logo}
                alt={p.name}
                loading="lazy"
                decoding="async"
                style={{ height: p.height, filter: p.filter }}
                className="w-auto object-contain"
              />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Footer({ className = "" }: { className?: string }) {
  return (
    <footer className={`border-t border-white/10 mt-10 ${className}`}>
      <div className="max-w-3xl lg:max-w-6xl mx-auto px-4 py-6">
        <FooterContent />
      </div>
    </footer>
  );
}
