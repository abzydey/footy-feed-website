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

## Matchup ratings: 2026 backtest (25 Dec 2026)

All 204 regular-season games, starters only (5,304 player-games). Rounds 6–27
were rated using only earlier rounds (4,264 predictions). Rating = what an
opponent allows a position, divided by what those same players normally do.
Green = best quarter of matchups, red = worst quarter. Figures are actual
result divided by the player's own average (which leans towards the position
average when he has few games). Chance check: opponents scrambled 200 times.

| Stat | Green | Red | Gap | Scrambles that matched it |
| --- | --- | --- | --- | --- |
| Run metres | 1.05 | 0.91 | 14% | 0 of 200 |
| Tackles | 1.02 | 0.96 | 7% | 0 of 200 |
| SuperCoach score (our estimate) | 1.02 | 0.96 | 7% | 0 of 200 |
| Tries | 1.10 | 0.97 | 13% | 3 of 200, but weak in rounds 6–16 and mid was 0.91 |
| Line breaks | 1.05 | 0.95 | 10% | 24 of 200 (not proven) |

- Red is more reliable than green: for metres, tackles and score, green faded to
  1.00–1.02 in rounds 17–27 while red stayed 0.89–0.95.
- Clearest for wingers and centres. No useful score signal for fullbacks,
  hookers, middles or second-rowers.
- It barely improves a single player's prediction (score error 19.01 → 18.99):
  use it as a tie-breaker, not a projection.
- Left/right edges (jerseys 2, 3, 12 against 4, 5, 11): splitting by side did not
  help, and a team's leaky side in odd rounds did not repeat in even rounds
  (tries r = −0.21). Don't rate edges from this. Players keep the same side 93%
  of the time; which jersey is left or right was not checked.
- Not tested: possession, who is out, weather, bench players, other seasons.

Run `load_nrl_games.cjs` in an empty folder containing `g26/`, then
`matchup_backtest.py` and `matchup_backtest_checks.py` from that folder.

## The whole tool without SuperCoach data (25 Dec 2026)

Owner's direction: try everything with nothing taken from SuperCoach. Inputs were
NRL.com's 2025 and 2026 regular seasons only (408 games). Each 2026 round was
predicted from earlier rounds. Real SuperCoach numbers for 160 players were used
only to mark the results. Exception: the price formula's fixed numbers (1086.75,
0.733, the $201,400 floor) were originally fitted to real 2026 prices.

- **Score** (simple formula, offload = 3): 2.07 off on average over 2,692 player-games,
  22% exact, 71% within 2, 92% within 5. Season averages 1.0 off on average, worst 6.1.
- **Price** started from the player's 2025 average (`average × 8,951`), then moved by our own
  scores: 5% off in Round 1, 3% by Round 10, 2–3% after. Rise or fall right 94% of the
  time, 100% for moves over $30k. Under 8 games in 2025 (35 players): 13% off, 4% by Round 15.
- **Break-even**: rounds 9–26, 3.3 off on average, 96% within 10. Rounds 3–8, 8.6 off
  (21 for players with little 2025 history).
- **Expected minutes** (role from the team list): 6.8 off against 8.7 for season average;
  10.8 against 18.8 when a player moves between bench and starting side.
- **Projected score**: 17.0 off real scores against 17.6 for season average. Small gain.
  Best 17 picks averaged 77.3 against 75.3, ahead in 12 of 22 rounds (not conclusive).
- **Hit rates**: 30+ tackles and 100+ metres close to what was said, except tackles above
  90% (said 93%, got 84%). Tries are no better than the position average, and too high
  above 50% (said 56%, got 47%).
- **Matchups on 2025**: metres (+13%), tackles (+7%) and score (+10%) hold again. Tries do
  not (+7%, within chance). Line breaks held in 2025 only.

Not available without SuperCoach: ownership % and official position eligibility.
Run `no_supercoach_backtest.py` with `g25/`, `g26/` and `prices26.json` in the folder.

## What after-round screenshots add (25 Dec 2026)

Owner's plan: run on our own data, and use screenshots of official numbers after
games to improve and check the formulas. Simulated over 2026 (160 players with
real numbers, about 100 a round; samples were random).

- **Score formula**, rounds 10–26: miss 2.01 with none, 1.81 with 30 players a round,
  1.76 with all ~100. 60 players every fourth round: 1.88. About 23% exact at best.
