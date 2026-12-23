import type { ReactNode } from "react";

import { useDocumentMeta } from "../lib/useDocumentMeta";

// Terms of use (fullset.au/terms), added 18 Dec 2026 so there's a clear
// written rule against scraping and copying Full Set (the API also has a
// rate limit: apps/api/src/lib/rateLimit.ts). Plain language, no legalese.
// Not legal advice: the owner may want a lawyer to look over it.

const UPDATED = "18 December 2026";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="font-bold text-lg text-white">{title}</h2>
      {children}
    </section>
  );
}

export default function TermsPage() {
  useDocumentMeta({
    title: "Terms of Use",
    description: "The rules for using Full Set: what's ours, what you can share, and what you can't copy.",
    path: "/terms",
  });

  return (
    <div className="max-w-2xl mx-auto p-4 py-10">
      <h1 className="font-display italic font-black text-3xl lg:text-5xl leading-[1.1] tracking-tight text-white mb-1">Terms of use</h1>
      <p className="text-meta text-slate-500 mb-6">Last updated {UPDATED}</p>

      <div className="space-y-6 text-slate-300 text-base leading-relaxed">
        <p>
          These terms cover fullset.au and the Full Set apps for iPhone and Android ("Full Set"). By using Full Set
          you agree to them. If you don't agree, please don't use it.
        </p>

        <Section title="Using Full Set">
          <p>
            Full Set is free for you to read and use for your own, personal, non-commercial purposes. Please use it
            fairly and don't do anything that could harm the service or other fans.
          </p>
        </Section>

        <Section title="What's ours">
          <p>
            Full Set's name, logo, design, app and website code, original articles, graphics and videos belong to
            Full Set. So does our data: the signings tracker, squads and contracts, free agency list, team list
            history and the way we collect, check and arrange it. They're protected by copyright and other laws.
          </p>
          <p>
            Club names, logos and photos, and the news, podcasts, videos and posts we link to, belong to their
            owners. We summarise news with credit to the outlet and journalist, and link to the original.
          </p>
        </Section>

        <Section title="What you can share">
          <p>
            You're welcome to share links to Full Set, and to share our graphics and screenshots as long as you
            keep our branding on them and don't pass them off as your own.
          </p>
        </Section>

        <Section title="What you can't do">
          <p>Without our written permission, you must not:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>scrape, crawl or download Full Set's content or data with bots, scripts or other automated tools, or use our API for anything other than the Full Set apps and website (search engines indexing public pages are fine);</li>
            <li>copy, republish, sell or build a product, app, site, account or dataset from our content or data, in whole or in large parts;</li>
            <li>copy or imitate Full Set's name, logo, design or app, or present anything as coming from or approved by Full Set;</li>
            <li>remove or crop out our branding or credits;</li>
            <li>try to get around our security or rate limits, overload our servers, or interfere with Full Set in any other way.</li>
          </ul>
          <p>
            We may block access, and take other action available to us, if these terms are broken.
          </p>
        </Section>

        <Section title="Accuracy">
          <p>
            We work hard to be fast and accurate, but news moves quickly. Reported deals, contract lengths and
            salaries are media reports, not official figures, unless a club has announced them. Scores, team lists
            and other information can change or be wrong. Full Set is for information only, so please don't rely on
            it for betting or financial decisions.
          </p>
        </Section>

        <Section title="Not official">
          <p>
            Full Set is an independent fan service. It isn't affiliated with, endorsed by or connected to the NRL,
            the ARL Commission or any club.
          </p>
        </Section>

        <Section title="Liability">
          <p>
            Full Set is provided as is. To the extent the law allows, we aren't liable for any loss arising from
            using it or from relying on its content. Nothing in these terms limits your rights under the
            Australian Consumer Law.
          </p>
        </Section>

        <Section title="Changes">
          <p>
            We may update these terms from time to time. We'll change the date at the top, and continuing to use
            Full Set means you accept the updated terms.
          </p>
        </Section>

        <Section title="Contact">
          <p>
            Full Set is run from Australia and these terms are governed by Australian law. For permission to use
            our content or data, or any questions, email{" "}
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
