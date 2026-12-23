import { Game, PlayerProfile, Signing, TryScorer } from "./api";
import { body, display, fitText, loadImage } from "./canvas";
import { formatSalary } from "./contracts";
import { FIELD_SPOTS, markerColors, surnameOf } from "./field";
import { dealLine } from "./signings";
import { posterColors, teamColors } from "./teamBadge";

// Pictures of one player, or two side by side, for fans to post: 1080×1350,
// in the club's colours, the same look as his page. Always the dark look,
// whatever theme the person uses.
const W = 1080;
const H = 1350;
const PAD = 72;
const WHITE = "#FFFFFF";
const SOFT = "rgba(255,255,255,0.78)";
const LINE = "rgba(255,255,255,0.18)";
const navy = (alpha: number) => `rgba(11,21,51,${alpha})`;
const RAKE = Math.tan((16 * Math.PI) / 180);

type Season = PlayerProfile["seasons"][number];
const currentOf = (p: PlayerProfile): Season | undefined => p.seasons.find((s) => s.season >= 2027) ?? p.seasons[p.seasons.length - 1];
const colorsOf = (s?: Pick<Season, "team">) => {
  const c = s ? teamColors(s.team) : [];
  return c.length ? c : ["#142048"];
};
const split = (name: string) => {
  const at = name.indexOf(" ");
  return at < 0 ? ["", name] : [name.slice(0, at), name.slice(at + 1)];
};

// "Signed to 2031", "Off contract after 2027", with an asterisk while the
// last season is only a report.
function headlineFact(p: PlayerProfile): string {
  const last = p.seasons[p.seasons.length - 1];
  if (!last) return "No contract on record";
  return `Signed to the end of ${last.season}${last.reported ? "*" : ""}`;
}

function nextClub(p: PlayerProfile): Season | undefined {
  const now = currentOf(p);
  return p.seasons.find((s) => now && s.season > now.season && s.team.slug !== now.team.slug);
}

