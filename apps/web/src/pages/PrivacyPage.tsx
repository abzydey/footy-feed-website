import type { ReactNode } from "react";

import { useDocumentMeta } from "../lib/useDocumentMeta";

// Privacy policy (fullset.au/privacy) — needed for the App Store listing.
// Keep it true to what the code does: if tracking, storage keys or third
// parties change (lib/visitor.ts, lib/push.ts, routes/pageviews.ts,
// lib/notify.ts), update this page and its date.

const UPDATED = "8 December 2026";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="font-bold text-lg text-white">{title}</h2>
      {children}
    </section>
  );
}

export default function PrivacyPage() {
  useDocumentMeta({
    title: "Privacy Policy",
    description: "How Full Set handles your information: no accounts, no ads, no selling data.",
    path: "/privacy",
  });

  return (
    <div className="max-w-2xl mx-auto p-4 py-10">
      <h1 className="font-display italic font-black text-3xl lg:text-5xl leading-[1.1] tracking-tight text-white mb-1">Privacy policy</h1>
      <p className="text-meta text-slate-500 mb-6">Last updated {UPDATED}</p>

      <div className="space-y-6 text-slate-300 text-base leading-relaxed">
        <p>
          Full Set (fullset.au and the Full Set apps for iPhone and Android) is an NRL news, team list and scores
          service. We keep what we collect to the minimum needed to run it. There are no accounts, no ads, and we
          never sell or share your information for marketing.
        </p>

        <Section title="What we collect">
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <b className="text-white">An anonymous visitor ID.</b> The first time you open Full Set, your browser or
              app makes a random ID and keeps it on your device. When you open a page we record the type of page
              (for example "news" or "team list"), the time and that ID, so we can count how many people use each
              part of Full Set. It isn't linked to your name, email, IP address or device details.
            </li>
            <li>
              <b className="text-white">Notifications, if you turn them on.</b> We store the push token that Apple,
              Google or your browser gives us for your device, the teams and players you follow, the kinds of alert you switch on or off, and a record of
              the alerts sent to it. We use these only to send the alerts you asked for.
            </li>
            <li>
              <b className="text-white">Settings on your device.</b> Your theme choice, the club you pick for Home, a few display preferences,
              your finals predictor picks and a copy of the latest news (so pages load quickly) are kept on your
              device only.
            </li>
          </ul>
          <p>
            We don't ask for your name, email, phone number, location, contacts or photos, and we don't track you
            across other apps or websites.
          </p>
        </Section>

        <Section title="Services we use">
          <p>Full Set runs on a few trusted providers, which handle data on our behalf:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Vercel (website hosting) and Railway (our servers), which keep standard server logs, including IP addresses, for security and troubleshooting.</li>
            <li>Neon (our database, hosted in Singapore).</li>
            <li>Google Firebase Cloud Messaging and Apple Push Notification service, which deliver notifications.</li>
          </ul>
          <p>
            Some content comes from other services: photos and videos from X (Twitter), highlights and podcast
            videos from YouTube (loaded only when you tap play), and links to news outlets and clubs. Those
            services have their own privacy policies.
          </p>
        </Section>

        <Section title="How long we keep it">
          <p>
            Page view counts are kept for our usage statistics. Push tokens and follows are kept until you
            ask us to delete them.
          </p>
        </Section>

        <Section title="Your choices">
          <ul className="list-disc pl-5 space-y-2">
            <li>Turn notifications off at any time in your phone's or browser's settings.</li>
            <li>Clearing your browser data, or deleting the app, removes the visitor ID and settings stored on your device.</li>
            <li>To ask what we hold about your device, or to have it deleted, contact us below.</li>
          </ul>
        </Section>

        <Section title="Children">
          <p>Full Set is a general sports news service and isn't directed at children under 13.</p>
        </Section>

        <Section title="Changes">
          <p>If we change how we handle information, we'll update this page and the date at the top.</p>
        </Section>

        <Section title="Contact">
          <p>
            Full Set is run from Australia. For privacy questions or deletion requests, email{" "}
            <a href="mailto:thefullsetapp@gmail.com" className="text-brand-violet hover:text-brand-hover font-semibold">
              thefullsetapp@gmail.com
            </a>
            .
          </p>
        </Section>
      </div>
    </div>
  );
}