- **Price** gap, rounds 3–8 / 9–26: never reset $24,207 / $13,224; real starting prices only
  $5,892 / $8,857; reset every 4 rounds $4,449 / $4,621; every round $2,609 / $2,579.
- So: every player's real price once at the start, then about 30 players' scores and
  prices a round. Players not in a screenshot don't get the price reset.
- Matchup colours with cut-offs fixed beforehand from 2025 give the same 2026 result
  (metres 1.05/0.91, score 1.03/0.95, tackles 1.02/0.95).

## Matchups by stat, and picking between two players (25 Dec 2026)

Cut-offs from 2025. "Green / red" = result against the players' usual numbers, 2025 then 2026.

- Hold up in both seasons: run metres (1.05/0.92, 1.05/0.91), post-contact metres (1.04/0.93, 1.07/0.91),
  tackles (1.04/0.97, 1.02/0.95), missed tackles (more 1.11, fewer 0.94), tackle breaks (1.08/0.95, 1.02/0.95),
  halves' kick metres (1.09/0.91, 1.12/0.99), line breaks (1.09/0.94, 1.07/0.95; weaker).
- Don't colour: offloads and errors (within chance in 2026 / both seasons).
- Score colours: both seasons pooled, work for fullbacks 1.08/0.95, wingers 1.07/0.93, centres 1.03/0.95,
  halves 1.06/0.94. Not hookers, middles or second-rowers.
- Picking between two starters in the same position (2026, rounds 6–27): the higher likely score won 54% when
  under 5 apart, 61% at 5–10, 69% at 10–20, 79% above 20. Overall 64.0%, the same as season average (63.9%).
- Under 5 apart, the better score matchup won 59% (green v red) or 53% (one colour apart).

`matchup_round_data.py <round>` writes one round's data for the mockups:
https://claude.ai/artifact/FVcf5nRByM62yLa5YWnN5f

## The owner's five stats per position (25 Dec 2026)

The owner set the positions and stats the tool shows (this replaces the earlier position groups in the mockups):
FLB score, tries, try assists, line breaks, tackle breaks · CTW score, tries, line breaks, tackle breaks, try
assists · 5/8 score, try assists, line breaks, line break assists, tackle breaks · HFB score, try assists, line
break assists, forced dropouts, kicks · HOK score, tackles, try assists, line break assists, tries · FRF (props and
locks) score, tackles, runs, tackle breaks, base points · 2RF score, tackles, tries, line breaks, tackle breaks.

`position_stats_test.py` tests all 35 on 2025 and 2026 (walk-forward, rounds 6–27). A stat gets a colour only if
green beat red in both seasons and at most 5 of 100 random shuffles of the opponents did as well. Green / red, both
seasons together:

- Colour (14): FLB score 1.08/0.97; CTW score 1.06/0.94, tries 1.10/0.89, line breaks 1.14/0.93, tackle breaks
  1.06/0.91; 5/8 score 1.08/0.93, try assists 1.04/0.80; HFB score 1.06/0.93, line break assists 1.27/0.87, kicks
  1.07/0.95; FRF tackles 1.02/0.97, tackle breaks 1.07/0.95; 2RF score 1.00/0.96, tackles 1.04/0.96.
- Weak ones among those: FLB score (1.01/1.00 in 2026) and 2RF score (0.97/0.96 in 2026). With 35 tests, one or two
  passes could be luck. Recheck during 2027.
- Grey number, no colour (21): everything else, including all five hooker stats. 5/8 line breaks were 1.25/0.68
  together but reversed in 2026.
- Pooling centres with wingers makes tries hold up, which they didn't in the earlier split by position.
- Same-position picks with these positions: higher likely score won 53% (under 5 apart), 60%, 68%, 78%. Under 5
  apart, the better score matchup won 56% (green v red) or 53% (one colour apart).
- Base points here = tackles − missed tackles + runs + estimated 8m+ runs.

`position_round_data.py` writes the mockups' data; run the test first (it makes poscuts.json).

## Sentences by exact spot (25 Dec 2026)

The player page says, per stat, "Left centres average 7% more points than usual against the Titans this season."
Spots come from the jersey: 5 left wing, 4 left centre, 3 right centre, 2 right wing (the usual convention, not
checked against video). Anyone starting from another number falls back to "Centres and wingers". Second-rowers are
not split, because which of 11 and 12 is left hasn't been checked.

