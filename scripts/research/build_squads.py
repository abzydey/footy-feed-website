"""Builds docs/research/squads-seed.json: every player we know of with one
entry per contracted season (club, list, reported salary). Run:
  python3 scripts/research/build_squads.py <db.json>
db.json comes from a dump of FreeAgent/Transfer/Player rows and the 2028
roster article (see scripts/research/README.md). Owner rulings live in
docs/research/2027-rosters.md and are encoded below; our own stories win
over the Zero Tackle lists."""
import json, re, sys, unicodedata, difflib, collections

ROOT = "/home/user/footy-feed-website"
zt = json.load(open(f"{ROOT}/docs/research/2027-contracts-zerotackle.json"))
db = json.load(open(sys.argv[1]))

CLUB = {"Brisbane Broncos":"broncos","Canberra Raiders":"raiders","Canterbury-Bankstown Bulldogs":"bulldogs","Cronulla Sharks":"sharks","Dolphins":"dolphins","Gold Coast Titans":"titans","Manly Sea Eagles":"sea-eagles","Melbourne Storm":"storm","Newcastle Knights":"knights","North Queensland Cowboys":"cowboys","Parramatta Eels":"eels","Penrith Panthers":"panthers","South Sydney Rabbitohs":"rabbitohs","St George Illawarra Dragons":"dragons","Sydney Roosters":"roosters","New Zealand Warriors":"warriors","Wests Tigers":"wests-tigers"}
ART_CLUB = {"Brisbane Broncos":"broncos","Canberra Raiders":"raiders","Canterbury-Bankstown Bulldogs":"bulldogs","Cronulla-Sutherland Sharks":"sharks","Gold Coast Titans":"titans","Manly Warringah Sea Eagles":"sea-eagles","Melbourne Storm":"storm","Newcastle Knights":"knights","New Zealand Warriors":"warriors","North Queensland Cowboys":"cowboys","Parramatta Eels":"eels","Penrith Panthers":"panthers","Perth Bears":"perth-bears","PNG Chiefs":"png-chiefs","South Sydney Rabbitohs":"rabbitohs","St George Illawarra Dragons":"dragons","Sydney Roosters":"roosters","The Dolphins":"dolphins","Wests Tigers":"wests-tigers"}

RENAME = {"Clinton Gutherson":"Clint Gutherson","William Kennedy":"Will Kennedy","Samuel Hughes":"Sam Hughes","Dominic Young":"Dom Young","Penisini":"Richard Penisini","Elijah Salesa Leaumoana":"Elijah Salesa-Leaumoana","Kalani Going":"Kalani Leuluai-Going","Pat Carrigan":"Patrick Carrigan"}
SKIP_ZT = {"Fynn Laffranchi","Zane Timmins",            # train-and-trial
           "Wil Sullivan"}                                # medically retired May 2026 (Knights)
JUNIORS = {"Liam Challenor","Jamie Curran","Chris Matagi"}  # junior deals, not NRL lists

def clean(n): return RENAME.get(re.sub(r"\s*\((c|cc)\)\s*$","",n).strip(), re.sub(r"\s*\((c|cc)\)\s*$","",n).strip())
def key(n): return "".join(c for c in unicodedata.normalize("NFKD",n.lower()) if c.isalnum())
def money(v):
    if not isinstance(v,str) or not v.startswith("$"): return None
    m = re.match(r"\$([\d.]+)\s*([KkMm])", v)
    if not m: return None
    return int(round(float(m.group(1)) * (1000 if m.group(2).lower()=="k" else 1_000_000)))

P = collections.OrderedDict()   # key -> {name, aliases, position, seasons{year: {...}}}
def player(name):
    k = key(name)
    if k not in P: P[k] = {"name":name,"aliases":set(),"position":None,"seasons":{}}
    return P[k]
