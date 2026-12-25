import json,glob,random
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
import numpy as np
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    import position_stats_test as T
SLOT={2:"RW",3:"RC",4:"LC",5:"LW"}
def load(folder):
    num={}
    for f in glob.glob(folder+"/*.json"):
        d=json.load(open(f));rd=int(f.split("/")[-1][:2])
        for t in("homeTeam","awayTeam"):
            for p in d[t]["players"]:num[rd,p["playerId"]]=p["number"]
            for s in d["stats"]["players"][t]:
                r=s["allRuns"];num[rd,s["playerId"],"r8"]=r*min(1,max(0,((s["allRunMetres"]/r if r else 0)-4)/8))
    return num
S={}
for y,f in((25,"g25"),(26,"g26")):
    N=load(f);S[y]=[dict(r,num=N.get((r["rd"],r["id"])),r8=N[r["rd"],r["id"],"r8"]) for r in T.S[y]]
    for r in S[y]:r["slot"]=SLOT.get(r["num"],"?") if r["pos"]=="CTW" else r["pos"]
def raw(past,st,opp,group,key="slot"):
    """group's total against opp / the same players' averages in their other games. Returns (% , games, players' rows)"""
    pl=defaultdict(list)
    for r in past:pl[r["id"],r["pos"]].append(r[st])
    a=u=0;n=0
    for r in past:
        if r["opp"]!=opp or r[key]!=group:continue
        v=pl[r["id"],r["pos"]]
        if len(v)<4:continue
        a+=r[st];u+=(sum(v)-r[st])/(len(v)-1);n+=1
    return a,u,n
def walk(R,st,groups,seed=None):
    if seed is not None:
        rng=random.Random(seed);R=[dict(r) for r in R];by=defaultdict(list)
        for r in R:by[r["rd"]].append(r)
        for v in by.values():
            t=sorted({r["opp"] for r in v});m=t[:];rng.shuffle(m);mp=dict(zip(t,m))
            for r in v:r["opp"]=mp[r["opp"]]
    o=[]
    for rd in range(6,28):
        past=[r for r in R if r["rd"]<rd]
        if not past:continue
        pl=defaultdict(list)
        for r in past:pl[r["id"]].append(r[st])
        L=np.mean([r[st] for r in past])
        num=defaultdict(float);den=defaultdict(float);g=defaultdict(set)
        for r in past:
            v=pl[r["id"]];k=(r["opp"],groups(r));num[k]+=r[st];den[k]+=(sum(v)-r[st]+3*L)/(len(v)+2);g[k].add(r["rd"])
        for r in R:
            k=(r["opp"],groups(r))
            if r["rd"]==rd and len(g.get(k,()))>=4 and den[k]>0:
                f=1+(num[k]/den[k]-1)*len(g[k])/(len(g[k])+5)*den[k]/(den[k]+12);v=pl.get(r["id"],[])
                o.append((f,(sum(v)+3*L)/(len(v)+3),r[st]))
    return np.array(o,float)
G={"together":lambda r:0,"by side":lambda r:r["slot"] in("LC","LW"),"by spot":lambda r:r["slot"]}
def job(x):
    st,g=x;R={y:[r for r in S[y] if r["pos"]=="CTW" and r["slot"]!="?"] for y in S}
    o={y:walk(R[y],st,G[g]) for y in S};al=np.concatenate([o[25],o[26]]);lo,hi=np.quantile(al[:,0],[.25,.75])
    a,b,c=(T.rel(z,lo,hi) for z in(o[25],o[26],al));k=0
    for s in range(100):
        z=np.concatenate([walk(R[25],st,G[g],s),walk(R[26],st,G[g],s+1000)]);l,h=np.quantile(z[:,0],[.25,.75]);q=T.rel(z,l,h);k+=q[0]-q[2]>=c[0]-c[2]
    return f"{st:6s}{g:9s} 2025 {a[0]:.2f}/{a[2]:.2f}  2026 {b[0]:.2f}/{b[2]:.2f}  both {c[0]:.2f}/{c[1]:.2f}/{c[2]:.2f}  luck {k}/100"
if __name__=="__main__":
    from collections import Counter
    print(Counter(r["slot"] for y in S for r in S[y] if r["pos"]=="CTW"),Counter(r["num"] for y in S for r in S[y] if r["pos"]=="CTW" and r["slot"]=="?"))
    past=[r for r in S[26] if r["rd"]<27]
    for sl in("LC","RC"):
        for st in["sc","tries","lb","tb","ta","r8"]:
            a,u,n=raw(past,st,"Titans",sl);print(sl,"v Titans",st,"actual %.1f usual %.1f  %+d%% from %d games"%(a,u,round((a/u-1)*100),n))
    with ProcessPoolExecutor() as ex:
        for l in ex.map(job,[(s,g) for s in["sc","tries","lb","tb","ta","r8"] for g in G]):print(l,flush=True)
