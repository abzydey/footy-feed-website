#!/usr/bin/env bash
# Rebuilds squads and contracts (SquadPlayer/SquadSeason) from the current
# signings tracker, free agency list and owner rulings, then loads them.
# Run after addTransfer.ts / setFreeAgents.ts changes, or after editing
# scripts/research/build_squads.py.  Usage: bash scripts/refreshSquads.sh
set -euo pipefail
cd "$(dirname "$0")/.."
TMP="$(mktemp -d)"
(cd apps/api && npx tsx scripts/dumpSquadSources.ts "$TMP/db.json")
python3 -I scripts/research/build_squads.py "$TMP/db.json"
(cd apps/api && npx tsx scripts/loadSquads.ts)
rm -rf "$TMP"
