# SuperCoach research (Dec 2026)

Planning work for a SuperCoach section. Nothing here is live on the site.

## Scores (from NRL.com stats)

Since 2026 NRL SuperCoach scores come from the NRL's own stats (SC Playbook,
Feb 2026), the same feed as NRL.com's match centre. NRL.com's public per-player
totals (`stats.players` in the match centre `q-data`) plus NRL Fantasy's
per-player file (`fantasy.nrl.com/data/nrl/stats/players/{id}.json`, which
splits offloads to hand `OFH` / to ground `OFG`) get within about 1.5-2 points
of the real score; about a quarter are exact. Not exact, because the public
data has no split of runs into 8m+ vs under 8m, and no try contributions.
Points table used (Wikipedia, 2019; fits 2026 data): try 17, try assist 12,
goal 4, missed goal -2, field goal 5 (2-pt 10), tackle 1, missed tackle -1,
tackle break 2, forced drop-out 6, offload to hand 4 / to ground 2, line break
10, line-break assist 8, 40/20 or 20/40 10, run 8m+ 2 / under 8m 1, intercept
5, kick dead -3, penalty -2, error -2, sin bin -8, send-off -16.
The owner decided (18 Dec 2026) live scores aren't needed: tools will use real
SuperCoach data.

## Price formula (fitted to 2,375 real 2026 price changes)

Data: round-by-round 2026 prices and scores for 160 players from
nrlsupercoachstats.com (`highcharts/data-yearplot.php`).

    new price = c × (old price + 1086.75 × sum of the player's last 3 scores)
    rounded to the nearest $100, never below $201,400 (the minimum price)

- A price changes only in a round the player plays, starting with his 3rd game
  of the season (first two games: no change).
- "Last 3 scores" = his last three games played (byes/missed rounds skipped).
- c is one number per round for every player, 0.724-0.742 in 2026.
- With each round's own c: 76% of prices exact to the dollar, 100% within $100.
- Predicting with last round's c: about $1,900 off on average (real weekly
  moves average $22,000).
- c looks like it keeps total player value level (c = Σ old prices / Σ (old
  price + 1086.75 × last-3 sum)); with only 160 of ~590 players this predicts
  within ~$2,000. Next step: test it with every player's data for a round.
- Break-even for next game (score that keeps price unchanged):
  BE = (old price / c − old price) / 1086.75 − (sum of his previous 2 scores).

`price_formula_fit.py` is the fitting script (reads a `prices26.json` of
{name: {score[], mins[], price[]}} by round).