// Club colour, two raked bands fading downwards, navy shade: ClubCanvas.
function paintClub(ctx: CanvasRenderingContext2D, s: Pick<Season, "team"> | undefined, x: number, y: number, w: number, h: number, shade = 0.82) {
  const [c1, c2 = WHITE, c3 = c2] = s ? posterColors(s.team) : colorsOf(s);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = c1;
  ctx.fillRect(x, y, w, h);
  const band = (right: number, width: number, color: string) => {
    const g = ctx.createLinearGradient(0, y, 0, y + h * 0.6);
    g.addColorStop(0.15, color);
    g.addColorStop(1, `${color.slice(0, 7)}00`);
    ctx.fillStyle = g;
    const left = x + w * right;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(left + w * width, y);
    ctx.lineTo(left + w * width - h * RAKE, y + h);
    ctx.lineTo(left - h * RAKE, y + h);
    ctx.fill();
  };
  band(0.9, 0.12, c2);
  band(1.06, 0.028, c3);
  const across = ctx.createLinearGradient(x, 0, x + w, 0);
  across.addColorStop(0, navy(0.72));
  across.addColorStop(0.55, navy(0.4));
  across.addColorStop(1, navy(0.05));
  ctx.fillStyle = across;
  ctx.fillRect(x, y, w, h);
  const up = ctx.createLinearGradient(0, y + h, 0, y);
  up.addColorStop(0, navy(0.97));
  up.addColorStop(0.45, navy(shade));
  up.addColorStop(0.85, navy(0));
  ctx.fillStyle = up;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

async function start(canvas: HTMLCanvasElement) {
  canvas.width = W;
  canvas.height = H;
  await Promise.all([document.fonts.load(display(80)), document.fonts.load(body(600)(30)), document.fonts.load(body(700)(30))]).catch(() => {});
  const ctx = canvas.getContext("2d")!;
  ctx.textBaseline = "alphabetic";
  return ctx;
}

async function footer(ctx: CanvasRenderingContext2D, note: string | null) {
  if (note) {
    ctx.textAlign = "left";
    ctx.font = body(600)(23);
    ctx.fillStyle = SOFT;
    ctx.fillText(note, PAD, H - 158);
  }
  ctx.fillStyle = LINE;
  ctx.fillRect(PAD, H - 128, W - PAD * 2, 2);
  try {
    const logo = await loadImage("/brand/fullset-header-lockup.svg");
    const h = 54;
    ctx.drawImage(logo, PAD, H - 94, (logo.naturalWidth / logo.naturalHeight) * h, h);
  } catch {
    /* the address alone still credits us */
  }
  ctx.textAlign = "right";
  ctx.font = body(700)(27);
  ctx.fillStyle = SOFT;
  ctx.fillText("fullset.au", W - PAD, H - 57);
  ctx.textAlign = "left";
}

function noteFor(seasons: Season[]): string | null {
  return (
    [seasons.some((s) => s.reported) && "* Reported, not yet announced by the club.", seasons.some((s) => s.salary != null) && "Salaries are media reports."]
      .filter(Boolean)
      .join(" ") || null
  );
}

// The contract bar: a block a season in that club's colours, then "Open".
function contractBar(ctx: CanvasRenderingContext2D, seasons: Season[], y: number, h: number) {
  const gap = 12;
  const n = seasons.length + 1;
  const w = (W - PAD * 2 - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const s = seasons[i];
    const x = PAD + i * (w + gap);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 18);
    if (s) {
      const [c1, c2 = c1] = colorsOf(s);
      ctx.globalAlpha = s.reported ? 0.5 : 1;
      ctx.save();
      ctx.clip();
      ctx.fillStyle = c1;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.8, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + w * 0.8 - h * RAKE, y + h);
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 18);
    if (!s || s.reported) ctx.setLineDash([9, 8]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = s && !s.reported ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.5)";
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = s ? WHITE : SOFT;
    ctx.font = display(Math.min(38, w * 0.3));
    ctx.fillText(String(s ? s.season : seasons[seasons.length - 1].season + 1), x + 2, y + h + 46);
    ctx.fillStyle = SOFT;
    ctx.fillText(fitText(ctx, s ? s.team.shortName + (s.reported ? "*" : "") : "Open", w, body(600), 25, 17), x + 2, y + h + 80);
  }
}

// A confirmed deal: the poster at /signings/:id as a picture.
export async function drawSigningCard(canvas: HTMLCanvasElement, s: Signing): Promise<void> {
  const ctx = await start(canvas);
  paintClub(ctx, { team: s.toTeam }, 0, 0, W, H, 0.62);
  const [first, last] = split(s.player);

  ctx.fillStyle = WHITE;
  ctx.font = body(700)(42);
  ctx.fillText(s.kind === "RE_SIGNED" ? "Staying" : s.kind === "UPGRADED" ? "Upgraded to the top 30" : "Signed", PAD, 520);
  ctx.fillStyle = SOFT;
  ctx.font = display(74);
  ctx.fillText(first.toUpperCase(), PAD, 614);
  ctx.fillStyle = WHITE;
  ctx.fillText(fitText(ctx, last.toUpperCase(), W - PAD * 2, display, 214, 70), PAD - 4, 790);

  const old = s.fromTeam?.shortName ?? s.fromLabel;
  const route = s.kind === "SIGNED" && old ? `${old}  →  ${s.toTeam.name}` : s.toTeam.name;
  ctx.fillText(fitText(ctx, route, W - PAD * 2, body(700), 52, 32), PAD, 890);
  ctx.fillStyle = SOFT;
  ctx.fillText(fitText(ctx, [s.position, dealLine(s)].filter(Boolean).join(" · "), W - PAD * 2, body(600), 36, 24), PAD, 948);

  if (s.seasons.length > 1) {
    const gap = 14;
    const w = (W - PAD * 2 - gap * (s.seasons.length - 1)) / s.seasons.length;
    const [c1, c2 = c1] = colorsOf({ team: s.toTeam });
    s.seasons.forEach((y, i) => {
      const x = PAD + i * (w + gap);
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.moveTo(x + 5, 1018);
      ctx.lineTo(x + w, 1018);
      ctx.lineTo(x + w - 5, 1034);
      ctx.lineTo(x, 1034);
      ctx.fill();
      ctx.fillStyle = WHITE;
      ctx.font = display(Math.min(52, w * 0.34));
      ctx.fillText(String(y), x, 1092);
    });
  }
  await footer(ctx, null);
}

