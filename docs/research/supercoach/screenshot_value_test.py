import io,contextlib,json,glob,random
with contextlib.redirect_stdout(io.StringIO()):
    from no_supercoach_backtest import *
    import matchup_backtest as bt
F=1086.75
raw={}
for f in glob.glob("g26/*.json"):
    d=json.load(open(f));rd=int(f.split("/")[-1][:2])
    for t in("homeTeam","awayTeam"):
        for s in d["stats"]["players"][t]:raw[(rd,s["playerId"])]=s
FE=["allRuns","allRunMetres","tackleBreaks","offloads","tacklesMade","missedTackles","lineBreaks","lineBreakAssists","tries","tryAssists","errors","penalties","kicksDead","forcedDropOutKicks","intercepts","dummyHalfRuns","hitUps","postContactMetres","ineffectiveTackles"]
D=[r for r in A if rs(r) is not None and r["rd"]<=26]
for r in D:
    s=raw[(r["rd"],r["id"])];r["x"]=np.array([s[k] for k in FE]+[1],float);r["real"]=rs(r);r["err"]=r["real"]-r["sc"]
def learn(per,every=1,seed=0):
    rng=random.Random(seed);seen=[];o=[]
    for rd in range(1,27):
        now=[r for r in D if r["rd"]==rd]
        if len(seen)>=40:
            X=np.array([r["x"] for r in seen]);y=np.array([r["err"] for r in seen],float)
            sd=X.std(0)+1e-9;sd[-1]=1;Z=X/sd;w=np.linalg.solve(Z.T@Z+30*np.eye(len(sd)),Z.T@y)/sd
            pe=defaultdict(list)
            for r,q_ in zip(seen,y-X@w):pe[r["id"]].append(q_)
        for r in now:
            c=0
            if len(seen)>=40:
                c=r["x"]@w+(sum(pe[r["id"]])/(len(pe[r["id"]])+6))
            o.append((rd,r["sc"]-r["real"],round(r["sc"]+c)-r["real"]))
        if rd%every==0:seen+=rng.sample(now,min(per,len(now)))
    return np.array(o,float)
def show(l,z):
    a=np.abs(z);print(f"  {l}: miss {a.mean():.2f} exact {np.mean(a<.5):.0%} within2 {np.mean(a<=2):.0%} within5 {np.mean(a<=5):.0%}")
print("SCORE FORMULA, rounds 10-26")
z=learn(0);show("no screenshots",z[z[:,0]>=10][:,1])
for per,ev in((15,1),(30,1),(60,1),(200,1),(60,4)):
    z=[learn(per,ev,s) for s in range(3)];z=np.concatenate(z);show(f"{per if per<200 else 'all ~100'} players every {ev} round(s)",z[z[:,0]>=10][:,2])
print("PRICE gap by how often real prices are reset")
# trailing-week number c learned from a few prices vs fixed
for lab,ev in(("never",99),("start of season only",0),("every 8 rounds",8),("every 4 rounds",4),("every round",1)):
    G=defaultdict(list)
    for n,v in RL.items():
        if n not in h26:continue
        p=K*np.mean(h25[n]) if len(h25[n])>=8 else 201400
        p=max(p,201400)
        if ev!=99:p=v["price"][0]
        s=[]
        for rd in range(1,27):
            if rd in h26[n]:
                s.append(h26[n][rd])
                if len(s)>=3:p=max(201400,C*(p+F*sum(s[-3:])))
            rp=v["price"][rd-1]
            if rp:G[rd].append(abs(p-rp))
            if ev not in(0,99) and rd%ev==0 and rp:p=rp
    m=lambda a,b:np.mean([x for r in range(a,b+1) for x in G[r]])
    print(f"  {lab}: R3-8 ${m(3,8):,.0f}  R9-26 ${m(9,26):,.0f}")
print("MATCHUP colours with cut-offs fixed beforehand from 2025")
import bt25
for st in("sc","metres","tackles"):
    f=[x[0] for x in bt25.run(st)];lo,hi=np.quantile(f,[.25,.75]);o=bt.run(st);r=lambda s:sum(x[2] for x in s)/sum(x[1] for x in s)
    g=[x for x in o if x[0]>=hi];b=[x for x in o if x[0]<=lo];w=lambda s:np.mean([x[2]>x[1] for x in s])
    print(f"  {st} cutoffs {lo:.2f}/{hi:.2f} green {r(g):.3f} red {r(b):.3f} beat usual {w(g):.0%}/{w(b):.0%} n {len(g)}/{len(b)}")
