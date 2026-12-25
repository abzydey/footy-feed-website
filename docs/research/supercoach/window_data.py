import io,contextlib,json
from collections import Counter,defaultdict
import numpy as np
with contextlib.redirect_stdout(io.StringIO()):
    import window_test as W
Q,T=W.Q,W.T;RD=27;S26=W.S[26];past=[r for r in S26 if r["rd"]<RD]
CUT={(x["pos"],x["st"],x["N"]):(x["lo"],x["hi"]) for x in json.load(open("wincuts.json")) if x["ok"]}
D=json.load(open("d27.json"));now={str(r["id"]):r for r in S26 if r["rd"]==RD};opps=defaultdict(set)
for r in past:opps[r["opp"]].add(r["rd"])
F={}
def raw(st,opp,key,g,keep):
    pl=defaultdict(list)
    for r in past:pl[r["id"],r["pos"]].append(r[st])
    a=u=0;n=0
    for r in past:
        if r["opp"]!=opp or r[key]!=g or r["rd"] not in keep:continue
        v=pl[r["id"],r["pos"]]
        if len(v)<4:continue
        a+=r[st];u+=(sum(v)-r[st])/(len(v)-1);n+=1
    return a,u,n
memo={};C=defaultdict(Counter);moved=0
for i,d in D.items():
    r=now[i];g=d["g"];spot=r["pos"]=="CTW" and r["slot"]!="?";key="slot" if spot else "pos"
    for N in(10,5):
        k=(g,r["opp"],N)
        if k not in memo:
            keep=set(sorted(opps[r["opp"]])[-N:]);rows=[]
            for st in[q[0] for q in d["rows"]]:
                a,u,n=raw(st,r["opp"],key,g,keep);pct=None if n<3 or u<=0 else round((a/u-1)*100);col=None;c=CUT.get((r["pos"],st,N))
                if pct is not None and c and r["slot"]!="?":
                    if (r["pos"],st,N) not in F:F[r["pos"],st,N]=W.factors([x for x in past if x["pos"]==r["pos"] and x["slot"]!="?"],st,N)[0]
                    f=F[r["pos"],st,N].get((r["opp"],r["slot"]))
                    if f is not None:col=2 if f>=c[1] else 0 if f<=c[0] else 1
                    if (col==2 and pct<=0) or (col==0 and pct>=0):col=1
                rows.append([st,pct,col,n,round(a/n,2) if n else None,round(u/n,2) if n else None])
            memo[k]=rows
        d["w%d"%N]=memo[k];C[N].update(q[2] for q in memo[k])
json.dump(D,open("d27w.json","w"),separators=(",",":"));print(dict(C))
f=next(i for i,r in now.items() if r["team"]=="Dolphins" and r["slot"]=="LC");print(D[f]["w10"],D[f]["w5"])
