# Full Set social graphics

Instagram post graphics (1080×1350, saved at 2x = 2160×2700) in the Full Set
look: navy background, purple glow, Saira/Archivo, the real logo lockup from
`brand/fullset-header-lockup.svg`, and club colours from
`brand/post-maker/clubs.json`. The owner only uses the Instagram post size.

Everything renders with the preinstalled Playwright/Chromium. Output goes to
`brand/graphics/out/` (gitignored); copy a finished PNG to
`apps/web/public/news/` if it should go on a story.

## Before sending any graphic

Look at the footer: nothing may cross or touch the logo, and the source line
must sit clear of it. The Post Maker's divider stops short of the logo and long
source lines fit themselves; data graphics keep their divider above the footer.
Keep it that way in any new template.

## Data graphics (lists, charts, tables)

1. Edit the data at the top of a file in `templates/` (each one is a
   self-contained example of a graphic that went out).
2. `node brand/graphics/templates/<name>.cjs` → `out/<name>.html`
3. `node brand/graphics/shot.cjs <name>` → `out/<name>.png` (it warns if the
   content runs off the page).

Videos: an animated template exposes `setT(seconds)` (see
`templates/app-launch-video.cjs`, the gold "App out now" video).
`node brand/graphics/video.cjs <name> <seconds>` → `out/<name>.mp4` (30 fps,
no audio: add a sound in Instagram). `FRAMES="1,5,9" node … video.cjs <name>`
renders just those moments as PNGs to check before the full render.
Sound: `sfx/launch_stadium_audio.py out.wav 10` builds the stadium video's
sound from scratch (no samples): floodlight clunks, crowd, whistle, hit,
camera clicks, timed to the video. Join with
`ffmpeg -i out/app-launch-stadium.mp4 -i out.wav -c:v copy -c:a aac -shortest out/app-launch-stadium-sound.mp4`.

HyperFrames ad (`hyperframes/launch-stadium.cjs`, 11 s, with sound, the
launch post): needs app screenshots home/signings/player/team/news.png and
lockup.svg in a project's `assets/`.
```
npx -y hyperframes@0.10.37 init launch --non-interactive --skip-skills
python3 brand/graphics/sfx/launch_stadium_audio.py launch/assets/sound.wav 11 ad
node brand/graphics/hyperframes/launch-stadium.cjs launch
cd launch && npx -y hyperframes@0.10.37 check && npx -y hyperframes@0.10.37 render -o ../out/app-launch-ad.mp4
```

Moving signing poster (`hyperframes/signing-video.cjs`, 8 s, 1080x1350, with
sound): one confirmed deal, old club to new. The commands are at the top of the
file.

Weekly market wrap, animated (`hyperframes/market-wrap-video.cjs`, 14 s,
1080x1350, same data as `templates/market-wrap.cjs`, "Sponsored by House
Money" in the footer): `npx -y hyperframes@0.10.37 init wrap --non-interactive
--skip-skills`, then `node brand/graphics/hyperframes/market-wrap-video.cjs wrap
<fonts-dir>` (Archivo variable + Saira italic 900 woff2 from Google Fonts),
then check and render as above.

"Set of six" ad (`hyperframes/set-of-six.cjs`, 16 s, 1080x1920 or 1080x1350):
six tackles, one app feature each, broadcast HUD, payoff THAT'S THE FULL SET.
Sound: `python3 sfx/set_of_six_audio.py assets/sound.wav` (120 BPM, cuts on
the beat). Its project's `assets/` needs `fonts/archivo-wide-black.woff2`
(Google Fonts Archivo, width 125, weight 900), `fonts/archivo-bold.woff2`, and
iPhone screenshots (1170 wide) in `screens/`: player-dark, contract (the
contract card cropped from player-dark), fa-light, tl-dark (a game page
scrolled to its team lists), news-light and news-light-tall (/news at
390x2600). Then `node brand/graphics/hyperframes/set-of-six.cjs <project> 1080x1920`
(and again for 1080x1350 in a second project), check, render.

`common.cjs` holds the shared page (background, header, footnote, footer):
`page(title, kicker, sub, headHtml, body, note, extraCss)`, plus
`accent(clubShortName)` for a club colour that reads on navy. New graphics
should use it.

| Template | What it is |
| --- | --- |
| `market-wrap.cjs` | Weekly signings tracker wrap (every Sunday): confirmed vs reported, seasons each deal covers |
| `chiefs-payroll.cjs` | PNG Chiefs reported salaries with totals strip |
| `train-and-trial-all-clubs.cjs` | Every club's list in one image (3-column grid) |
| `train-and-trial-names.cjs` | Cards + pills layout for a handful of names |
| `signed-for-2028.cjs` | Players signed for a season, by club |
| `origin-rounds.cjs`, `frequent-flyers.cjs`, `toughest-roads.cjs`, `who-they-play-twice.cjs`, `game-days.cjs` | 2027 draw graphics (data in `data/`) |
| `news-cards.cjs` | Text-only news cards |
| `transfer-buzz.cjs` | A day's transfer news as a two-slide carousel: one card per story, club stripe, OFFICIAL or REPORTED tag |
| `roster-spots-2027.cjs` | Same for 2027, with notes for players not confirmed as top 30 or development |
| `roster-spots-2028.cjs` | Top-30 spots signed/open and development deals per club for a season |
| `reported-deals.cjs` | Deals reported but not yet official, grouped by club |
| `top-free-agents.cjs` | Top 10 free agents still available, with clubs linked in our stories (reported deals left out and named) |
| `feature-player-search.cjs` | Feature announcement: two phone screens (screenshots in `assets/`) under a headline |
| `feature-whats-been-said.cjs` | Feature post: the Home "What's Been Said" card above a phone screen of podcast search results |
| `top-30-tracker.cjs` | Which clubs have released their official top 30 (player counts) and which are still waiting |
| `where-will-he-land.cjs` | Instagram Story poll slides (1080×1920; render with `shot-story.cjs`), lower third left clear for the poll sticker |

For the market wrap, pull the week's moves from
`https://footy-feedapi-production.up.railway.app/api/transfers?limit=1000`
(`announcedAt` within Mon–Sun) and mark `reported` deals with an asterisk.

## Photo posts (Post Maker)

```
node brand/graphics/post.cjs <photo> <breaking|team|signing> "<headline>" "<summary>" <name> "<source>" [fromClub toClub | club]
```

For team/breaking posts the optional last argument is the club slug for the colour
stripe; leave it out for no stripe.

Builds `brand/post-maker` and saves `out/<name>.png`. Use "team" (purple
"Team news" kicker) for talking points that aren't breaking. A long source line
fits itself (drops "· fullset.au", then shrinks), so full bylines are fine. Use a non-breaking
space to keep "$6 million" together.

## Tweet on a Full Set background

```
node brand/graphics/tweetcard.cjs <src.png> <x> <y> <w> <h> <out.png>
```

Crop is in the screenshot's own pixels. Convert JPEGs to PNG first.
