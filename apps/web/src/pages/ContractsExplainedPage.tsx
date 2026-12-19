import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { useDocumentMeta } from "../lib/useDocumentMeta";

// "NRL contracts explained" (fullset.au/contracts-explained), added 19 Dec
// 2026: the terms behind the signings tracker, free agency list, squads and
// club pages, in plain language, plus how Full Set marks each one. Linked
// from every club's "Where they stand" card and Squad tab. Keep it to rules
// we're sure of: no salary cap figures or list limits unless checked.

const DESCRIPTION =
  "Top 30 and development lists, free agency and the 1 November rule, options, cooling-off periods, ratchets and more: how NRL contracts work, in plain English.";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="space-y-2 scroll-mt-20">
      <h2 className="font-bold text-[17px] text-white">{title}</h2>
      {children}
    </section>
  );
}

function OnFullSet({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl bg-brand-violet/[.08] border border-brand-violet/25 px-3.5 py-2.5 text-[13.5px] text-slate-300">
      <span className="font-bold text-brand-violet">On Full Set: </span>
      {children}
    </p>
  );
}

const CONTENTS: [string, string][] = [
  ["top-30", "Top 30 and development players"],
  ["free-agency", "Off contract and free agency"],
  ["moves", "Signed, re-signed, released, retired"],
  ["reported", "Reported vs confirmed"],
  ["options", "Player, club and mutual options"],
  ["money", "Salaries and ratchets"],
  ["releases", "Early releases"],
  ["train-and-trial", "Train and trial"],
  ["grid", "Reading a club's contract grid"],
];