def put(name, year, team, lst=None, salary=None, reported=False, note=None, keep_list=False):
    p = player(name); s = p["seasons"].get(year, {})
    s.update({"team":team})
    if lst is not None or not keep_list: s["list"] = lst if lst is not None else s.get("list")
    if salary is not None: s["salary"] = salary
    s["reported"] = reported or (s.get("reported") and s.get("team")==team and False)
    if note: s["note"] = note
    p["seasons"][year] = s
def drop_after(name, last):
    p = player(name)
    for y in [y for y in p["seasons"] if y > last]: del p["seasons"][y]

# A. Zero Tackle 2027 contract lists
for r in zt:
    raw = r["player"]; name = clean(raw)
    if name in SKIP_ZT: continue
    if name != re.sub(r"\s*\((c|cc)\)\s*$","",raw).strip(): player(name)["aliases"].add(re.sub(r"\s*\((c|cc)\)\s*$","",raw).strip())
    club = CLUB[r["club"]]
    for y in range(2027, 2032):
        v = r["years"].get(str(y))
        if not v: continue
        if v == "?" and not (name == "Cameron Bukowski" and y == 2027) and not (name=="Itula Seve" and y<=2028): continue
        lst = "TOP_30" if r["list"]=="Top 30" else "DEVELOPMENT"
        if r["list"]=="Development" and r["notes"]=="Top 30 from 2028" and y>=2028: lst = "TOP_30"
        if r["list"]=="Top 30" and r["notes"]=="Top 30 from 2028" and y==2027: lst = "DEVELOPMENT"
        put(name, y, club, lst, money(v))

# B. Owner's rulings (docs/research/2027-rosters.md)
for n in ["Harry Grant","Jordan Riki","Joseph Tapine","Matthew Timoko","Cody Walker","Cameron Bukowski","Josiah Pahulu"]: drop_after(n, 2027)
drop_after("Sebastian Su'a", 2028); put("Sebastian Su'a", 2028, "dolphins", "TOP_30", keep_list=True)
for n in ["Cooper Clarke","Hayden Watson"]:
    for y in range(2027, 2033): put(n, y, "storm", "TOP_30")
put("Cody Walker", 2027, "rabbitohs", "TOP_30", note="Club option for 2028")
for y in (2028, 2029): put("Salesi Foketi", y, "roosters", "TOP_30")
put("Hugo Hart", 2027, "sea-eagles", "DEVELOPMENT"); put("Hugo Hart", 2028, "sea-eagles", "TOP_30"); drop_after("Hugo Hart", 2028)
put("Itula Seve", 2027, "roosters", "TOP_30"); put("Itula Seve", 2028, "roosters", "TOP_30"); drop_after("Itula Seve", 2028)
put("Sam Verrills", 2027, "roosters", "DEVELOPMENT", note="One-year deal"); drop_after("Sam Verrills", 2027)
put("Christopher Petrus", 2027, "eels", "DEVELOPMENT"); put("Christopher Petrus", 2028, "eels", None)
# Eels: the NRL's official 2027 top 30 (as of 23 Dec 2026, 30 names). It has Ryda
# Talagi (our development label was wrong) and Lincoln Fletcher, upgraded (club extension to 2027, Nov 2024).
# "Sam Tuavaiti" on the graphic is Sam Tuivaiti (the club's spelling).
put("Ryda Talagi", 2027, "eels", "TOP_30")
put("Lincoln Fletcher", 2027, "eels", "TOP_30"); player("Lincoln Fletcher")["position"] = "Halfback"
for y in (2028, 2029): put("Ryda Talagi", y, "eels", None)
put("Leeroy Weatherall", 2027, "cowboys", "DEVELOPMENT")
# Upgraded from train-and-trial to the 2027 development list (Fox Sports, Ethan
# Lee Chalk, 25 Dec 2026; owner: records only, no story).
put("Tyson Walker", 2027, "cowboys", "DEVELOPMENT")
put("Tony Sukkar", 2027, "wests-tigers", "TOP_30"); put("Tony Sukkar", 2028, "wests-tigers", "TOP_30")
# Addo-Carr: released by the Eels, Wests Tigers 2027–28 ($450k in 2027, $150k of it paid by the Eels — SMH)
player("Josh Addo-Carr")["seasons"].clear()
put("Josh Addo-Carr", 2027, "wests-tigers", "TOP_30", 450000, note="Eels pay $150,000 of his 2027 salary (reported). Mutual option for 2029")
put("Josh Addo-Carr", 2028, "wests-tigers", "TOP_30")
# Heath Mason, Bears development 2027 (our story)
put("Heath Mason", 2027, "perth-bears", "DEVELOPMENT", note="One-year development deal")

