# 2027 rosters — working notes

Source data: Zero Tackle's 2027 contracts (17 clubs, no Bears), sent by the owner
as `nrl_2027_contracts.pdf` on 1 Dec 2026 (JSON inside a PDF: club, player, list
Top 30/Development, years 2027–2031, contractedUntil, notes). Extracted copy kept
in `docs/research/2027-contracts-zerotackle.json` (uploads don't survive a
container reset).

## Owner's rulings (3 Dec 2026) — these override the PDF

- Harry Grant: off contract end of 2027 (player option expired).
- Jordan Riki: off contract end of 2027 (not signed for 2028).
- Joseph Tapine, Matthew Timoko: off contract end of 2027 until news they've
  taken their player options.
- Sebastian Su'a: to the end of 2028 (Dolphins: 2027 and 2028).
- Cooper Clarke, Hayden Watson: to 2032 (Full Set), not 2031.
- Cody Walker: to 2027, with a club option for 2028; likely to retire.
- Salesi Foketi: re-signed to 2029 (2 Dec).
- Hugo Hart: development contract for 2027, top 30 from 2028 (Manly).
- Leeroy Weatherall: joined the Cowboys' 2027 development list (from the Dragons).
  Cowboys 2027 development list: Xavier Kerrisk, Matt Watts, Archie Mesritz,
  Fanafou Seve, Jake Elliott, Leeroy Weatherall. Train and Replacement contracts:
  Taj Lateo, Tyson Walker, Taylan To'a.
- Tony Sukkar (Wests Tigers): on the NRL list, re-signed to 2028.
- Sharks' Liam Challenor, Jamie Curran, Chris Matagi: junior deals, not top 30 or
  development lists — leave out of 2027 roster counts.
- Toby Rudolf (Sharks): off contract end of 2027 (Full Set).
- Spellings: use Full Set's (Clint Gutherson, Will Kennedy, Sam Hughes, Dom Young).
- Broncos development player "Penisini": Richard Penisini (owner, 3 Dec).
- Cameron Bukowski (Broncos): contracted for 2027.
- Itula Seve (Roosters): signed to the end of 2028.
- Fynn Laffranchi (Titans): train-and-trial for 2027 — not on the 2027 lists.
- Zane Timmins (Dragons): train-and-trial for 2027 and 2028, development list from
  2029 — not on the 2027 lists.
- Eels: the PDF shows 31 top-30 players for 2027. Remove Josh Addo-Carr (not
  playing for the Eels in 2027; still technically contracted, Eels won't offer
  2028). That leaves exactly 30. Owner checked the list (3 Dec): Saxon Pryke is top 30;
  owner suspects Christopher Petrus (to 2028) and maybe Ryda Talagi (to 2029) are on
  development deals for 2027 but can't confirm. The Eels' re-signing article (28 Aug)
  gives lengths only, not the contract type. Left in the top 30 until confirmed.

## Perth Bears 2027 squad (perthbears.com.au, 3 Dec 2026) — 27 players

Backs: Tyran Wishart (halfback), Toby Sexton (five-eighth), Sean Russell (centre),
Niwhai Puru (halfback), Nick Meaney (fullback), Mason Barber (fullback), Luke
Laulilii (winger), Jonathan Sua (winger), Jack Cole (five-eighth), Harry Newman
(centre), Gehamat Shibasaki (winger), Chris Vea'ila (centre), Blake Wilson
(winger), Apa Twidle (halfback).

Forwards: Tyson Smoothy (hooker), Siosifa Talakai (2nd row), Scott Sorensen (2nd
row), Morgan Smithies (lock), Mikolaj Oledzki (prop), Mavrik Geyer (2nd row),
Luke Smith (2nd row), Liam Henry (prop), Kit Laulilii (lock), Josh Curran (lock),
James McDonnell (2nd row), Iszac Fa'asuamaleaui (prop), Corey Horsburgh (prop).

Also signed for 2027 but not yet on the club's page (owner's screenshots of the
signing reports, 4 Dec): Jope Rauqe (19, winger, ex-Bulldogs), Cooper Watters
(20, rugby union, two-year deal = 2027–28), Heath Mason (utility, ex-Wests
Tigers). With them the Bears have 30 for 2027 (full).

Not in 2027 (in the 2028 squad): Matt Burton (Bulldogs in 2027), Emarly
Bitungane (London Broncos in 2027).

Open question: the 2028 roster article lists 30 Bears for 2028 without Watters
or Mason. Watters' two-year deal runs to 2028, so the 2028 list is over 30 or
someone in it isn't actually signed for 2028. Mason's length is unknown.

## 2027 top-30 counts used in the roster spots graphic (3 Dec 2026)

From the Zero Tackle data with the rulings above: Addo-Carr off the Eels,
Laffranchi and Timmins out (train-and-trial), Hart moved to development, Tony
Sukkar added to the Wests Tigers. Bears from their squad page.

Roosters 25, Cowboys 25, Wests Tigers 27, Broncos 27, Raiders 27, Sharks 27,
Sea Eagles 27, Storm 27, Panthers 27, Dragons 27, Bulldogs 28,
Dolphins 28, Knights 28, Titans 29, Rabbitohs 29, Warriors 29, Bears 30
(27 on their page + Rauqe, Watters, Mason), Eels 30.