export default function ContractsExplainedPage() {
  useDocumentMeta({ title: "NRL Contracts Explained", description: DESCRIPTION, path: "/contracts-explained" });

  return (
    <div className="max-w-2xl mx-auto p-4 py-10">
      <p className="text-[11px] font-bold uppercase tracking-[.14em] text-brand-violet mb-1.5">Guide</p>
      <h1 className="font-display italic font-black text-3xl tracking-tight text-white uppercase mb-2">NRL contracts explained</h1>
      <p className="text-slate-400 text-[14.5px] leading-relaxed mb-6">
        The words you'll see in signing news, and on Full Set's signings tracker, free agency list and club pages, in plain
        English.
      </p>

      <nav className="rounded-2xl bg-surface border border-white/[.07] px-4 py-3 mb-8">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">On this page</div>
        <ol className="space-y-1 text-[14px]">
          {CONTENTS.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="text-slate-300 hover:text-white">
                {label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="space-y-8 text-slate-300 text-[14.5px] leading-relaxed">
        <Section id="top-30" title="Top 30 and development players">
          <p>
            Each NRL club registers a top squad of up to 30 players. These are the players the salary cap is built around, and
            they make up most of the club's NRL team each week.
          </p>
          <p>
            Clubs also keep a smaller development list of younger players on smaller deals. A development player can be
            promoted into the top 30 when a spot opens up. Clubs don't always say which list a young player is on, so lists
            reported in the media can change.
          </p>
          <p>
            Before each season the NRL publishes every club's official top 30. Those lists are the final word on who's in.
          </p>
          <OnFullSet>
            each club page shows how many of its 30 top-squad spots are filled, and our{" "}
            <Link to="/news/nrl-2027-top-30-squads" className="font-bold text-white underline decoration-white/30">
              2027 top 30 hub
            </Link>{" "}
            lists every club's official squad as it's released.
          </OnFullSet>
        </Section>

        <Section id="free-agency" title="Off contract and free agency">
          <p>
            NRL contracts run for whole seasons, so a player "off contract at the end of 2027" plays out the 2027 season and
            is then free to sign anywhere.
          </p>
          <p>
            The <b className="text-white">1 November rule</b>: from 1 November, players who are off contract at the end of the
            following season can talk to and sign with rival clubs. So players off contract at the end of 2027 have been free
            to negotiate since 1 November 2026, to join a new club in 2028. That's why so many deals are announced a full
            season before they start.
          </p>
          <OnFullSet>
            the{" "}
            <Link to="/free-agents" className="font-bold text-white underline decoration-white/30">
              Free Agent Tracker
            </Link>{" "}
            lists every player off contract at the end of 2027, crossed off as each one re-signs, moves or retires, with the
            clubs our stories link him to.
          </OnFullSet>
        </Section>

        <Section id="moves" title="Signed, re-signed, released, retired">
          <p>
            <b className="text-white">Signed</b> means joining a new club. <b className="text-white">Re-signed</b> means a new
            deal at his current club. <b className="text-white">Released</b> means the club has let him go before his
            contract ended. <b className="text-white">Retired</b> means he's finished playing.
          </p>
          <p>
            A deal has two dates that matter: when it <b className="text-white">starts</b> (often the season after next) and
            when it <b className="text-white">ends</b>. "Signed with the Storm from 2028 until the end of 2030" is a
            three-season deal that hasn't started yet.
          </p>
          <OnFullSet>
            the{" "}
            <Link to="/signings" className="font-bold text-white underline decoration-white/30">
              Signings Tracker
            </Link>{" "}
            records every move with the seasons it covers, club by club.
          </OnFullSet>
        </Section>

        <Section id="reported" title="Reported vs confirmed">
          <p>
            A deal is <b className="text-white">confirmed</b> once the club announces it. Until then it's{" "}
            <b className="text-white">reported</b>: a journalist says it's done, but the club hasn't said so.
          </p>
          <p>
            A player who has already signed may still be in a <b className="text-white">cooling-off period</b> of about ten
            days, during which he can change his mind. Clubs usually wait until it's over before announcing the deal.
          </p>
          <p>
            "Set to sign", "close to a deal", "in talks" and "tabled an offer" are none of these: the deal isn't done yet.
          </p>
          <OnFullSet>
            reported deals have an asterisk (*) and a dashed outline. They're not crossed off the free agency list or
            counted in a club's numbers until the club confirms them. A signed deal waiting out its cooling-off period shows
            as "signed, cooling-off".
          </OnFullSet>
        </Section>

        <Section id="options" title="Player, club and mutual options">
          <p>An option is an extra season at the end of a deal that may or may not happen. Who decides depends on the type:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <b className="text-white">Player option</b>: the player decides whether to stay for the extra season.
            </li>
            <li>
              <b className="text-white">Club option</b>: the club decides whether to keep him.
            </li>
            <li>
              <b className="text-white">Mutual option</b>: both have to agree.
            </li>
          </ul>
          <p>
            A player with an option can end up on the free agency list too, because he may not take it.
          </p>
          <OnFullSet>
            option years are outlined on a club's contract grid and marked PO (player option), CO (club option) or MO
            (mutual option). They aren't counted as contracted seasons.
          </OnFullSet>
        </Section>

        <Section id="money" title="Salaries and ratchets">
          <p>
            Clubs don't publish what they pay players. Every salary you see, on Full Set or anywhere else, is a media report,
            and reports often differ. "$2.4 million over three years" is the total, about $800,000 a season.
          </p>
          <p>
            Some deals include a <b className="text-white">ratchet</b>: the player's pay goes up if the salary cap goes up, so
            the deal keeps its value as the cap rises.
          </p>
          <OnFullSet>a salary only shows under a player's name where the media has reported one.</OnFullSet>
        </Section>

        <Section id="releases" title="Early releases">
          <p>
            A player can ask to leave before his contract ends. If his club agrees to an{" "}
            <b className="text-white">immediate release</b>, he can join another club straight away instead of waiting for
            his deal to run out. Clubs can say no, or agree only once they've found a replacement.
          </p>
        </Section>

        <Section id="train-and-trial" title="Train and trial">
          <p>
            Over the pre-season, clubs bring in extra players to train with the squad without an NRL contract, hoping to earn
            one. Some do; many go back to the lower grades.
          </p>
          <OnFullSet>train-and-trial players aren't in club squads until they sign a contract.</OnFullSet>
        </Section>

        <Section id="grid" title="Reading a club's contract grid">
          <p>
            Every club page has a Squad tab with a row for each player and a box for each season. Filled in the club's
            colours: signed. With a "D": a development season. Another club's colours and initials: he's signed there for that
            season. Dashed: reported, not confirmed. PO, CO or MO: an option year. A "?": the deal's length hasn't been
            reported. Empty: not signed.
          </p>
          <p>
            The rows are sorted by when each contract ends, so the players coming off contract soonest are at the top.
          </p>
        </Section>

        <p className="text-[13px] text-slate-500 border-t border-white/[.07] pt-5">
          Spot something wrong or want a term added? Email{" "}
          <a href="mailto:thefullsetapp@gmail.com" className="text-slate-300 hover:text-white">
            thefullsetapp@gmail.com
          </a>
          .
        </p>
      </div>
    </div>
  );
}