# B2. Options from the updated Zero Tackle file (docs/research/2027-contracts-zerotackle-v2.json).
# Option years aren't counted as contracted (same rule as Grant's expired option).
for n, last, note in [("Tino Fa'asuamaleaui", 2030, "Player option for 2031"), ("Kalyn Ponga", 2030, "Club option for 2031")]:
    drop_after(n, last); player(n)["seasons"][last]["note"] = note
# Dallin Watene-Zelezniak: 2028 is a player option (Triple M, 14 Dec 2026), so he
# counts as off contract at the end of 2027 and is on the free agency list.
drop_after("Dallin Watene-Zelezniak", 2027)
player("Dallin Watene-Zelezniak")["seasons"][2027]["note"] = "Player option for 2028"
# Joseph Tapine: re-signed in March 2026 to the end of 2028 with a player option
# for 2029 (News Corp via Zero Tackle, 26 Mar 2026; owner, 21 Dec 2026, replacing
# the 14 Dec ruling of options for 2028 and 2029). Contracted for 2028, so he is
# not a free agent. An old deal, so no story or tracker entry.
put("Joseph Tapine", 2028, "raiders", "TOP_30", note="Player option for 2029")
player("Matthew Timoko")["seasons"][2027]["note"] = "Player option for 2028"
# Deine Mariner: Broncos to the end of 2027, Chiefs for 2029 and 2030, nothing for
# 2028 yet (CODE, 16 Dec 2026: the Broncos may offer him a one-year extension).
player("Deine Mariner")["seasons"][2027]["note"] = "No contract for 2028; joins the PNG Chiefs in 2029"
for n, note in [("Chevy Stewart", "2027 is a mutual option"), ("Kyle McCarthy", "2027 is a player option")]:
    player(n)["seasons"][2027]["note"] = note
# Kahu Capper: left off the NRL's official Warriors 2027 top 30 (12 Dec 2026);
# his 2027 club option wasn't taken up. Owner: the NRL's list is correct.
drop_after("Kahu Capper", 2026)

# Charlie Dickson: on the NRL's official Dolphins 2027 top 30 (as of 11 Dec
# 2026), missing from the source lists. Contract length not known.
put("Charlie Dickson", 2027, "dolphins", "TOP_30")
# Titans: the NRL's official 2027 top 30 (as of 10 Dec 2026). Jett Liu is on it
# but not in the source lists; Brock Gray, Sunny Kama and Tyler Pereira are
# contracted but not in the top 30, so their 2027 list is left unknown (not
# assumed to be development) until the club's development list turns up.
put("Jett Liu", 2027, "titans", "TOP_30")
for n in ("Brock Gray", "Sunny Kama", "Tyler Pereira"):
    player(n)["seasons"][2027]["list"] = None
# Cowboys: Ethan King is contracted for 2027 but off the official top 30 (see B).
player("Ethan King")["seasons"][2027]["list"] = None
# Dragons: Connor Muhleisen is contracted for 2027 but off the official top 30 (see B).
player("Connor Muhleisen")["seasons"][2027]["list"] = None
# Broncos: Tupou Francis is on the NRL's official 2027 top 30 (as of 7 Dec 2026)
# but not in the source lists.
put("Tupou Francis", 2027, "broncos", "TOP_30")
# Storm: the NRL's official 2027 top 30 (as of 14 Dec 2026, 26 names). Angus
# Hinchey and Siulagi Tuimalata-Brown are on it but not in the source lists; Jai
# Bowden, Stanley Huen and Hayden Watson are contracted but not on it, so their
# 2027 list is left unknown until the club's development list turns up.
for n in ("Angus Hinchey", "Siulagi Tuimalata-Brown"):
    put(n, 2027, "storm", "TOP_30")
