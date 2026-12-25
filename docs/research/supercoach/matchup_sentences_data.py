import io,contextlib,json
from collections import defaultdict,Counter
import numpy as np
with contextlib.redirect_stdout(io.StringIO()):
    import side_stats_test as Q
    T=Q.T
RD=27;S26=Q.S[26];past=[r for r in S26 if r["rd"]<RD]
OK={(x["pos"],x["st"]) for x in json.load(open("poscuts.json")) if x["ok"]}
SPOT_OK={"sc","lb","tb","r8"}   # hold up by exact spot in both seasons; tries do not
board=json.load(open("n27.json"))["board"]
R25=[r for r in Q.S[25] if r["pos"]=="CTW" and r["slot"]!="?"];CUT={s:np.quantile(Q.walk(R25,s,Q.G["by spot"])[:,0],[.25,.75]) for s in SPOT_OK}
def spotf(st):
    P=[r for r in past if r["pos"]=="CTW" and r["slot"]!="?"];pl=defaultdict(list);[pl[r["id"]].append(r[st]) for r in P];L=np.mean([r[st] for r in P])
    num=defaultdict(float);den=defaultdict(float);g=defaultdict(set)
    for r in P:
        v=pl[r["id"]];k=(r["opp"],r["slot"]);num[k]+=r[st];den[k]+=(sum(v)-r[st]+3*L)/(len(v)+2);g[k].add(r["rd"])
    return {k:1+(num[k]/den[k]-1)*len(g[k])/(len(g[k])+5)*den[k]/(den[k]+12) for k in num}
SF={s:spotf(s) for s in SPOT_OK}
out={};conf=0;C=Counter()
for r in S26:
    if r["rd"]!=RD:continue
    ctw=r["pos"]=="CTW";spot=ctw and r["slot"]!="?";key,g=("slot",r["slot"]) if spot else ("pos",r["pos"]);rows=[]
    mine=[x for x in past if x["id"]==r["id"]]
    if not mine:continue
    for i,st in enumerate(T.WANT[r["pos"]]+(["r8"] if ctw else [])):
        a,u,n=Q.raw(past,st,r["opp"],g,key);pct=None if n<4 or u<=0 else round((a/u-1)*100);col=None
        if pct is not None:
            if spot and st in SPOT_OK:f=SF[st][r["opp"],g];lo,hi=CUT[st];col=2 if f>=hi else 0 if f<=lo else 1
            elif not spot and st!="r8" and (r["pos"],st) in OK:
                c=board[r["team"]][r["pos"]][i];col=c[1] if c else None
            if (col==2 and pct<=0) or (col==0 and pct>=0):conf+=1;col=1
        C[col]+=1;rows.append([st,pct,col,n,round(float(np.mean([x[st] for x in mine])),1)])
    out[r["id"]]=dict(g=g,rows=rows)
json.dump(out,open("d27.json","w"),separators=(",",":"));print(len(out),"players; colours",C,"toned to even",conf)
