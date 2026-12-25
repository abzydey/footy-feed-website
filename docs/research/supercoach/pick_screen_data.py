import io,contextlib,json,itertools
from collections import defaultdict
import numpy as np
with contextlib.redirect_stdout(io.StringIO()):
    from no_supercoach_backtest import *
    import position_round_data as gen,side_stats_test as Q
T=Q.T;S26=Q.S[26];OK=gen.OK;SPOT_OK={"sc","lb","tb","r8"}
R25=[r for r in Q.S[25] if r["pos"]=="CTW" and r["slot"]!="?"];CUT={s:np.quantile(Q.walk(R25,s,Q.G["by spot"])[:,0],[.25,.75]) for s in SPOT_OK}
def spotf(past,st):
    P=[r for r in past if r["pos"]=="CTW" and r["slot"]!="?"];pl=defaultdict(list);[pl[r["id"]].append(r[st]) for r in P];L=np.mean([r[st] for r in P])
    num=defaultdict(float);den=defaultdict(float);g=defaultdict(set)
    for r in P:
        v=pl[r["id"]];k=(r["opp"],r["slot"]);num[k]+=r[st];den[k]+=(sum(v)-r[st]+3*L)/(len(v)+2);g[k].add(r["rd"])
    return {k:1+(num[k]/den[k]-1)*len(g[k])/(len(g[k])+5)*den[k]/(den[k]+12) for k in num if len(g[k])>=4}
def build(RD,board):
    past=[r for r in S26 if r["rd"]<RD];SF={s:spotf(past,s) for s in SPOT_OK};out={}
    for r in S26:
        if r["rd"]!=RD:continue
        ctw=r["pos"]=="CTW";spot=ctw and r["slot"]!="?";key,g=("slot",r["slot"]) if spot else ("pos",r["pos"]);rows=[]
        mine=[x for x in past if x["id"]==r["id"]]
        if not mine:continue
        for i,st in enumerate(T.WANT[r["pos"]]+(["r8"] if ctw else [])):
            a,u,n=Q.raw(past,st,r["opp"],g,key);pct=None if n<4 or u<=0 else round((a/u-1)*100);col=None
            if pct is not None:
                if spot and st in SPOT_OK:
                    f=SF[st].get((r["opp"],g))
                    if f is not None:lo,hi=CUT[st];col=2 if f>=hi else 0 if f<=lo else 1
                elif not spot and st!="r8" and (r["pos"],st) in OK:
                    c=board[r["team"]][r["pos"]][i];col=c[1] if c else None
                if (col==2 and pct<=0) or (col==0 and pct>=0):col=1
            rows.append([st,pct,col,n,round(float(np.mean([x[st] for x in mine])),2),round(a/n,2) if n else None,round(u/n,2) if n else None])
        out[r["id"]]=dict(g=g,rows=rows,r8=int(round(r["r8"])))
    return out
if __name__=="__main__":
    old=json.load(open("d27.json"));new=json.loads(json.dumps(build(27,json.load(open("n27.json"))["board"])))
    print("same as player page:",all([q[:4] for q in new[k]["rows"]]==[q[:4] for q in v["rows"]] for k,v in old.items()))
    json.dump(new,open("d27.json","w"),separators=(",",":"))
    for rd in(11,16):
        D=json.load(open(f"n{rd}.json"));B=build(rd,D["board"])
        for p in D["players"]:p["d"]=B[p["id"]]
        json.dump(D,open(f"s{rd}.json","w"),separators=(",",":"),ensure_ascii=False)
        for p in D["players"]:
            if rd==11 and ("Marzhew" in p["name"] or p["name"]=="Thomas Jenkins"):print(p["name"],p["d"])
    # near ties, matchup colour as the screen would show it
    W=defaultdict(list);IDX={(r["rd"],r["id"]):r for r in S26}
    for rd in range(6,28):
        F_=gen.factors(rd);board={}
        for r in S26:
            if r["rd"]==rd:board.setdefault(r["team"],{p:[(lambda f:None if f is None else [0,gen.colour(p,s,f)])(F_[p,s].get(r["opp"])) for s in T.WANT[p]] for p in T.WANT})
        B=build(rd,board);z=[x for x in out if x["r"]["rd"]==rd and x["n26"]>=3 and x["r"]["id"] in B]
        for x,y in itertools.combinations(z,2):
            i,j=x["r"]["id"],y["r"]["id"];p=IDX[rd,i]["pos"]
            if p!=IDX[rd,j]["pos"] or x["r"]["sc"]==y["r"]["sc"] or abs(x["ps"]-y["ps"])>=5:continue
            a,b=B[i]["rows"][0][2],B[j]["rows"][0][2]
            if a is None or b is None or a==b:continue
            w=((x if a>b else y)["r"]["sc"])>((y if a>b else x)["r"]["sc"]);W["all",abs(a-b)].append(w);W["CTW" if p=="CTW" else "rest",abs(a-b)].append(w)
    print({k:(round(100*np.mean(v)),len(v)) for k,v in sorted(W.items())})
