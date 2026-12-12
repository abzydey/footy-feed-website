# Set-of-six ad: changes planned for 13 Dec 2026 (owner, 12 Dec)

Source: `set-of-six.cjs` and `../sfx/set_of_six_audio.py`. Timings and cuts stay the same.

1. **Opening ball.** It doesn't read as a rugby league ball. Use the ball from the
   Full Set logo (owner, 12 Dec): the purple ball with white seams in the FS mark
   (`brand/fullset-appicon.svg`). Take its paths straight from the SVG; don't redraw
   it. It spins in end over end, then lands in its spot in the FS mark, so the ball
   becomes the logo's ball (replaces the smash and shards).
2. **Tackle 3, team lists.** Show that lists update and players get crossed off.
   Capture a real 24-hour update from the app (dark theme) with the omitted players
   struck through ("Omitted from the 21 — ..."). Animate the stages INITIAL → 24-HOUR
   → FINAL as stamps. Strike lines draw across the omitted names in Siren orange.
   Keep "THE SECOND THEY DROP."
3. **Tackle 4, "EVERY STORY."** The news feed alone is the weakest scene. Use a
   collage of four real screens that slide in on the beat: news, podcasts, the social
   (X) feed and the "What's been said" mentions.
4. **Tackle 5, "NEVER MISS A MOVE."** A lock screen. A Full Set push notification
   drops in on the 10.5 s slam, then live scores tick up. Notification: Cameron Munster's signing with the
   Rabbitohs (confirmed by the club, owner 12 Dec). Wording like a real Full Set push,
   e.g. "Cameron Munster signs with the Rabbitohs".
5. Re-render both sizes (9:16, 4:5), run `check`, look at snapshots and send.
   Audio: add a notification ping at 10.5 s, and a pen-scratch tick on each
   strikethrough in tackle 3.

## Owner's answers (12 Dec)
- Team list: the 2026 Grand Final's 24-hour update (game cmukeq6610001vv9ubmtdjz95).
- Tackle 3 title: "EVERY TEAM LIST. / EVERY UPDATE."
- Live scores in tackle 5: the Grand Final, ticking up to the real final score.
- Screenshots: a mix of dark and light, as now.
- Setup: the HyperFrames skills aren't in the repo, and the scratchpad projects are gone.
  Reinstall with `npx skills add heygen-com/hyperframes` (don't send the usage beacon).
  Re-download the Archivo and JetBrains Mono fonts from the Google Fonts CSS API (browser
  user agent), recapture the screens, then rebuild with `set-of-six.cjs`.