// A finished game in the winner's colours: the score, then who scored.
export async function drawResultCard(canvas: HTMLCanvasElement, game: Game, homeTries: TryScorer[], awayTries: TryScorer[]): Promise<void> {
  const ctx = await start(canvas);
  const hs = game.homeScore ?? 0;
  const as = game.awayScore ?? 0;
  const winner = as > hs ? game.awayTeam : game.homeTeam;
  paintClub(ctx, { team: winner }, 0, 0, W, H, 0.7);

  ctx.fillStyle = SOFT;
  ctx.fillText(fitText(ctx, [game.round, game.venue].filter(Boolean).join(" · "), W - PAD * 2, body(600), 34, 22), PAD, 128);
  const decider = /^grand final$/i.test(game.round);
  ctx.fillStyle = WHITE;
  // Narrower than the page, to stay clear of the club stripes.
  if (hs === as) ctx.fillText(fitText(ctx, "FULL TIME", 770, display, 150, 70), PAD - 4, 400);
  else {
    ctx.fillText(fitText(ctx, winner.shortName.toUpperCase(), 770, display, 190, 80), PAD - 4, 372);
    ctx.font = display(104);
    ctx.fillText(decider ? "PREMIERS" : "WIN", PAD - 2, 474);
  }

  const row = (team: Game["homeTeam"], score: number, other: number, y: number) => {
    ctx.fillStyle = score >= other ? WHITE : SOFT;
    ctx.fillText(fitText(ctx, team.shortName, 640, body(700), 60, 36), PAD, y);
    ctx.textAlign = "right";
    ctx.font = display(128);
    ctx.fillText(String(score), W - PAD - 6, y + 22);
    ctx.textAlign = "left";
  };
  row(game.homeTeam, hs, as, 640);
  ctx.fillStyle = LINE;
  ctx.fillRect(PAD, 694, W - PAD * 2, 2);
  row(game.awayTeam, as, hs, 796);

  // One line a scorer, his minutes together. Trimmed if a side ran riot.
  const colW = (W - PAD * 2 - 48) / 2;
  const list = (tries: TryScorer[], x: number, title: string) => {
    const by = new Map<string, number[]>();
    for (const t of [...tries].sort((a, b) => a.minute - b.minute)) by.set(t.scorer, [...(by.get(t.scorer) ?? []), t.minute]);
    if (by.size === 0) return;
    ctx.fillStyle = SOFT;
    ctx.font = body(600)(26);
    ctx.fillText(`${title} tries`, x, 908);
    const lines = [...by].map(([who, mins]) => `${surnameOf(who)} ${mins.map((m) => `${m}'`).join(", ")}`);
    const most = 6;
    const cut = lines.length > most ? [...lines.slice(0, most - 1), `and ${lines.length - most + 1} more`] : lines;
    ctx.fillStyle = WHITE;
    cut.forEach((l, i) => ctx.fillText(fitText(ctx, l, colW, body(700), 32, 20), x, 956 + i * 43));
  };
  list(homeTries, PAD, game.homeTeam.shortName);
  list(awayTries, PAD + colW + 48, game.awayTeam.shortName);
  await footer(ctx, null);
}

// `shirt`: his own club's colours, when a side mixes clubs.
type SheetPlayer = { number: number; name: string; shirt?: { fill: string; ring: string; text: string } };
const STAGE_TITLE: Record<string, string> = { FINAL: "Final team", TWENTY_FOUR_HOUR: "24-hour team list" };

// The 13 on the field and the bench, for sharing a team list or a fan's
// best 19.
export async function drawTeamSheet(
  canvas: HTMLCanvasElement,
  team: { slug: string; name: string; shortName: string; primaryColor: string | null },
  current: { sheet: { starters: SheetPlayer[]; bench: SheetPlayer[] }; stage: string; out: Set<string> },
  title: string,
  subtitle = STAGE_TITLE[current.stage] ?? "Team list"
): Promise<void> {
  const ctx = await start(canvas);
  const { turf, ...kit } = markerColors(team);
  ctx.fillStyle = turf;
  ctx.fillRect(0, 0, W, H);
  const top = 170;
  const height = 850;
  ctx.fillStyle = "rgba(255,255,255,0.045)";
  for (let i = 0; i < 7; i += 2) ctx.fillRect(0, top + (i * height) / 7, W, height / 7);
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  for (const f of [2, 4, 6]) ctx.fillRect(PAD, top + (f * height) / 7, W - PAD * 2, 3);
  const shade = ctx.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, navy(0.55));
  shade.addColorStop(0.2, navy(0));
  shade.addColorStop(0.7, navy(0.35));
  shade.addColorStop(0.8, navy(0.9));
  shade.addColorStop(1, navy(0.97));
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = WHITE;
  ctx.fillText(fitText(ctx, team.shortName.toUpperCase(), 560, display, 92, 50), PAD - 2, 122);
  ctx.textAlign = "right";
  ctx.fillText(fitText(ctx, title, 420, body(700), 34, 22), W - PAD, 88);
  ctx.fillStyle = SOFT;
  ctx.font = body(600)(27);
  ctx.fillText(subtitle, W - PAD, 126);

  ctx.textAlign = "center";
  const named = (p: { name: string }) => !current.out.has(p.name.toLowerCase());
  current.sheet.starters.forEach((p, i) => {
    const x = (FIELD_SPOTS[i][0] / 100) * W;
    const y = top + (FIELD_SPOTS[i][1] / 100) * height - 14;
    const { fill, ring, text } = p.shirt ?? kit;
    ctx.globalAlpha = named(p) ? 1 : 0.45;
    ctx.beginPath();
    ctx.arc(x, y, 46, 0, Math.PI * 2);
    ctx.fillStyle = ring;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 41, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.fillStyle = text;
    ctx.font = display(44);
    ctx.fillText(String(p.number), x - 2, y + 16);
    ctx.fillStyle = WHITE;
    ctx.fillText(fitText(ctx, surnameOf(p.name), 250, body(700), 29, 20), x, y + 82);
    ctx.globalAlpha = 1;
  });

  ctx.textAlign = "left";
  ctx.fillStyle = SOFT;
  ctx.font = body(600)(26);
  ctx.fillText("Bench", PAD, 1070);
  const bench = current.sheet.bench.filter(named).slice(0, 6);
  const colW = (W - PAD * 2) / 3;
  bench.forEach((p, i) => {
    const x = PAD + (i % 3) * colW;
    const y = 1116 + Math.floor(i / 3) * 48;
    ctx.fillStyle = SOFT;
    ctx.font = display(30);
    ctx.fillText(String(p.number), x, y);
    ctx.fillStyle = WHITE;
    ctx.fillText(fitText(ctx, p.name, colW - 64, body(700), 29, 18), x + 48, y);
  });
  await footer(ctx, null);
}

