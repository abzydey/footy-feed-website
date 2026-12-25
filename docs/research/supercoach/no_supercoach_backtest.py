import json,glob,sys,unicodedata,re
from collections import defaultdict
import numpy as np
from matchup_backtest import sc
POS={"Fullback":"FB","Winger":"WG","Centre":"CE","Five-Eighth":"HV","Halfback":"HV","Prop":"MID","Lock":"MID","Hooker":"HK","2nd Row":"ED","Interchange":"BN","Replacement":"BN","Reserve":"BN"}
def nm(x):return re.sub(r"[^a-z]","",unicodedata.normalize("NFD",x.lower()))
def load(folder,off):
    R=[]
    for f in sorted(glob.glob(folder+"/*.json")):
        d=json.load(open(f));rd=int(f.split("/")[-1][:2])
        for t,o in(("homeTeam","awayTeam"),("awayTeam","homeTeam")):
            P={p["playerId"]:p for p in d[t]["players"]}
            for s in d["stats"]["players"][t]:
                p=P.get(s["playerId"])
                if not p or not s["minutesPlayed"]:continue
                R.append(dict(t=rd+off,rd=rd,id=s["playerId"],name=nm(p["lastName"]+p["firstName"]),pos=POS[p["position"]],num=p["number"],team=d[t]["nickName"],opp=d[o]["nickName"],min=s["minutesPlayed"],sc=sc(s),tries=s["tries"],tk=s["tacklesMade"],met=s["allRunMetres"]))
    return R
A=load("g26",0);B=load("g25",-100)
real=json.load(open("prices26.json"));AL={"Faalogo, Sua":"faalogosualauvi","Warbrick, William":"warbrickwill"}
RL={}
for k,v in real.items():
    RL[nm(k)]=v
names={r["name"] for r in A}
miss=[k for k in real if nm(k) not in names]
print("2025 rows",len(B),"2026 rows",len(A),"real SC players matched",len(real)-len(miss),"unmatched",miss)
def rs(r):
    v=RL.get(r["name"]);
    if not v or r["rd"]>26:return None
    return v["score"][r["rd"]-1] if v["mins"][r["rd"]-1]>0 else None
# A score accuracy
e=np.array([(r["sc"]-rs(r)) for r in A if rs(r) is not None],float);a=np.abs(e)
print(f"\nA. OUR SCORE vs REAL n={len(e)} MAE {a.mean():.2f} bias {e.mean():+.2f} exact {np.mean(a<.5):.0%} within2 {np.mean(a<=2):.0%} within5 {np.mean(a<=5):.0%} max {a.max():.0f}")
S=defaultdict(list)
for r in A:
    if rs(r) is not None:S[r["name"]].append((r["sc"],rs(r)))