Not confirmed top 30 vs development (graphic notes them): Eels' Christopher
Petrus and Ryda Talagi. Add other clubs' cases here as the owner finds them.

Train-and-trial check (4 Dec): all 166 players on CODE's 2027 train-and-trial list
(brand/graphics/templates/train-and-trial-all-clubs.cjs) were checked against the
2027 top-30 counts, including the Bears' 30. None is counted in a top 30. Only
overlap: Tyreece Tait (Dolphins), listed as development by Zero Tackle, so not in
the count either way. Laffranchi, Timmins and the Sharks juniors were already out.

Owner's rule (4 Dec): anything in Full Set's own stories and data (from articles)
is correct and overrides the Zero Tackle data. Applied from our stories:
- Sam Verrills (Roosters): one-year development deal for 2027 (20 Oct story) —
  out of the top 30. Roosters 24.
- Heath Mason (Bears): one-year development list deal for 2027 (10 Nov story) —
  out of the top 30. Bears 29 (27 on their page + Rauqe + Watters). Mason isn't in
  the 2028 squad, which settles half of the 2028 question above; Watters (two-year
  deal) still isn't in the 2028 list of 30.
Updated counts: Roosters 24, Cowboys 25, Wests Tigers 27, Broncos 27, Raiders 27,
Sharks 27, Sea Eagles 27, Storm 27, Panthers 27, Dragons 27, Bulldogs 28,
Dolphins 28, Knights 28, Titans 29, Rabbitohs 29, Warriors 29, Bears 29, Eels 30.
Already matching our stories: Clune and Baker (Knights development), Hart (Manly
development), Dufty and Vai (train-and-trial, not in the data).

Owner confirmed (4 Dec): top 30 — Jed Stuart (Raiders), Taine Tuaupiki and Tanner
Stowers-Smith (Warriors), Tevita Naufahu (Dolphins), Tallis Duncan (Rabbitohs).
Development — Sam Verrills (Roosters). Club websites aren't up to date and don't
show top 30 vs development. Still unknown, asked of followers on @NRLCentral:
Christopher Petrus and Ryda Talagi (Eels), Malachi Smith, Mark Tuialii and Ethan
Sanders (Raiders), Ashton and Onitoni Large (Sea Eagles), Cooper Watters (Bears).

Owner confirmed (4 Dec, later): Ethan Sanders and Josiah Pahulu (Raiders) are top 30.
Still unknown (in the @NRLCentral tweet): Petrus, Talagi (Eels); Malachi Smith, Mark
Tuialii (Raiders); Ashton and Onitoni Large (Sea Eagles); Cooper Watters, Jope Rauqe
(Bears); Cameron Bukowski (Broncos).

Addo-Carr (4 Dec): released by the Eels, signed with the Wests Tigers to 2028. Wests Tigers 28 for 2027.

Follower replies to the @NRLCentral question (4 Dec, sent by the owner, applied):
- Development: Christopher Petrus and Ryda Talagi (Eels) → Eels 28; Cooper Watters
  and Jope Rauqe (Bears) → Bears 27. (Watters on development also explains why he
  isn't in the Bears' 2028 top 30.)
- Top 30: Ashton and Onitoni Large (Manly); Malachi Smith and Mark Tuialii (Raiders).
- A reply also said Stephen Nunn and Jackson Koina (Eels) are development for 2027;
  CODE's list had them train-and-trial. Not counted either way.
- Still unanswered: Cameron Bukowski (Broncos), counted as top 30.
Counts now: Roosters 24, Cowboys 25, Broncos/Raiders/Sharks/Sea Eagles/Storm/
Panthers/Dragons/Bears 27, Wests Tigers/Bulldogs/Dolphins/Knights/Eels 28,
Titans/Rabbitohs/Warriors 29.

Wil Sullivan (Knights): medically retired May 2026 — not in 2027 or 2028 counts. Knights 27 for 2027.

Updated Zero Tackle file (6 Dec, v2 with options and per-season prices): no player or price changes; options added as notes. Fa'asuamaleaui (PO 2031) and Ponga (CO 2031) now to 2030; Stewart (MO), McCarthy (PO), Capper (CO) have 2027 as an option year — still counted for 2027.

Jarome Luai (5 Dec, owner sent CODE Sports 28 Aug): two-year Chiefs deal, 2028–29, player option for 2030. Squads and tracker updated (to 2029).

Deine Mariner (5 Dec, owner): reported Chiefs deal from 2029 (CODE Sports 5 Dec: agreed to join the Chiefs in 2029; Broncos weighing a 2028 deal). Tracker entry reported; squads show 2029 Chiefs* with length not reported, 2028 open. Market wrap: show as 'from 2029'.

Chiefs lengths (5 Dec, from the club's announcements as quoted in coverage; NRL.com pages need a login): Alex Johnston one-year deal (2028 only); Joseph Manu two-year deal (2028–29); Luai 2028–29 with a 2030 option confirmed. Tracker updated. Still unknown: Matty Lees (club/Saints give no length; Rugby League Hub says two years, unconfirmed). Navale (reported): Telegraph via Zero Tackle says three years. O'Sullivan (reported): no length found.
Matty Lees (owner, 5 Dec): two-year Chiefs deal, 2028–29, about $500k a season (reported). Navale and O'Sullivan not confirmed — left as reported, length not reported.