export async function drawPlayerCard(canvas: HTMLCanvasElement, p: PlayerProfile): Promise<void> {
  const ctx = await start(canvas);
  const now = currentOf(p);
  paintClub(ctx, now, 0, 0, W, H);
  const [first, last] = split(p.name);

  ctx.fillStyle = SOFT;
  ctx.fillText(fitText(ctx, [p.position, now?.team.name].filter(Boolean).join(" · "), W - PAD * 2, body(600), 34, 24), PAD, 128);
  ctx.font = display(68);
  ctx.fillText(first.toUpperCase(), PAD, 474);
  ctx.fillStyle = WHITE;
  ctx.fillText(fitText(ctx, last.toUpperCase(), W - PAD * 2, display, 190, 70), PAD - 4, 634);

  ctx.fillStyle = WHITE;
  ctx.fillText(fitText(ctx, headlineFact(p), W - PAD * 2, body(700), 50, 34), PAD, 734);
  const next = nextClub(p);
  const paid = p.seasons.find((s) => s.salary != null);
  const facts = [
    next && `Joins the ${next.team.shortName}${next.reported ? "*" : ""} in ${next.season}`,
    paid && `${formatSalary(paid.salary!)} in ${paid.season}, as reported`,
  ].filter((f): f is string => Boolean(f));
  if (facts.length) {
    ctx.fillStyle = SOFT;
    ctx.fillText(fitText(ctx, facts.join(" · "), W - PAD * 2, body(600), 34, 22), PAD, 788);
  }
  if (p.seasons.length) contractBar(ctx, p.seasons, 868, 148);
  await footer(ctx, noteFor(p.seasons));
}

