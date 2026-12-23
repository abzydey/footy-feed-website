import { Link } from "react-router-dom";

import { useDocumentMeta } from "../lib/useDocumentMeta";
import AppStoreBadge from "../components/AppStoreBadge";
import BrandLogo from "../components/BrandLogo";
import { isNativeApp } from "../lib/platform";

export default function AboutPage() {
  useDocumentMeta({
    title: "About",
    description:
      "Full Set is a fan-focused companion for NRL supporters — team lists, injury updates, news, ladder, and fixtures, entered and reviewed by hand.",
    path: "/about",
  });

  return (
    <div className="max-w-2xl mx-auto p-4 py-10">
      <div className="max-w-sm mb-6"><BrandLogo className="w-full h-auto" /></div>
      <h1 className="font-display italic font-black text-3xl lg:text-5xl leading-[1.1] tracking-tight text-white mb-4">About Full Set</h1>
      <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
        <p>
          Full Set is a fan-focused companion for NRL supporters — one page per club with team lists, injury
          updates, and breaking news, plus a live competition ladder and a directory of upcoming fixtures. Follow
          your team, an individual player, or league-wide news to get alerted the moment something changes, right
          down to a last-minute team-list swap before kickoff.
        </p>
        <p>
          "What's Been Said" rounds up what NRL podcasts and shows are actually covering each week, and the Social
          tab surfaces the moments worth seeing from across X. Everything on Full Set is entered and reviewed by
          hand — it's built to be a fast, no-nonsense way to stay across your club, not another feed of noise.
        </p>
        {!isNativeApp && <p>Full Set is free on iPhone, and the website has everything the app does.</p>}
        <AppStoreBadge />
        <p>
          Full Set is independent and isn't affiliated with the NRL or any club. Questions, corrections or
          feedback:{" "}
          <a href="mailto:thefullsetapp@gmail.com" className="text-brand-violet hover:text-brand-hover font-semibold">
            thefullsetapp@gmail.com
          </a>
          . See also our{" "}
          <Link to="/privacy" className="text-brand-violet hover:text-brand-hover font-semibold">
            privacy policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