# (Their 2027 list is cleared at the end, after the tracker's re-signings.)
# Wests Tigers: the NRL's official 2027 top 30 (as of 14 Dec 2026, 30 names).
# Charlie Murray is on it but not in the source lists.
put("Charlie Murray", 2027, "wests-tigers", "TOP_30")
# Cowboys: the NRL's official 2027 top 30 (as of 16 Dec 2026, 25 names). Jake
# Elliott is on it (development in the source lists); Ethan King is contracted but
# not on it, so his 2027 list is left unknown (cleared at the end).
put("Jake Elliott", 2027, "cowboys", "TOP_30")
# Dragons: the NRL's official 2027 top 30 (as of 17 Dec 2026, 27 names). Oliver
# Burton is on it but not in the source lists; Connor Muhleisen is contracted but
# not on it, so his 2027 list is left unknown (cleared at the end).
put("Oliver Burton", 2027, "dragons", "TOP_30")
# Knights: the NRL's official 2027 top 30 (as of 19 Dec 2026, 28 names). Toby
# Winter is on it (development in the source lists). The graphic's
# "Manulelelua" is Francis Manuleleua and "Matthew Arthur" is Matt Arthur.
put("Toby Winter", 2027, "knights", "TOP_30")
# Roosters: the NRL's official 2027 top 30 (as of 21 Dec 2026, 26 names). Sam
# Verrills is on it (development by the owner's earlier ruling) and so is Reece
# Foley (five-eighth, played for the Roosters in 2026, missing from the source
# lists; contract length not known). The graphic's "Bassingthwaite" is Rex
# Bassingthwaighte.
put("Sam Verrills", 2027, "roosters", "TOP_30")
put("Reece Foley", 2027, "roosters", "TOP_30", note="Contract length not known")
# Sea Eagles: the NRL's official 2027 top 30 (as of 22 Dec 2026, 26 names; the
# first version wrongly listed Jordan Samrani and was corrected). Josh Feledy is
# contracted but not on it: development in 2027 by the owner's ruling (see the end).
# "Tolu Koula" is Tolutau Koula.

# C. Bears 2027 (club squad page + signing reports + follower answers)
BEARS_27 = "Tyran Wishart,Toby Sexton,Sean Russell,Niwhai Puru,Nick Meaney,Mason Barber,Luke Laulilii,Jonathan Sua,Jack Cole,Harry Newman,Gehamat Shibasaki,Chris Vea'ila,Blake Wilson,Apa Twidle,Tyson Smoothy,Siosifa Talakai,Scott Sorensen,Morgan Smithies,Mikolaj Oledzki,Mavrik Geyer,Luke Smith,Liam Henry,Kit Laulilii,Josh Curran,James McDonnell,Iszac Fa'asuamaleaui,Corey Horsburgh".split(",")
BEARS_POS = dict(zip(BEARS_27, "Halfback,Five-eighth,Centre,Halfback,Fullback,Fullback,Winger,Winger,Five-eighth,Centre,Winger,Centre,Winger,Halfback,Hooker,Second-row,Second-row,Lock,Prop,Second-row,Second-row,Prop,Lock,Lock,Second-row,Prop,Prop".split(",")))
for n in BEARS_27:
    put(n, 2027, "perth-bears", "TOP_30"); player(n)["position"] = BEARS_POS[n]
