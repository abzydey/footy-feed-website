// Top free agents still on the market: Full Set's ranking, clubs linked in
// our own stories, reported-but-unconfirmed deals left out and named in the
// note. node brand/graphics/templates/top-free-agents.cjs → out/top-free-agents.html
const fs = require("fs");
const path = require("path");
const { accent, page } = require("../common.cjs");
// [name, club (short), position, linked clubs]
const D = [
  ["Harry Grant", "Storm", "Hooker", ["Broncos", "Titans", "Knights"]],
  ["Herbie Farnworth", "Dolphins", "Centre", ["Roosters", "Broncos"]],
  ["Cameron Munster", "Storm", "Five-eighth", ["Rabbitohs"]],
  ["Bradman Best", "Knights", "Centre", ["Eels", "Dolphins"]],
  ["Jack Bostock", "Dolphins", "Winger", ["Dragons", "Roosters", "Sharks", "Eels", "Knights", "Rabbitohs"]],
  ["Liam Martin", "Panthers", "Second-row", ["Raiders"]],
  ["Latrell Mitchell", "Rabbitohs", "Centre", []],
  ["Stefano Utoikamanu", "Storm", "Prop", ["Roosters"]],
  ["Tom Trbojevic", "Sea Eagles", "Fullback", []],
  ["James Tedesco", "Roosters", "Fullback", []],
];
const EXCLUDED = "Nathan Cleary and Isaah Yeo (Panthers), David Fifita (Rabbitohs) and Victor Radley (Roosters)";
const chip = (c) => `<span class="lk"><i style="background:${accent(c)}"></i>${c}</span>`;
const body = D.map(([n, club, pos, linked], i) => {
  const shown = linked.slice(0, 3).map(chip).join("") + (linked.length > 3 ? `<span class="more">+${linked.length - 3}</span>` : "");
  return `<div class="row${i === 0 ? " top" : ""}"><span class="rank">${i + 1}</span><span class="bar" style="background:${accent(club)}"></span><span class="who"><span class="nm">${n}</span><span class="ps">${pos} · ${club}</span></span><span class="links">${shown || '<span class="none">—</span>'}</span></div>`;
}).join("");
const head = `<div class="head"><span style="flex:1"></span><span style="width:430px;text-align:left">OTHER CLUBS LINKED</span></div>`;
const css = `
.head{justify-content:flex-start;margin-top:26px}
.row{height:76px;border-bottom:1px solid rgba(255,255,255,.06)}
.rank{width:52px;font-family:Saira,sans-serif;font-style:italic;font-weight:900;font-size:30px;color:rgba(255,255,255,.45)}
.bar{height:44px}
.who{flex:1;display:flex;flex-direction:column;gap:3px}
.nm{font-weight:700;font-size:29px}
.ps{font-weight:600;font-size:17px;color:rgba(255,255,255,.55)}
.links{width:430px;display:flex;gap:8px;align-items:center;flex-wrap:nowrap}
.lk{display:flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.07);font-weight:700;font-size:16px;white-space:nowrap}
.lk i{width:4px;height:15px;border-radius:2px}
.more{font-weight:800;font-size:16px;color:rgba(255,255,255,.55)}
.none{color:rgba(255,255,255,.3);font-weight:700}
.row.top{background:rgba(168,85,247,.18);border-radius:12px;margin:0 -14px;padding:0 14px;border-bottom:none}
.row.top .rank{color:#A855F7}
.row.top .nm{font-size:32px}
`;
fs.writeFileSync(path.join(__dirname, "../out/top-free-agents.html"),
  page("TOP 10 FREE AGENTS", "2028 FREE AGENCY · STILL AVAILABLE", "<b>The best players yet to sign</b> for 2028", head, body,
    `Ranked by Full Set. Off contract at the end of 2027 with no confirmed deal for 2028. Other clubs linked: rivals reported to be chasing each player, not counting his current club. Not included: reported re-signings the clubs haven't announced yet — ${EXCLUDED}. Grant has a player option for 2028.`, css));