- The % in the sentence is the plain figure: that spot's total against the team ÷ the same players' averages in
  their other games. The colour uses the shrunk rating, so a big % from few games can still be yellow.
- `side_stats_test.py` (2025 and 2026, centres and wingers). Rated by exact spot, green / red over both seasons:
  score 1.06/0.95, line breaks 1.08/0.91, runs over 8m 1.08/0.89, tackle breaks 1.00/0.93 (weak: 0.96/0.95 in
  2026). Tries by spot do NOT hold (0.97/1.12 in 2025), so they show grey on the player page.
- Splitting by spot is no more accurate than all centres and wingers together (tries and tackle breaks are better
  together). It is there because it reads better, not because it predicts better.
- Runs over 8m (our estimate) together: 1.09/0.89, 0 of 100 shuffles as good. Among the strongest stats.
- `matchup_sentences_data.py` writes the player page's data (needs poscuts.json and n27.json).
- The "Who should I pick?" screen uses the same sentences and exact-spot colours (`pick_screen_data.py`, run after
  `position_round_data.py`). Close calls in 2026 (same position, likely scores under 5 apart): the better matchup won
  58% green v red and 53% one colour apart. The two-colour edge is all centres and wingers (59%, 1,521 pairs);
  other positions 53% (395 pairs), so the screen quotes 59% only for them.
- Under each sentence both screens show three averages: the player's own for the season, his position against that
  team, and those same players in their other games. The % compares the last two, not the player with his position
  (Farnworth averages 88, left centres v Titans 64, those left centres otherwise 59: that is the +7%).

## Season, last 10 or last 5 (25 Dec 2026)

`window_test.py`: the 14 stats that get a colour, rated from the opponent's whole season, last 10 or last 5 games
(2025 and 2026, walk-forward; a stat holds if green beat red in both seasons and at most 3 of 60 shuffles did as well).

- Season holds for 14 of 14 (they were chosen on it), last 10 for 11, last 5 for 7. Average green–red gap 0.140,
  0.109, 0.091. Recent form of the opponent's defence is a weaker guide than the full season, so Season is the default.
- Last 10 fails: 5/8 try assists, HFB line break assists, CTW tackle breaks. Last 5 also fails: HFB score, FRF
  tackles, 2RF score, CTW line breaks. A stat shows grey ("Not a reliable guide") in any view it fails, and "Too few
  games to call" under 4 games.
- `window_data.py` adds the two views to the player page's data (after `pick_screen_data.py` and `window_test.py`).
- Card layout chosen by the owner: stat and %, Favourable / Neutral / Unfavourable matchup, the position's usual
  average → against the team, then the player's own average apart from it. No sentences.

## Predictions v official results, and which team jobs they help with (25 Dec 2026)

`predictions_v_real.py`: 1,776 predictions (142 of the 160 players with official figures, Rounds 4–26 of 2026) against official SuperCoach
scores and prices. Average miss 18.1 (season average 18.7), price direction right 76%, same-position pick right 63%.

`team_jobs_test.py` (needs scipy; 20 rounds with 55+ players; same official figures):

- Trades: the five biggest predicted risers rose 100% of the time next round (+$47k) and 83% over three (+$61k);
  the five biggest fallers fell 97% and 79%. Strongest use.
- Whole team, best 13 by position under a budget: ours 830 v 777 by season average ($6.5m), 910 v 834 ($7.5m), better
  in 13 and 17 of 20 rounds.
- Who to play: same-position calls are 50% within 3 points of predicted score, 57% at 3–6, 61% at 6–10, 67% at 10–15,
  73% at 15–25, 81% above.
- Captain from a random 17: 78.1 v 74.9 by season average (perfect 110.2). Benching 4 of 17: no real gain over price
  or season average.

## Team screens (25 Dec 2026)

`team_screen_data.py` makes the Round 11 player pool for the My team, Trades, Captain and Build my team mockups.
`team_screens_mockup.html` is their source: the line-up picker (`lineup`), team builder (`buildTeam`) and the rules
(`SQUAD`, `START`, `SCORERS`, `CAP`) in one place. Rules are the 2025 ones (26 players, $11.8m, best 17 score); check
them against 2027's before building.
