import json,glob,math,random
from collections import defaultdict
import numpy as np
POS={"Fullback":"FB","Winger":"WG","Centre":"CE","Five-Eighth":"HV","Halfback":"HV","Prop":"MID","Lock":"MID","Hooker":"HK","2nd Row":"ED","Second Row":"ED"}
def sc(s):
    r=s["allRuns"];o=round(r*min(1,max(0,((s["allRunMetres"]/r if r else 0)-4)/8)))
    return (17*s["tries"]+12*s["tryAssists"]+4*(s["conversions"]+s["penaltyGoals"])-2*(s["conversionAttempts"]-s["conversions"])+5*s["onePointFieldGoals"]+10*s["twoPointFieldGoals"]+s["tacklesMade"]-s["missedTackles"]+2*s["tackleBreaks"]+6*s["forcedDropOutKicks"]+3*s["offloads"]+10*s["lineBreaks"]+8*s["lineBreakAssists"]+10*(s["fortyTwentyKicks"]+s["twentyFortyKicks"])+r+o+5*s["intercepts"]-3*s["kicksDead"]-2*s["penalties"]-2*s["errors"]-8*s["sinBins"]-16*s["sendOffs"])
rows=[];seen=defaultdict(int)
for f in sorted(glob.glob("g25/*.json")):
    d=json.load(open(f));rd=int(f.split("/")[-1][:2])
    for t,o in (("homeTeam","awayTeam"),("awayTeam","homeTeam")):
        P={p["playerId"]:p for p in d[t]["players"]}
        for s in d["stats"]["players"][t]:
            p=P.get(s["playerId"])
            if not p or not s["minutesPlayed"]:continue
            seen[p["position"]]+=1
            pos=POS.get(p["position"])
            if not pos:continue      # starters only: bench roles are mixed
            rows.append(dict(rd=rd,id=s["playerId"],pos=pos,team=d[t]["nickName"],opp=d[o]["nickName"],min=s["minutesPlayed"],
              tackles=s["tacklesMade"],metres=s["allRunMetres"],tries=s["tries"],lb=s["lineBreaks"],sc=sc(s)))
print("positions",dict(seen));print("starter rows",len(rows),"rounds",len(set(r["rd"] for r in rows)))
STATS=["tackles","metres","tries","lb","sc"]
def run(stat,K_OPP=5,K_PL=3,start=6,shuffle=False,seed=0):
    """Walk forward: everything used for round R comes from rounds < R."""
    R=rows
    if shuffle:   # control: same players, opponents scrambled within round+position
        rng=random.Random(seed);g=defaultdict(list);R=[dict(r) for r in rows]
        for i,r in enumerate(R):g[r["rd"]].append(i)
        for ix in g.values():
            teams=list({R[i]["opp"] for i in ix});m=teams[:];rng.shuffle(m);mp=dict(zip(teams,m))
            for i in ix:R[i]["opp"]=mp[R[i]["opp"]]
    out=[]
    for rd in range(start,28):
        past=[r for r in R if r["rd"]<rd]
        lg=defaultdict(list);pl=defaultdict(list)
        for r in past:lg[r["pos"]].append(r[stat]);pl[(r["id"],r["pos"])].append(r[stat])
        L={k:np.mean(v) for k,v in lg.items()}
        # player's own expected level, shrunk to position average
        def base(i,pos,drop=None):
            v=pl.get((i,pos),[]);n=len(v);t=sum(v)
            if drop is not None:n-=1;t-=drop
            return (t+K_PL*L[pos])/(n+K_PL)
        # what an opponent allows vs what those players normally do (= schedule adjusted)
        num=defaultdict(float);den=defaultdict(float);gm=defaultdict(set)
        for r in past:
            k=(r["opp"],r["pos"]);num[k]+=r[stat];den[k]+=base(r["id"],r["pos"],r[stat]);gm[k].add(r["rd"])
        for r in R:
            if r["rd"]!=rd or r["pos"] not in L:continue
            k=(r["opp"],r["pos"]);n=len(gm[k])
            if n<4 or den[k]==0:continue
            raw=num[k]/den[k];f=1+(raw-1)*n/(n+K_OPP)
            b=base(r["id"],r["pos"]);out.append((f,b,r[stat],r["pos"],len(pl.get((r["id"],r["pos"]),[])),rd))
    return out
def summ(out):
    f=np.array([o[0] for o in out]);b=np.array([o[1] for o in out]);a=np.array([o[2] for o in out],float)
    lo,hi=np.quantile(f,[.25,.75]);g=f>=hi;r=f<=lo;m=~g&~r
    rel=lambda x:a[x].sum()/b[x].sum()
    return dict(n=len(a),green=rel(g),mid=rel(m),red=rel(r),ga=a[g].mean(),ra=a[r].mean(),gap=rel(g)-rel(r),
      mae0=np.abs(a-b).mean(),mae1=np.abs(a-b*f).mean(),lo=lo,hi=hi)
if __name__=="__main__":
    for st in STATS:
        s=summ(run(st));c=[summ(run(st,shuffle=True,seed=i))["gap"] for i in range(20)]
        print(f"{st:8s} n={s['n']} actual/own-average: GREEN {s['green']:.3f} mid {s['mid']:.3f} RED {s['red']:.3f} gap {s['gap']*100:+.1f}% | raw avg G {s['ga']:.2f} R {s['ra']:.2f} | bands <= {s['lo']:.2f} / >= {s['hi']:.2f} | MAE own-avg {s['mae0']:.3f} with matchup {s['mae1']:.3f} | scrambled gap mean {np.mean(c)*100:+.1f}% max {max(c)*100:+.1f}%")
