import io,contextlib,json,random
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
import numpy as np
with contextlib.redirect_stdout(io.StringIO()):
    import side_stats_test as Q
T=Q.T;S=Q.S
OK=[(x["pos"],x["st"]) for x in json.load(open("poscuts.json")) if x["ok"] and x["pos"]!="CTW"]+[("CTW",s) for s in("sc","lb","tb","r8")]
def factors(past,st,N):
    """season (N=None) or each opponent's last N games; players' usual always from every earlier game"""
    pl=defaultdict(list);rds=defaultdict(set)
    for r in past:pl[r["id"]].append(r[st]);rds[r["opp"]].add(r["rd"])
    keep={o:set(sorted(v)[-N:]) if N else v for o,v in rds.items()}
    L=np.mean([r[st] for r in past]);num=defaultdict(float);den=defaultdict(float);g=defaultdict(set)
    for r in past:
        if r["rd"] not in keep[r["opp"]]:continue
        v=pl[r["id"]];k=(r["opp"],r["slot"]);num[k]+=r[st];den[k]+=(sum(v)-r[st]+3*L)/(len(v)+2);g[k].add(r["rd"])
    return {k:1+(num[k]/den[k]-1)*len(g[k])/(len(g[k])+5)*den[k]/(den[k]+12) for k in num if len(g[k])>=min(4,N or 4) and den[k]>0},pl,L
def walk(R,st,N,seed=None):
    if seed is not None:
        rng=random.Random(seed);R=[dict(r) for r in R];by=defaultdict(list)
        for r in R:by[r["rd"]].append(r)
        for v in by.values():
            t=sorted({r["opp"] for r in v});m=t[:];rng.shuffle(m);mp=dict(zip(t,m))
            for r in v:r["opp"]=mp[r["opp"]]
    o=[]
    for rd in range(6,28):
        f,pl,L=factors([r for r in R if r["rd"]<rd],st,N)
        for r in R:
            k=(r["opp"],r["slot"])
            if r["rd"]==rd and k in f:v=pl.get(r["id"],[]);o.append((f[k],(sum(v)+3*L)/(len(v)+3),r[st]))
    return np.array(o,float)
def rows(y,pos):return [r for r in S[y] if r["pos"]==pos and r["slot"]!="?"]
def job(x):
    pos,st,N=x;R={y:rows(y,pos) for y in S};o={y:walk(R[y],st,N) for y in S};al=np.concatenate([o[25],o[26]]);lo,hi=np.quantile(al[:,0],[.25,.75])
    a,b,c=(T.rel(z,lo,hi) for z in(o[25],o[26],al));k=0
    for s in range(60):
        z=np.concatenate([walk(R[25],st,N,s),walk(R[26],st,N,s+1000)]);l,h=np.quantile(z[:,0],[.25,.75]);q=T.rel(z,l,h);k+=q[0]-q[2]>=c[0]-c[2]
    ok=k<=3 and a[0]>a[2] and b[0]>b[2];cut=np.quantile(o[25][:,0],[.25,.75])
    return dict(pos=pos,st=st,N=N,g=float(c[0]),r=float(c[2]),a=[float(a[0]),float(a[2])],b=[float(b[0]),float(b[2])],luck=int(k),ok=bool(ok),lo=float(cut[0]),hi=float(cut[1]))
if __name__=="__main__":
    with ProcessPoolExecutor() as ex:out=list(ex.map(job,[(p,s,N) for p,s in OK for N in(None,10,5)]))
    for x in out:print(f"{x['pos']:4s}{x['st']:8s}{str(x['N'] or 'season'):7s} 25 {x['a'][0]:.2f}/{x['a'][1]:.2f} 26 {x['b'][0]:.2f}/{x['b'][1]:.2f} both {x['g']:.2f}/{x['r']:.2f} luck {x['luck']}/60 {'HOLDS' if x['ok'] else ''}")
    for N in(None,10,5):z=[x for x in out if x["N"]==N];print(N or "season","holds",sum(x["ok"] for x in z),"of",len(z),"avg green-red gap %.3f"%np.mean([x["g"]-x["r"] for x in z]))
    json.dump(out,open("wincuts.json","w"))