d=[abs(np.mean([x for x,_ in v])-np.mean([y for _,y in v])) for v in S.values() if len(v)>=8]
print(f"   season averages: n={len(d)} mean diff {np.mean(d):.2f} max {max(d):.2f}")
# B,C walk-forward
ALL=sorted(A+B,key=lambda r:r["t"])
H=defaultdict(list)
byt=defaultdict(list)
for r in A:byt[r["rd"]].append(r)
for r in B:H[r["id"]].append(r)
hist=B[:]
out=[]
for rd in range(1,28):
    L={};
    for p in set(POS.values()):
        v=[r for r in hist if r["pos"]==p]
        L[p]=(np.mean([r["min"] for r in v]),sum(r["sc"] for r in v)/sum(r["min"] for r in v),np.mean([r["sc"] for r in v]))
    for r in byt[rd]:
        h=H[r["id"]];s26=[x for x in h if x["t"]>0]
        same=[x for x in h if x["pos"]==r["pos"]][-6:]
        w=[.8**(len(same)-1-i)*(1 if x["t"]>0 else .5) for i,x in enumerate(same)]
        em=(sum(a*x["min"] for a,x in zip(w,same))+1.0*L[r["pos"]][0])/(sum(w)+1.0)
        # points per minute: long memory, shrink to position
        hp=h[-30:];wm=[(.96**(len(hp)-1-i))*x["min"] for i,x in enumerate(hp)]
        grp=[x for x in zip(wm,hp)]
        # adjust ppm for position mix: ratio to position norm
        n=sum(a*x["sc"]/x["min"] for a,x in grp);dn=sum(a*L[x["pos"]][1] for a,x in grp)
        ratio=(n+240*L[r["pos"]][1])/(dn+240*L[r["pos"]][1])
        ps=ratio*L[r["pos"]][1]*em
        out.append(dict(r=r,em=em,ps=ps,n26=len(s26),
          avgm=np.mean([x["min"] for x in s26]) if s26 else None,l3m=np.mean([x["min"] for x in s26[-3:]]) if s26 else None,
          avg=np.mean([x["sc"] for x in s26]) if s26 else None,l3=np.mean([x["sc"] for x in s26[-3:]]) if s26 else None,pa=L[r["pos"]][2],
          rolechg=bool(s26) and (s26[-1]["pos"]=="BN")!=(r["pos"]=="BN")))
    for r in byt[rd]:H[r["id"]].append(r)
    hist+=byt[rd]
def mae(k,t,sel):return np.mean([abs(o[k]-t(o)) for o in out if sel(o)])
q=lambda o:o["n26"]>=3
print(f"\nB. MINUTES n={sum(map(q,out))} ours {mae('em',lambda o:o['r']['min'],q):.2f} season-avg {mae('avgm',lambda o:o['r']['min'],q):.2f} last3 {mae('l3m',lambda o:o['r']['min'],q):.2f}")
g=lambda o:q(o) and o["rolechg"]
print(f"   bench<->start changes n={sum(map(g,out))} ours {mae('em',lambda o:o['r']['min'],g):.2f} season-avg {mae('avgm',lambda o:o['r']['min'],g):.2f} last3 {mae('l3m',lambda o:o['r']['min'],g):.2f}")
print("\nC. PROJECTED SCORE (mean miss)")
for lab,sel,t in(("vs our scores, all players",q,lambda o:o["r"]["sc"]),("vs REAL SuperCoach scores",lambda o:q(o) and rs(o["r"]) is not None,lambda o:rs(o["r"])),("role changes",g,lambda o:o["r"]["sc"]),("round 1 (no 2026 data)",lambda o:o["r"]["rd"]==1,lambda o:o["r"]["sc"])):
    print("  ",lab,"n=",sum(map(sel,out)),"ours %.2f"%mae("ps",t,sel),"position avg %.2f"%mae("pa",t,sel),*([] if "round 1" in lab else ["season-avg %.2f last3 %.2f"%(mae("avg",t,sel),mae("l3",t,sel))]))
def corr(k,sel,t):
    z=[(o[k],t(o)) for o in out if sel(o)];return np.corrcoef(*zip(*z))[0,1]
for k in("ps","avg","l3"):print("   correlation",k,"%.3f"%corr(k,q,lambda o:o["r"]["sc"]))
P=defaultdict(list)
for rd in range(6,28):
    for k in("ps","avg","l3"):
        z=sorted([o for o in out if o["r"]["rd"]==rd and q(o)],key=lambda o:-o[k])[:17];P[k].append(np.mean([o["r"]["sc"] for o in z]))