put("Jope Rauqe", 2027, "perth-bears", "DEVELOPMENT")
put("Cooper Watters", 2027, "perth-bears", "DEVELOPMENT", note="Two-year deal"); put("Cooper Watters", 2028, "perth-bears", "DEVELOPMENT")

# D. 2028 roster article (owner-checked 2028 squads)
art = db["article"]; cur = None; art28 = collections.defaultdict(list)
for line in art.split("\n"):
    if line.startswith("## "): cur = ART_CLUB.get(line[3:].strip())
    m = re.match(r"\*\*2028 squad \(\d+\):\*\* (.*)\.$", line)
    if m and cur: art28[cur] = [x.strip() for x in m.group(1).split(", ")]

# E. Signings tracker (our stories win)
CHIEFS_SAL = {"Sam Walker":1250000,"Jarome Luai":1200000,"Hudson Young":1000000,"Xavier Willison":1000000,"Jeremiah Nanai":900000,"Zac Lomax":750000,"AJ Brimson":750000,"Joseph Manu":700000,"Brian To'o":600000,"Matty Lees":500000,"Caleb Navale":475000,"Connor Watson":450000,"Alex Johnston":300000,"Zac Laybutt":300000,"Sean O'Sullivan":300000}
NRL = set(ART_CLUB.values())
for t in db["tr"]:
    n = clean(t["player"]); to = t["to"]
    if n in JUNIORS or t["kind"] not in ("SIGNED","RE_SIGNED","UPGRADED") or to not in NRL: 
        if t["kind"] in ("RETIRED","RELEASED") or (t["kind"]=="SIGNED" and to not in NRL and t["from"] in NRL):
            p = player(n); last_nrl = 2026 if t["kind"]!="SIGNED" else 2026
            if n not in ("Sean O'Sullivan",): 
                for y in [y for y in p["seasons"] if p["seasons"][y]["team"]==t["from"]]: del p["seasons"][y]
        continue
    if n in ("Josh Addo-Carr","Tony Sukkar"): continue
    p = player(n); seasons = p["seasons"]
    # Deals that start later than the next free season: Mariner joins the Chiefs in 2029 (CODE, 5 Dec).
    LATER_START = {"Deine Mariner": 2029}
    # Immediate releases: the new deal starts in 2027, replacing the rest of the old one.
    # Tom Gilbert, Dolphins to Cowboys, three years (CODE, 21 Dec 2026, reported).
    IMMEDIATE = {"Tom Gilbert"}
    if n in LATER_START: start = LATER_START[n]
    elif n in IMMEDIATE: start = 2027
    elif to == "png-chiefs" or (to=="perth-bears" and n=="Matt Burton"): start = 2028
    elif t["kind"]=="RE_SIGNED" or t["from"]==to:
        start = 2027 if seasons.get(2027,{}).get("team")==to else 2028
    else:
        at_old = [y for y,s in seasons.items() if s["team"]==t["from"]]
        start = (max(at_old)+1) if at_old and t["from"]!=to else 2027
    end = t["until"] or start
    if t["until"] is None and any(s["team"]==to for s in seasons.values()): end = max(y for y,s in seasons.items() if s["team"]==to)
    had = {y for y,v in seasons.items() if v["team"]==to}
    for y in [y for y in seasons if start<=y<=end and seasons[y]["team"]!=to]: del seasons[y]
    for y in range(start, end+1):
        lst = seasons.get(y,{}).get("list") if seasons.get(y,{}).get("team")==to else None
        put(n, y, to, lst or "TOP_30", CHIEFS_SAL.get(n) if to=="png-chiefs" else None,
            reported=t["reported"] and y not in had,
            note=("Contract length not reported" if t["until"] is None and to=="png-chiefs" and y==start else None))
    if t["until"]:
        for y in [y for y in seasons if y>t["until"] and seasons[y]["team"]==to and y not in had]: del seasons[y]
