import io,contextlib,itertools
with contextlib.redirect_stdout(io.StringIO()):
    from no_supercoach_backtest import *
    import matchup_backtest as M
# matchup factor for each starter-game 2026, aligned to bt.run order
o=M.run("sc");idx=[r for rd in range(6,28) for r in M.rows if r["rd"]==rd]
f={}
import collections
# rerun bookkeeping: match by round+base order
keys=collections.defaultdict(list)
for x in o:keys[(x[5],x[3],x[2],round(x[1],6))].append(x[0])
def fac(rd,st="sc"):
    past=[r for r in M.rows if r["rd"]<rd];pl=defaultdict(list);lg=defaultdict(list)
    for r in past:pl[(r["id"],r["pos"])].append(r[st]);lg[r["pos"]].append(r[st])
    L={k:np.mean(v) for k,v in lg.items()};num=defaultdict(float);den=defaultdict(float);g=defaultdict(set)
    for r in past:
        v=pl[(r["id"],r["pos"])];k=(r["opp"],r["pos"]);num[k]+=r[st];den[k]+=(sum(v)-r[st]+3*L[r["pos"]])/(len(v)+2);g[k].add(r["rd"])
    return {k:1+(num[k]/den[k]-1)*len(g[k])/(len(g[k])+5) for k in num if len(g[k])>=4}
OP={(r["rd"],r["id"]):r["opp"] for r in M.rows}
W=defaultdict(list);RW=defaultdict(list)
for rd in range(6,28):
    FF=fac(rd);z=[x for x in out if x["r"]["rd"]==rd and x["n26"]>=3 and x["r"]["pos"] in("FB","WG","CE","HV") and (x["r"]["opp"],x["r"]["pos"]) in FF]
    c=lambda x:(lambda v:2 if v>=1.03 else 0 if v<=.94 else 1)(FF[(x["r"]["opp"],x["r"]["pos"])])
    for x,y in itertools.combinations(z,2):
        if x["r"]["pos"]!=y["r"]["pos"] or x["r"]["sc"]==y["r"]["sc"]:continue
        a,b=c(x),c(y);gap=abs(x["ps"]-y["ps"])
        if a==b:continue
        gr,ot=(x,y) if a>b else (y,x)
        k=("green v red" if abs(a-b)==2 else "one step",("0-5" if gap<5 else "5-10" if gap<10 else "10+"))
        win=gr["r"]["sc"]>ot["r"]["sc"];W[k].append(win)
        if gap<5:RW[rd].append(win)
        W[("agree" if gr["ps"]>ot["ps"] else "disagree",("0-5" if gap<5 else "5-10" if gap<10 else "10+"))].append(win)
for k,v in sorted(W.items()):print(k,f"greener scored more {np.mean(v):.0%} n{len(v)}")
print("level pairs: rounds greener won >50%:",sum(np.mean(v)>.5 for v in RW.values()),len(RW),"round avg",round(np.mean([np.mean(v) for v in RW.values()]),3))