D=np.array(P["ps"])-np.array(P["avg"])
print("   top-17 picks, actual avg:",{k:round(float(np.mean(v)),1) for k,v in P.items()},f"ours-seasonavg {D.mean():+.1f} se {D.std(ddof=1)/len(D)**.5:.1f} wins {sum(D>0)}/{len(D)}")
# D hit rates
print("\nD. HIT RATES: said vs happened")
H=defaultdict(list)
for r in B:H[r["id"]].append(r)
hist=B[:];HR={"try":lambda r:r["tries"]>0,"30+ tackles":lambda r:r["tk"]>=30,"100+ metres":lambda r:r["met"]>=100}
res=defaultdict(list)
for rd in range(1,28):
    b={(k,p):np.mean([f(r) for r in hist if r["pos"]==p]) for k,f in HR.items() for p in set(POS.values())}
    for r in byt[rd]:
        for k,f in HR.items():
            h=[x for x in H[r["id"]] if x["pos"]==r["pos"]][-20:];K=8 if k=="try" else 3
            res[k].append(((sum(f(x) for x in h)+K*b[k,r["pos"]])/(len(h)+K),f(r),b[k,r["pos"]],np.mean([f(x) for x in h[-5:]]) if len(h)>=5 else None))
    for r in byt[rd]:H[r["id"]].append(r)
    hist+=byt[rd]
for k,v in res.items():
    p,y,b=(np.array([x[i] for x in v],float) for i in(0,1,2));l=np.array([np.nan if x[3] is None else x[3] for x in v],float);m=~np.isnan(l)
    print("  ",k,"n",len(v)," ".join(f"[{lo:.0%}-{hi:.0%}] said {p[s].mean():.0%} got {y[s].mean():.0%} n{s.sum()}" for lo,hi in((0,.1),(.1,.2),(.2,.35),(.35,.5),(.5,.7),(.7,.9),(.9,1.01)) for s in[(p>=lo)&(p<hi)] if s.sum()>=40),f"| Brier ours {np.mean((p-y)[m]**2):.4f} pos {np.mean((b-y)[m]**2):.4f} last5 {np.mean((l-y)[m]**2):.4f}")
# E own price: start value from 2025 only, evolve on our scores
print("\nE. OUR OWN PRICE vs REAL")
h25=defaultdict(list)
for r in B:h25[r["name"]].append(r["sc"])
h26=defaultdict(dict)
for r in A:h26[r["name"]][r["rd"]]=r["sc"]
C=.733;K=C*3*1086.75/(1-C)
X=[];dirn=[];st=[]
for n,v in RL.items():
    if n not in h26 or len(h25[n])<8:continue
    p=K*np.mean(h25[n]);real0=v["price"][0];st.append((p,real0));sc_=[]
    for rd in range(1,27):
        old=p
        if rd in h26[n]:
            sc_.append(h26[n][rd])
            if len(sc_)>=3:p=max(201400,C*(p+1086.75*sum(sc_[-3:])))
        rp=v["price"][rd-1];X.append((rd,p,rp))
        if rd>1 and v["price"][rd-2] and len(sc_)>=3 and rd in h26[n] and rp!=v["price"][rd-2]:dirn.append((p-old,rp-v["price"][rd-2]))
st=np.array(st);print(f"   start-of-season n={len(st)} real/ours median {np.median(st[:,1]/st[:,0]):.2f} mean gap ${np.mean(abs(st[:,1]-st[:,0])):,.0f} corr {np.corrcoef(st.T)[0,1]:.2f}")
for rd in(1,5,10,15,20,26):
    z=np.array([(a,b) for q_,a,b in X if q_==rd and b]);print(f"   after R{rd}: mean gap ${np.mean(abs(z[:,0]-z[:,1])):,.0f} ({np.mean(abs(z[:,0]-z[:,1])/z[:,1]):.0%}) corr {np.corrcoef(z.T)[0,1]:.2f}")
z=np.array(dirn);print(f"   rise/fall direction right {np.mean(np.sign(z[:,0])==np.sign(z[:,1])):.0%} of {len(z)}; change size corr {np.corrcoef(z.T)[0,1]:.2f}; big moves (>$30k) {np.mean((np.sign(z[:,0])==np.sign(z[:,1]))[abs(z[:,1])>30000]):.0%}; mean miss ${np.mean(abs(z[:,0]-z[:,1])):,.0f} vs avg move ${np.mean(abs(z[:,1])):,.0f}")