# reported re-signings that only live on the free agency list
for f in db["fa"]:
    if f["reportedTo"]:
        n = clean(f["player"])
        if 2028 not in player(n)["seasons"]: put(n, 2028, f["reportedTo"], "TOP_30", reported=True, note="Reported, not yet announced by the club")

# F. Fill 2028 gaps from the roster article; Bears 2028
for club, names in art28.items():
    for n in names:
        n = clean(n)
        if key(n) not in P:
            same_club = [k for k,v in P.items() if any(x["team"]==club for x in v["seasons"].values())]
            m = difflib.get_close_matches(key(n), same_club, n=1, cutoff=0.85)
            if m: P[m[0]]["aliases"].add(n); n = P[m[0]]["name"]
        p = player(n)
        if 2028 not in p["seasons"]:
            put(n, 2028, club, "TOP_30", note=None)
        if club == "perth-bears" and p["seasons"][2028]["team"]=="perth-bears" and n not in ("Cooper Watters",):
            p["seasons"][2028]["list"] = p["seasons"][2028].get("list") or "TOP_30"

# F2. Players who have since left the NRL, retired or been released (tracker)
for t in db["tr"]:
    if t["kind"] in ("RETIRED","RELEASED") or (t["kind"]=="SIGNED" and t["to"] not in NRL and t["from"] in NRL):
        n = clean(t["player"])
        if n == "Sean O'Sullivan" or key(n) not in P: continue
        p = P[key(n)]
        for y in [y for y in p["seasons"] if p["seasons"][y]["team"]==t["from"]]: del p["seasons"][y]

# G. Everyone on the free agency list is contracted for 2027 somewhere,
# unless the tracker has him released/retired by that club (e.g. Salesa-Leaumoana,
# released early by the Knights 8 Dec 2026: he stays on the list as available now).
GONE = {(key(clean(t["player"])), t["from"]) for t in db["tr"] if t["kind"] in ("RETIRED","RELEASED")}
# Free agents an official 2027 list leaves out (owner's ruling: that list is right).
OFF_2027_LIST = {"Kahu Capper"}
for f in db["fa"]:
    n = clean(f["player"])
    if (key(n), f["team"]) in GONE: continue
    p = player(n)
    for a in f["aliases"]: p["aliases"].add(a)
    if f["position"] and not p["position"]: p["position"] = f["position"]
    if 2027 not in p["seasons"] and f["team"] in NRL and n not in JUNIORS and n not in OFF_2027_LIST:
        put(n, 2027, f["team"], None)
for pl in db["players"]:
    k = key(pl["name"])
    if k in P and pl["position"] and not P[k]["position"]: P[k]["position"] = pl["position"]

# G2. Positions from Full Set's own 2026 team lists (jersey numbers 1–13,
# most-played position): docs/research/positions-from-team-lists.json
TL = json.load(open(f"{ROOT}/docs/research/positions-from-team-lists.json"))
TLK = {key(n): v for n, v in TL.items()}
for k, p in P.items():
    if not p["position"]:
        for nm in [p["name"], *p["aliases"]]:
            if key(nm) in TLK: p["position"] = TLK[key(nm)]; break

# G3. Contract lengths from later reports
# Luai: two-year Chiefs deal (2028–29) with a player option for 2030 (CODE Sports, 28 Aug 2026).
put("Jarome Luai", 2029, "png-chiefs", "TOP_30", 1200000, note="Player option for 2030")
# PNG Chiefs' 2028 development players (nrlpng.co squad page, 22 Dec 2026).
for n, pos in (("Finley Glare", "Hooker"), ("Morea Morea", "Fullback"), ("Nixon Putt", "Second-row")):
    put(n, 2028, "png-chiefs", "DEVELOPMENT"); player(n)["position"] = player(n)["position"] or pos
player("Jarome Luai")["seasons"][2028].pop("note", None)

# Munster: two-year Souths deal from 2028 (club option 2030), confirmed by the Rabbitohs 10 Dec 2026;
# about $2.2 million reported (Danny Weidler, 7 Dec 2026)
for y in (2028, 2029): put("Cameron Munster", y, "rabbitohs", "TOP_30", 1100000)

