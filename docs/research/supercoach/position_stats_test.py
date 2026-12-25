import json,glob,io,contextlib,random
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
import numpy as np
with contextlib.redirect_stdout(io.StringIO()):
    from matchup_backtest import sc
PM={"Fullback":"FLB","Winger":"CTW","Centre":"CTW","Five-Eighth":"5/8","Halfback":"HFB","Hooker":"HOK","Prop":"FRF","Lock":"FRF","2nd Row":"2RF"}
WANT={"FLB":["sc","tries","ta","lb","tb"],"CTW":["sc","tries","lb","tb","ta"],"5/8":["sc","ta","lb","lba","tb"],"HFB":["sc","ta","lba","fdo","kicks"],"HOK":["sc","tackles","ta","lba","tries"],"FRF":["sc","tackles","runs","tb","base"],"2RF":["sc","tackles","tries","lb","tb"]}
def base(s):
    r=s["allRuns"];return s["tacklesMade"]-s["missedTackles"]+r+round(r*min(1,max(0,((s["allRunMetres"]/r if r else 0)-4)/8)))
def load(folder):
    R=[]
    for f in sorted(glob.glob(folder+"/*.json")):
        d=json.load(open(f));rd=int(f.split("/")[-1][:2])
        for t,o in(("homeTeam","awayTeam"),("awayTeam","homeTeam")):
            P={p["playerId"]:p for p in d[t]["players"]}
            for s in d["stats"]["players"][t]:
                p=P.get(s["playerId"])
                if not p or not s["minutesPlayed"] or p["position"] not in PM:continue
                R.append(dict(rd=rd,id=s["playerId"],pos=PM[p["position"]],team=d[t]["nickName"],opp=d[o]["nickName"],sc=sc(s),tries=s["tries"],ta=s["tryAssists"],lb=s["lineBreaks"],lba=s["lineBreakAssists"],tb=s["tackleBreaks"],fdo=s["forcedDropOutKicks"],kicks=s["kicks"],tackles=s["tacklesMade"],runs=s["allRuns"],base=base(s)))
    return R
S={26:load("g26"),25:load("g25")}
KE=12
def fac(past,st):
    """what each opponent allows this position v what those players usually do; past = one position, earlier rounds"""
    pl=defaultdict(list)
    for r in past:pl[r["id"]].append(r[st])
    L=np.mean([r[st] for r in past]);num=defaultdict(float);den=defaultdict(float);g=defaultdict(set)
    for r in past:
        v=pl[r["id"]];num[r["opp"]]+=r[st];den[r["opp"]]+=(sum(v)-r[st]+3*L)/(len(v)+2);g[r["opp"]].add(r["rd"])
    f={o:1+(num[o]/den[o]-1)*len(g[o])/(len(g[o])+5)*den[o]/(den[o]+KE) for o in num if len(g[o])>=4 and den[o]>0}
    return f,pl,L
def walk(R,st,seed=None):
    if seed is not None:
        rng=random.Random(seed);R=[dict(r) for r in R];by=defaultdict(list)
        for r in R:by[r["rd"]].append(r)
        for v in by.values():
            t=sorted({r["opp"] for r in v});m=t[:];rng.shuffle(m);mp=dict(zip(t,m))
            for r in v:r["opp"]=mp[r["opp"]]
    o=[]
    for rd in range(6,28):
        past=[r for r in R if r["rd"]<rd];f,pl,L=fac(past,st)
        for r in R:
            if r["rd"]==rd and r["opp"] in f:
                v=pl.get(r["id"],[]);o.append((f[r["opp"]],(sum(v)+3*L)/(len(v)+3),r[st]))
    return np.array(o,float)
def rel(o,lo,hi):
    f,b,a=o.T;q=lambda s:a[s].sum()/b[s].sum() if s.any() else float("nan");return q(f>=hi),q((f<hi)&(f>lo)),q(f<=lo)
def job(x):
    pos,st=x;R={y:[r for r in S[y] if r["pos"]==pos] for y in S}
    o={y:walk(R[y],st) for y in S};lo,hi=np.quantile(np.concatenate([o[25][:,0],o[26][:,0]]),[.25,.75])
    r={y:rel(o[y],lo,hi) for y in S};al=rel(np.concatenate([o[25],o[26]]),lo,hi);gap=al[0]-al[2];c=0
    for s in range(100):
        z=np.concatenate([walk(R[25],st,s),walk(R[26],st,s+1000)]);l,h=np.quantile(z[:,0],[.25,.75]);q=rel(z,l,h);c+=q[0]-q[2]>=gap
    avg=np.mean([r_[st] for y in S for r_ in R[y]]);return pos,st,float(lo),float(hi),r[25],r[26],al,c,avg
if __name__=="__main__":
    out=[]
    with ProcessPoolExecutor() as ex:
        for p,s,lo,hi,a,b,al,c,avg in ex.map(job,[(p,s) for p in WANT for s in WANT[p]]):
            ok=c<=5 and a[0]>a[2] and b[0]>b[2];out.append(dict(pos=p,st=s,lo=lo,hi=hi,g=al[0],y=al[1],r=al[2],chance=int(c),ok=bool(ok)))
            print(f"{p:4s}{s:8s} avg {avg:5.1f} | 2025 G {a[0]:.2f} R {a[2]:.2f} | 2026 G {b[0]:.2f} R {b[2]:.2f} | both G {al[0]:.2f} Y {al[1]:.2f} R {al[2]:.2f} | luck {c}/100 {'HOLDS' if ok else ''}",flush=True)
    json.dump(out,open("poscuts.json","w"))
