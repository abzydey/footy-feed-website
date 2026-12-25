import io,contextlib,json,itertools,glob
with contextlib.redirect_stdout(io.StringIO()):
    from no_supercoach_backtest import *
    import matchup_stats_test as Q
    from matchup_stats_test import bt as M,bt25 as M5
import sys;RD=int(sys.argv[1]);F=1086.75
# score colour by position, both seasons pooled
o=[x for m in(M,M5) for x in m.run("sc")]
print("score by position (green/red vs usual, both seasons):",{p:"%.2f/%.2f"%(np.sum([x[2] for x in o if x[3]==p and x[0]>=1.03])/np.sum([x[1] for x in o if x[3]==p and x[0]>=1.03]),np.sum([x[2] for x in o if x[3]==p and x[0]<=.94])/np.sum([x[1] for x in o if x[3]==p and x[0]<=.94])) for p in("FB","WG","CE","HV","HK","MID","ED")})
# pairs, any starters
R=defaultdict(list)
for x in out:
    if x["n26"]>=3 and x["r"]["rd"]>=6 and x["r"]["pos"]!="BN":R[x["r"]["rd"]].append(x)
pr=[]
for a,b in((0,5),(5,10),(10,20),(20,99)):
    w=[(x["r"]["sc"]>y["r"]["sc"])==(x["ps"]>y["ps"]) for v in R.values() for x,y in itertools.combinations(v,2) if x["r"]["sc"]!=y["r"]["sc"] and a<=abs(x["ps"]-y["ps"])<b];pr.append(round(100*np.mean(w)))
print("any two starters, right by gap",pr)
ST=["sc","metres","pcm","tackles","tb","lb","mt","km"]
CUT={}
for s in ST:
    k=M5.rows
    if s=="km":M5.rows=[r for r in k if r["pos"]=="HV"]
    CUT[s]=np.quantile([x[0] for x in M5.run(s)],[.25,.75]);M5.rows=k
def factors(st):
    past=[r for r in M.rows if r["rd"]<RD];pl=defaultdict(list);lg=defaultdict(list)
    for r in past:pl[(r["id"],r["pos"])].append(r[st]);lg[r["pos"]].append(r[st])
    L={k:np.mean(v) for k,v in lg.items()};num=defaultdict(float);den=defaultdict(float);g=defaultdict(set)
    for r in past:
        v=pl[(r["id"],r["pos"])];k=(r["opp"],r["pos"]);num[k]+=r[st];den[k]+=(sum(v)-r[st]+3*L[r["pos"]])/(len(v)-1+3);g[k].add(r["rd"])
    return {k:1+(num[k]/den[k]-1)*len(g[k])/(len(g[k])+5) for k in num if den[k]>0 and len(g[k])>=4}
FA={s:factors(s) for s in ST}
def col(s,f):
    c=2 if f>=CUT[s][1] else 0 if f<=CUT[s][0] else 1
    return 2-c if s=="mt" else c
now=[r for r in M.rows if r["rd"]==RD];opp={r["team"]:r["opp"] for r in now}
home={}
for f in glob.glob("g26/%02d_*.json"%RD):
    d=json.load(open(f));home[d["homeTeam"]["nickName"]]=1;home[d["awayTeam"]["nickName"]]=0
info={}
for f in glob.glob("g26/%02d_*.json"%RD):
    d=json.load(open(f))
    for t in("homeTeam","awayTeam"):
        for p in d[t]["players"]:info[p["playerId"]]=(p["firstName"]+" "+p["lastName"],p["number"])
PO=["FB","WG","CE","HV","HK","MID","ED"]
B_={t:{s:[[round((FA[s][(opp[t],p)]-1)*100),col(s,FA[s][(opp[t],p)])] if (opp[t],p) in FA[s] and (s!="km" or p=="HV") else None for p in PO] for s in ST} for t in opp}
pj={x["r"]["id"]:x for x in out if x["r"]["rd"]==RD}
h25i=defaultdict(list);H26=defaultdict(list)
for r in B:h25i[r["id"]].append(r["sc"])
for r in A:H26[r["id"]].append(r)
P=[]
for r in now:
    past=[x for x in H26[r["id"]] if x["rd"]<RD]
    if len(past)<4:continue
    rows=[x for x in M.rows if x["id"]==r["id"] and x["rd"]<RD]
    if not rows:continue
    v=h25i[r["id"]];p=K*np.mean(v) if len(v)>=8 else max(201400,K*np.mean(v)*len(v)/8) if v else 201400
    s=[]
    p=max(p,201400)
    for x in past:
        s.append(x["sc"])
        if len(s)>=3:p=max(201400,C*(p+F*sum(s[-3:])))
    o=pj[r["id"]]
    P.append(dict(id=r["id"],name=info[r["id"]][0],num=info[r["id"]][1],team=r["team"],pos=r["pos"],proj=round(float(o["ps"])),em=round(float(o["em"])),lo=int(np.percentile(s,20)),hi=int(np.percentile(s,80)),l3=round(float(np.mean(s[-3:]))),avg=round(float(np.mean(s))),games=len(s),
      price=int(round(p,-2)),be=round(float((p/C-p)/F-sum(s[-2:]))),usual=[round(float(np.mean([x[k] for x in rows])),1) for k in ST],act=[int(r[k]) for k in ST]))
json.dump(dict(rd=RD,stats=ST,pos=PO,opp=opp,home=home,board=B_,players=P,pr=pr),open(f"r{RD}.json","w"),separators=(",",":"))
print(len(P),"players",len(json.dumps(P)),"cuts",{k:[round(float(z),2) for z in v] for k,v in CUT.items()})
print({s:[sum(1 for t in B_ for c in B_[t][s] if c and c[1]==k) for k in(0,1,2)] for s in ST})
# how round 16 went
for i,s in enumerate(ST):
    g=[[],[],[]]
    for p in P:
        c=B_[p["team"]][s][PO.index(p["pos"])]
        if c:g[c[1]].append((p["act"][i],p["usual"][i]))
    print(s,"R/Y/G actual vs usual",[f"{sum(a for a,_ in x)/max(.1,sum(b for _,b in x)):.2f} n{len(x)}" for x in g])
c=[p for p in P if p["pos"]=="CE"];print([(p["name"],p["team"],opp[p["team"]],p["proj"],B_[p["team"]]["sc"][2],B_[p["team"]]["metres"][2],p["act"][0]) for p in sorted(c,key=lambda p:-p["proj"])])
w=[(x["act"][0]>y["act"][0]) for x,y in itertools.permutations(P,2) if x["pos"]==y["pos"] and x["proj"]>y["proj"] and x["act"][0]!=y["act"][0]];print("R16 same-position picks right",np.mean(w),len(w))