# Raiders' official 2027 top 30 (NRL/Raiders graphic, as of 9 Dec 2026, 28 names):
# adds Ethan Alaia and Vena Patuki-Case; Myles Martin isn't on it (Zero Tackle had
# him top 30 for 2027 only), so he comes off the Raiders squad until we know more.
for n in ("Ethan Alaia", "Vena Patuki-Case"): put(n, 2027, "raiders", "TOP_30")
# Raiders' 2027 squad tracker (raiders.com.au, 8 Dec 2026): development players.
for n in ("Sam Hyne", "Saxon Innes", "Shaun Packer", "Roman Tuaimau"): put(n, 2027, "raiders", "DEVELOPMENT")
if key("Myles Martin") in P: P[key("Myles Martin")]["seasons"].pop(2027, None)
# Owner (22 Dec 2026): Myles Martin is still with the Raiders for 2027, but whether
# it's a development or NSW Cup deal isn't known, so his 2027 list is left unknown.
put("Myles Martin", 2027, "raiders", note="Still with the Raiders; development or NSW Cup deal not known")
player("Myles Martin")["seasons"][2027]["list"] = None

# Bunty Afoa: re-signed by the Wests Tigers for 2027 (club, 9 Dec 2026); was on a
# 2026 development deal and missing from the 2027 source lists. List not stated.
put("Bunty Afoa", 2027, "wests-tigers", "TOP_30"); player("Bunty Afoa")["position"] = player("Bunty Afoa")["position"] or "Prop"

# Official starting positions from NRL.com's 2024-26 match centres (NRL, NSW Cup
# and Queensland Cup), collected 23 Dec 2026: most-started position, and others
# he's started in regularly. Enough NRL or Cup starts (5+) also corrects an
# older position; the Bears' positions are the club's own, so they stay.
NRLPOS = {key(n): v for n, v in json.load(open(f"{ROOT}/docs/research/positions-nrl-2026.json")).items()}
for k, p in P.items():
    o = next((NRLPOS[key(nm)] for nm in [p["name"], *p["aliases"]] if key(nm) in NRLPOS), None)
    if not o: continue
    now = (p["position"] or "").split("/")
    if not p["position"] or (o["games"] >= 5 and o["main"] not in now and p["name"] not in BEARS_POS): p["position"] = o["main"]
    p["also"] = [q for q in [o["main"], *o["also"]] if q not in p["position"].split("/")]
# Super League players arriving or back in the NRL.
for n, pos in (("Adam Clune", "Halfback"), ("Matty Lees", "Prop"), ("Owen Trout", "Prop")):
    if key(n) in P: player(n)["position"] = player(n)["position"] or pos

# Owner's position rulings (override the team lists)
for n, pos in {"Jarome Luai": "Five-eighth", "Jack Bostock": "Centre/Winger", "Sean O'Sullivan": "Halfback/Five-eighth"}.items(): player(n)["position"] = pos

# Storm players contracted for 2027 but off the NRL's official top 30 (see B).
for n in ("Jai Bowden", "Stanley Huen", "Hayden Watson"):
    player(n)["seasons"][2027]["list"] = None

# Watene-Zelezniak's 2028 is a player option (see B): drop the 2028 season the
# roster article fills back in.
player("Dallin Watene-Zelezniak")["seasons"].pop(2028, None)

# Jack Bostock: Knights 2028-2030, about $2.55m over three years (CODE Sports,
# 16 Dec 2026, updated from $2.4m), about $850,000 a season before cap ratchets.
# Signed, in the cooling-off period.
for y in (2028, 2029, 2030):
    s = player("Jack Bostock")["seasons"].get(y)
    if s and s.get("team") == "knights": s["salary"] = 850000