export async function drawCompareCard(canvas: HTMLCanvasElement, a: PlayerProfile, b: PlayerProfile): Promise<void> {
  const ctx = await start(canvas);
  ctx.fillStyle = "#0B1533";
  ctx.fillRect(0, 0, W, H);
  const half = W / 2;
  const top = 560;
  const sides = [a, b].map((p, i) => ({ p, now: currentOf(p), x: i * half }));
  for (const { p, now, x } of sides) {
    paintClub(ctx, now, x, 0, half, top, 0.5);
    const [first, last] = split(p.name);
    const left = x + (x ? 40 : PAD);
    const w = half - PAD - 40;
    ctx.fillStyle = SOFT;
    ctx.font = display(38);
    ctx.fillText(first.toUpperCase(), left, top - 138);
    ctx.fillStyle = WHITE;
    ctx.fillText(fitText(ctx, last.toUpperCase(), w, display, 84, 34), left, top - 62);
  }
  ctx.fillStyle = "#0B1533";
  ctx.fillRect(half - 4, 0, 8, top);

  const contracted = (p: PlayerProfile) => {
    const l = p.seasons[p.seasons.length - 1];
    return l ? `${l.season}${l.reported ? "*" : ""}` : "–";
  };
  const next = (p: PlayerProfile) => {
    const n = nextClub(p);
    return n ? `${n.team.shortName}${n.reported ? "*" : ""}, ${n.season}` : "None signed";
  };
  // Pay only when both have a figure: one alone isn't a comparison.
  const paid = (p: PlayerProfile) => p.seasons.find((s) => s.salary != null);
  const rows: [string, string, string][] = [
    ["Club", sides[0].now?.team.shortName ?? "–", sides[1].now?.team.shortName ?? "–"],
    ["Position", a.position ?? "–", b.position ?? "–"],
    ["Contracted to", contracted(a), contracted(b)],
    ["Next club", next(a), next(b)],
  ];
  const [pa, pb] = [paid(a), paid(b)];
  if (pa && pb) rows.push(["Reported salary", `${formatSalary(pa.salary!)}, ${pa.season}`, `${formatSalary(pb.salary!)}, ${pb.season}`]);
  const rowH = Math.min(140, (H - 200 - top) / rows.length);
  rows.forEach(([label, l, r], i) => {
    const mid = top + rowH * (i + 0.5) + 8;
    if (i > 0) {
      ctx.fillStyle = LINE;
      ctx.fillRect(PAD, top + rowH * i + 8, W - PAD * 2, 2);
    }
    ctx.textAlign = "center";
    ctx.font = body(600)(26);
    ctx.fillStyle = SOFT;
    ctx.fillText(label, half, mid + 9);
    ctx.fillStyle = WHITE;
    ctx.textAlign = "left";
    ctx.fillText(fitText(ctx, l, 330, body(700), 38, 24), PAD, mid + 13);
    ctx.textAlign = "right";
    ctx.fillText(fitText(ctx, r, 330, body(700), 38, 24), W - PAD, mid + 13);
  });
  await footer(ctx, noteFor([...a.seasons, ...b.seasons].filter((s) => s.reported || (pa && pb && s.salary != null))));
}
