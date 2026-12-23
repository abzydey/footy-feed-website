import { useEffect, useState } from "react";

import { api, JudiciaryCharge } from "../lib/api";
import { CardListSkeleton } from "../components/ui/Skeleton";
import JudiciaryChargeCard from "../components/JudiciaryChargeCard";
import RoundSwitcher from "../components/ui/RoundSwitcher";
import PageHero from "../components/ui/PageHero";
import { useDocumentMeta } from "../lib/useDocumentMeta";

// Round navigation mirrors GamesPage: defaults to the most recent round with
// any charges (GET /api/judiciary with no ?round=), then steps through
// GET /api/judiciary/rounds — insertion order there, not a fixture-derived
// chronology, since a charge has no kickoff time to sort by.
export default function JudiciaryPage() {
  const [rounds, setRounds] = useState<string[] | null>(null);
  const [round, setRound] = useState<string | null>(null);
  const [charges, setCharges] = useState<JudiciaryCharge[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useDocumentMeta({
    title: "Judiciary",
    description: "NRL Match Review Committee outcomes — charges, grades, suspensions and fines, round by round.",
    path: "/judiciary",
  });

  useEffect(() => {
    Promise.all([api.listJudiciary(), api.listJudiciaryRounds()])
      .then(([current, allRounds]) => {
        setRound(current[0]?.round ?? allRounds[allRounds.length - 1] ?? null);
        setCharges(current);
        setRounds(allRounds);
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!round) return;
    api.listJudiciary(round).then(setCharges).catch((err) => setError(err.message));
  }, [round]);

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-5">
      <PageHero title="Judiciary" subtitle="Charges, grades and bans from the Match Review Committee." />

      {(!rounds || rounds.length > 0) && <RoundSwitcher rounds={rounds} round={round} onChange={setRound} />}

      {error && <p className="text-red-400 text-sm">{error}</p>}
      {!charges && !error && <CardListSkeleton count={5} height="h-[128px]" />}
      {charges && charges.length === 0 && (
        <p className="text-slate-500 text-sm">
          {round ? `No charges laid for ${round}.` : "No judiciary reports yet."}
        </p>
      )}

      {charges && charges.length > 0 && (
        <div className="space-y-3">
          {charges.map((c) => (
            <JudiciaryChargeCard key={c.id} charge={c} />
          ))}
        </div>
      )}
    </div>
  );
}