# Cooper Bai: the Titans released him from 2027, the last year of his deal (17 Dec
# 2026), and he joins the Storm immediately (owner). Not on the Storm's official
# top 30 (as of 14 Dec), so his 2027 list is left unknown.
put("Cooper Bai", 2027, "storm", note="Released early by the Titans to join the Storm for 2027")
player("Cooper Bai")["seasons"][2027]["list"] = None

# Sea Eagles: Josh Feledy is off the official 2027 top 30 (see B). Owner's ruling
# (22 Dec 2026): development in 2027, top 30 in 2028 (extended to 2028 in July).
put("Josh Feledy", 2027, "sea-eagles", "DEVELOPMENT")
put("Josh Feledy", 2028, "sea-eagles", "TOP_30")
# Sharks: the NRL's official 2027 top 30 (as of 24 Dec 2026, 28 names). Xavier
# Cacciotti is on it but not in the source lists (hooker, contracted to the end of
# 2028: sharks.com.au, 22 Nov 2025). Thomas Dellow is contracted for 2027 but not
# on it, so his 2027 list is unknown (lock: sharks.com.au, 27 Jun 2026).
put("Xavier Cacciotti", 2027, "sharks", "TOP_30"); put("Xavier Cacciotti", 2028, "sharks", None)
player("Xavier Cacciotti")["position"] = "Hooker"
put("Toby Rudolf", 2027, "sharks", "TOP_30")
player("Thomas Dellow")["seasons"][2027]["list"] = None
player("Thomas Dellow")["position"] = player("Thomas Dellow")["position"] or "Lock"

# Harry Grant: Titans 2028-2031, about $5m over four years (CODE Sports, Peter
# Badel and David Riccio, 21 Dec 2026), about $1.25m a season. Club-confirmed
# signing; the figure is a media report.
for y in (2028, 2029, 2030, 2031):
    s = player("Harry Grant")["seasons"].get(y)
    if s and s.get("team") == "titans": s["salary"] = 1250000

# Herbie Farnworth: Roosters from 2028 (reported, not announced), about $1.2m a
# season (CODE Sports, Michael Carayannis, 25 Dec 2026). Length not reported.
s = player("Herbie Farnworth")["seasons"].get(2028)
if s and s.get("team") == "roosters": s["salary"] = 1200000

# H. Output
out = []; slugs = collections.Counter()
def slugify(s): return re.sub(r"[^a-z0-9]+","-",unicodedata.normalize("NFKD",s.lower()).encode("ascii","ignore").decode()).strip("-")
for k, p in P.items():
    if not p["seasons"]: continue
    s = slugify(p["name"]); slugs[s]+=1
    if slugs[s] > 1:
        first = min(p["seasons"]); s = f"{s}-{p['seasons'][first]['team']}"
    out.append({"name":p["name"],"slug":s,"aliases":sorted(p["aliases"]-{p["name"]}),"position":p["position"], **({"otherPositions": o} if (o := [q for q in p.get("also", []) if q not in (p["position"] or "").split("/")]) else {}),
                "seasons":[{"season":y,**{kk:vv for kk,vv in v.items() if vv not in (None,False) or kk=="list"}} for y,v in sorted(p["seasons"].items())]})
json.dump(out, open(f"{ROOT}/docs/research/squads-seed.json","w"), indent=1, ensure_ascii=False)

# Report
c27 = collections.Counter(); c28 = collections.Counter(); d27=collections.Counter()
for p in out:
    for s in p["seasons"]:
        if s["season"]==2027 and s.get("list")=="TOP_30": c27[s["team"]]+=1
        if s["season"]==2027 and s.get("list")=="DEVELOPMENT": d27[s["team"]]+=1
        if s["season"]==2028 and s.get("list")=="TOP_30" and not s.get("reported"): c28[s["team"]]+=1
print(len(out),"players")
print("2027 top30:", dict(sorted(c27.items())))
print("2027 dev:", dict(sorted(d27.items())))
print("2028 top30 (confirmed):", dict(sorted(c28.items())))
