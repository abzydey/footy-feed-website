import type { TeamListStages } from "./api";

// Reads the players out of a team list's text.
export interface NumberedPlayer {
  number: number;
  name: string;
}

export interface TeamSheet {
  starters: NumberedPlayer[];
  bench: NumberedPlayer[];
  reserves: NumberedPlayer[];
}

// Matches "14. Blake Mozer" style tokens wherever they appear in a team-list
// body — including right after a "Bench:"/"Reserves:" label, since those are
// followed by the same "N. Name" pattern. Requires the digits to be
// immediately followed by a literal "." (not just any digits — "1-19" or
// "20th" in a free-text update like "named 1-19 as originally listed" or
// "Blake Wilson is the 20th man" won't match), so a short change blurb
// naturally parses to zero entries rather than a broken partial table.
const NUMBERED_PLAYER = /(\d{1,2})\.\s*([^,.]+?)(?=,|\.|$)/g;

function extractPlayers(segment: string): NumberedPlayer[] {
  return [...segment.matchAll(NUMBERED_PLAYER)].map((m) => ({ number: Number(m[1]), name: m[2].trim() }));
}

// Splits into starters/bench/reserves by the "Bench:"/"Reserves:" section
// labels admin entries always use, rather than by jersey number range — a
// number alone doesn't reliably say which tier a player's actually in (a
// starter dropping back to interchange keeps their real number rather than
// being renumbered into the 14-19 range, and a special tribute jersey like
// a one-off No.23 for a milestone game shouldn't get shuffled into
// "Reserves" just because 23 is a high number).
export function parseTeamList(body: string): TeamSheet | null {
  const totalMatches = [...body.matchAll(NUMBERED_PLAYER)];
  if (totalMatches.length < 10) return null; // doesn't look like a full team sheet — render as plain text instead

  const benchIdx = body.indexOf("Bench:");
  const reservesIdx = body.indexOf("Reserves:");

  if (benchIdx === -1) {
    // No section labels present — fall back to the old number-range
    // bucketing so a body without them still renders sensibly.
    const players = totalMatches.map((m) => ({ number: Number(m[1]), name: m[2].trim() }));
    return {
      starters: players.filter((p) => p.number <= 13),
      bench: players.filter((p) => p.number >= 14 && p.number <= 19),
      reserves: players.filter((p) => p.number >= 20),
    };
  }

  return {
    starters: extractPlayers(body.slice(0, benchIdx)),
    bench: extractPlayers(reservesIdx === -1 ? body.slice(benchIdx) : body.slice(benchIdx, reservesIdx)),
    reserves: reservesIdx === -1 ? [] : extractPlayers(body.slice(reservesIdx)),
  };
}

// Pulls the comma-separated names out of a 24hr/Final update's "Omitted
// from the NN — Name, Name." clause (see routes/events.ts admin entries) —
// used to strike those names through on the INITIAL roster grid so it's
// obvious at a glance who dropped out later, without losing the original
// full list.
const OMITTED_NAMES = /Omitted from the \d+ — ([^.]+)\./;

export function parseOmittedNames(body: string | undefined): string[] {
  if (!body) return [];
  const match = body.match(OMITTED_NAMES);
  if (!match) return [];
  return match[1]
    .split(",")
    .map((n) => n.trim())
    .filter(Boolean);
}

// Names on the Final grid that occupy a different slot than they (or
// whoever was there before) did on the Initial grid — a position swap, or
// a bench/reserve player promoted into the run-on side. Starters are
// compared slot-by-slot (jersey number tracks the player, not the
// position, per NRL convention and this app's own data — see
// nrl_jersey_number_positions memory — so list order, not number, is what
// actually encodes "which position" for 1-13). Bench is compared as a set,
// not by slot order: bench interchange order carries no positional
// meaning the way starters 1-13 do, and comparing by order would falsely
// flag every player listed after whoever actually moved, just because
// removing one name shifts everyone else's index.
export function computeChangedNames(initialBody: string | undefined, finalBody: string | undefined): Set<string> {
  if (!initialBody || !finalBody) return new Set();
  const initial = parseTeamList(initialBody);
  const final = parseTeamList(finalBody);
  if (!initial || !final) return new Set();

  const changed = new Set<string>();
  final.starters.forEach((p, i) => {
    if (initial.starters[i]?.name.toLowerCase() !== p.name.toLowerCase()) changed.add(p.name.toLowerCase());
  });
  const initialBenchNames = new Set(initial.bench.map((p) => p.name.toLowerCase()));
  for (const p of final.bench) {
    if (!initialBenchNames.has(p.name.toLowerCase())) changed.add(p.name.toLowerCase());
  }
  return changed;
}
