import json,glob,io,contextlib,sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
import numpy as np
with contextlib.redirect_stdout(io.StringIO()):
    import matchup_backtest as bt,bt25
X={"runs":"allRuns","pcm":"postContactMetres","tb":"tackleBreaks","off":"offloads","mt":"missedTackles","km":"kickMetres","err":"errors"}
def enrich(m,folder):
    raw={}
    for f in glob.glob(folder+"/*.json"):
        d=json.load(open(f));rd=int(f.split("/")[-1][:2])
        for t in("homeTeam","awayTeam"):
            for s in d["stats"]["players"][t]:raw[rd,s["playerId"]]=s
    for r in m.rows:
        s=raw[r["rd"],r["id"]]
        for k,v in X.items():r[k]=s[v]
enrich(bt,"g26");enrich(bt25,"g25")
ALL=["sc","metres","runs","pcm","tackles","tb","off","lb","mt","km","err"]
def job(a):
    y,st=a;m=bt if y==26 else bt25
    if st=="km":
        keep=m.rows;m.rows=[r for r in keep if r["pos"]=="HV"]
    o=m.run(st);cf=[x[0] for x in bt25.run(st)] if y==26 and st!="km" else [x[0] for x in o]
    lo,hi=np.quantile(cf,[.25,.75]);f=np.array([x[0] for x in o]);b=np.array([x[1] for x in o]);a_=np.array([x[2] for x in o],float)
    g,r=f>=hi,f<=lo;e=~g&~r;rel=lambda s:a_[s].sum()/b[s].sum();w=lambda s:np.mean(a_[s]>b[s])
    gap=m.summ(o)["gap"];c=sum(m.summ(m.run(st,shuffle=True,seed=i))["gap"]>=gap for i in range(40))
    if st=="km":m.rows=keep
    return y,st,lo,hi,rel(g),rel(e),rel(r),w(g),w(e),w(r),c
if __name__=="__main__":
    with ProcessPoolExecutor() as ex:
        for z in ex.map(job,[(y,s) for s in ALL for y in(25,26)]):print(z[0],f"{z[1]:8s} cut {z[2]:.2f}/{z[3]:.2f} rel G {z[4]:.2f} Y {z[5]:.2f} R {z[6]:.2f} | beat usual G {z[7]:.0%} Y {z[8]:.0%} R {z[9]:.0%} | chance {z[10]}/40")
