// Every club's train-and-trial players, 2027 pre-season (CODE Sports list, via the owner).
const fs = require("fs");
const { accent, page } = require("../common.cjs");
const D = [
["Broncos","Dion Teaupa, Jak Goulding, Jake Clydsdale, Kane Bradley, Seth Nikotemo, William Lewis, Zane Musgrove, Josh Billing, Esom Ioka, Jacob Taulani"],
["Raiders","Cooper Johnston, Phoenix Steinwede, Jesse Milin"],
["Bulldogs","Aaymon Fitzgibbon, Chase Paterson, Joseph Teaupa, Latrell Fing, Maila Setu, Marcellus Iakopo, Patrick Young, Sosefo Finau"],
["Sharks","Chris Matagi, Liam Challenor, Jamie Curran"],
["Dolphins","Adaquix Watts-Luke, Dyer Akauola, Noah Fien, Pat Kailahi, Tyreece Tait, Elijah McKay, Brooklyn Sabine, D'Jazirhae Pua'avase, Aitasi James, Jalen Afamasaga"],
["Titans","Chris Woodbridge, Kade Dykes, Luke Cesari, Jhett Sydir, Kalani Patu, Kobi Hauraki, Fynn Laffranchi, Leo Briggs, Elijah Gelling, Josh Lynn, Kyle Pickering, Callum Eggerling, Ben Farr, Cooper Page-Wilson"],
["Sea Eagles","Nic Lenaz, Lachlan Metcalfe, Freddie Benson-Sparks, Carlito Vesely, Tom Longland, Sifa Oldfield, Tamoko Berryman-Duff, Max Davies, Oscar Crotty, Innocent Baruani, Brenton Baira, Judah Galuvao, Riley Meyn"],
["Storm","Dylan Brettle, Josh Durkin, Tane Kiriona, K-Ci Whare, Trent White"],
["Warriors","Braelan Marsh, Connor Bowden, Jack Thompson, Harry Inch, Satali Asolelei Fretton, Jeremiah Lemana, Tepatasi Laumalili, Tyson Hansen"],
["Knights","Matt Stimson, Cooper Townsend, Will Manning, Riley Rostron, Chase Butler"],
["Cowboys","Mitch Fogarty, Kieran Hayman, Tom McNulty, Eli Morris, Dom de Stradis, Jackson Ropata, Creedence Toia, Owen Flaherty, Ben Johnson"],
["Eels","Jordan Plath, Zion Johnson, Jackson Koina, Steve Nunn"],
["Panthers","Haami Loza, Hokafonu Lemoto, Jakeb Vailalo, Jirah Liddiard, Keahn Skipps, Talmage Brown, Tua Patea"],
["Bears","Jasais Ah Kee, Asher Chapman, Mitch Taotua, Rodney Tuipulotu-Vea, Jamal Shibasaki, Stuart Tualima, AJ Gudgen, Jayden Yates, Coby Thomas, Flynn Camilleri, Jacob Skyes, Samuela Vakadula, Taine Couper, Harry Durbin"],
["Rabbitohs","Jaxon Lavender, Franklin Pele, Taj Alvarez, Cody Hill, Yasin Kuscu, Payton Tarau, Nazareth Taua"],
["Dragons","Mason Andrews, Lucas Borg, Lachlan Coinakis, Dylan Coutts, Hunter Fangupo, Charles Heidke, Eden Hodges, Ryan Hutchinson, Ben Jackson, Marley McLaren, Creighton Meafou, Daniel Meafou, Cooper Morrison, Brad Morkos, Tyler Peckham-Harris, Cornelius Pupualii, Toby Rumble, Connor Sadler, Zane Timmins, Rokko Walker"],
["Roosters","Carter Mareko, James Finegan, Jackson Stewart, Charleston Te Rore, Darcy Smith, Lachlan Dooner, Josiah Fesolai, Josh Fesolai, Caleb Fesolai, Eddy Cayless, Agapetos Lote-Felo, Kanaan Magele, Aston Warwick, Max McCathie"],
["Tigers","Haze Dunster, Michael Nassar, David Bryenton, Fio Fainga'a, Brendon Naicori, Glassie Glassie, Vaka Aho, Josese Lanyon, Luke Jack, Bailey Hodges, Blake Van Drie, Tom Steadman"],
];
const total = D.reduce((a, [, s]) => a + s.split(", ").length, 0);
const body = `<div class="grid">${D.map(([c, s]) => { const n = s.split(", "); return `<div class="club" style="--c:${accent(c)}"><div class="ch"><span>${c === "Tigers" ? "Wests Tigers" : c}</span><b>${n.length}</b></div><div class="names">${n.map(x=>`<span class="nm">${x}</span>`).join(" · ")}</div></div>`; }).join("")}</div>`;
const css = `
.wrap{padding:60px 48px 0}
.kicker{font-size:20px;letter-spacing:4px}
h1{font-size:68px;margin-top:8px}
.sub{font-size:20px;margin-top:10px}
.grid{columns:3;column-gap:14px;margin-top:20px}
.club{break-inside:avoid;background:#142048;border-radius:10px;border-top:4px solid var(--c);padding:9px 12px 10px;margin-bottom:12px}
.ch{display:flex;justify-content:space-between;align-items:baseline;font-weight:800;font-size:15px;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:4px}
.ch b{color:var(--c);font-size:15px}
.nm{white-space:nowrap}
.names{font-weight:500;font-size:15px;line-height:1.38;color:rgba(255,255,255,.82)}
.note{bottom:126px;font-size:15px;left:48px;right:48px}
.foot{left:48px;right:48px;height:108px}
`;
fs.writeFileSync(require("path").join(__dirname, "../out/train-and-trial-all-clubs.html"), page("TRAIN &amp; TRIAL", "EVERY CLUB · 2027 PRE-SEASON", `<b>${total} hopefuls.</b> $1,200 a week and $3,000 a game, but no NRL before Round 11 without approval.`, "", body, "Last year Patrick Herbert turned a train-and-trial deal into 13 games and a full-time contract at the Wests Tigers. Source: Michael Carayannis, Brent Read &amp; Travis Meyn, CODE Sports.", css));
