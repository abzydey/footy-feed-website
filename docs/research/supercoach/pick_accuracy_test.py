import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from no_supercoach_backtest import *
import itertools
R=defaultdict(list)
for o in out:
    if o["n26"]>=3 and o["r"]["rd"]>=6 and o["r"]["pos"]!="BN":R[(o["r"]["rd"],o["r"]["pos"])].append(o)
for lab,k in(("our likely score","ps"),("season average","avg"),("last 3","l3")):
    print(lab,end=": ")
    for a,b in((0,5),(5,10),(10,20),(20,99)):
        w=[(x["r"]["sc"]>y["r"]["sc"])==(x[k]>y[k]) for v in R.values() for x,y in itertools.combinations(v,2) if x["r"]["sc"]!=y["r"]["sc"] and a<=abs(x[k]-y[k])<b and x[k]!=y[k]]
        print(f"gap {a}-{b} right {np.mean(w):.0%} n{len(w)}",end="  ")
    w=[(x["r"]["sc"]>y["r"]["sc"])==(x[k]>y[k]) for v in R.values() for x,y in itertools.combinations(v,2) if x["r"]["sc"]!=y["r"]["sc"] and x[k]!=y[k]];print(f"ALL {np.mean(w):.1%}")
