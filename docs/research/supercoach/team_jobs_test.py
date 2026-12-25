import io,contextlib,random
with contextlib.redirect_stdout(io.StringIO()):
    from predictions_v_real import *
try:
    from scipy.optimize import milp,LinearConstraint,Bounds
except Exception as e:milp=None;print(e)
random.seed(1)
L3={(o["r"]["rd"],NAME.get(o["r"]["name"])):o["l3"] for o in out}
for x in R:x["l3"]=L3[x["rd"],x["name"]]
by=defaultdict(list)
for x in R:by[x["rd"]].append(x)
RD=[r for r in by if len(by[r])>=55];print("rounds",len(RD))
M=[("ours",lambda x:x["ps"]),("season avg",lambda x:x["avg"]),("last 3",lambda x:x["l3"]),("price",lambda x:x["price"]),("random",lambda x:random.random()),("perfect",lambda x:x["real"])]
# captain: random 17-man squads each round
sq={r:[random.sample(by[r],17) for _ in range(300)] for r in RD}
print("CAPTAIN (score of player chosen, before doubling)")
for n,f in M:
    v={r:[max(s,key=f)["real"] for s in sq[r]] for r in RD};a=[np.mean(v[r]) for r in RD]
    top3=np.mean([sorted(s,key=lambda x:-x["real"]).index(max(s,key=f))<3 for r in RD for s in sq[r]]);print("  ",n,"%.1f"%np.mean(a),"top3 %.0f%%"%(100*top3))
# captain over the whole pool: how the top pick went
print("top pick of round",[(r,max(by[r],key=M[0][1])["name"],max(by[r],key=M[0][1])["real"]) for r in RD])
print("BENCHING: 17 players, sit 4, per-round total of the 13")
for n,f in M:print("  ",n,"%.1f"%np.mean([sum(x["real"] for x in sorted(s,key=f)[4:]) for r in RD for s in sq[r]]))
print("CLOSE vs CLEAR same-position call")
for lo,hi in((0,3),(3,6),(6,10),(10,15),(15,25),(25,99)):
    w=[(a["ps"]>b["ps"])==(a["real"]>b["real"]) for r in by for a,b in itertools.combinations(by[r],2) if a["pos"]==b["pos"] and a["real"]!=b["real"] and lo<=abs(a["ps"]-b["ps"])<hi];print("  ",lo,hi,"%.0f%% n%d"%(100*np.mean(w),len(w)))
# trades: predicted rise -> official price change over next 1 and 3 rounds
print("TRADES")
Rv={NAME[k]:v for k,v in RL.items()};T_=[]
for x in R:
    if x["pc"] is None:continue
    P=Rv[x["name"]]["price"];i=x["rd"]-2
    T_.append((x["rd"],x["pc"],P[i+1]-P[i],P[i+3]-P[i] if i+3<len(P) else None,x["real"]))
for h in(2,3):
    top,bot,al=[],[],[]
    for r in RD:
        z=sorted([t for t in T_ if t[0]==r and t[h] is not None],key=lambda t:-t[1])
        if len(z)<30:continue
        top+=[t[h] for t in z[:5]];bot+=[t[h] for t in z[-5:]];al+=[t[h] for t in z]
    print("   next",1 if h==2 else 3,"rounds: top5 $%.0f"%np.mean(top),"up %.0f%%"%(100*np.mean(np.array(top)>0)),"all $%.0f"%np.mean(al),"bottom5 $%.0f"%np.mean(bot),"down %.0f%%"%(100*np.mean(np.array(bot)<0)),len(top))
# whole team: best 13 by position under a budget
need=dict(FLB=1,CTW=4,**{"5/8":1},HFB=1,HOK=1,FRF=2,**{"2RF":3})
if milp:
  for cap in(6.5e6,7.5e6):
    print("WHOLE TEAM 13 under",cap);res_={}
    for n,f in M:
        t=[]
        for r in RD:
            z=[x for x in by[r] if x["price"]]
            if any(sum(x["pos"]==p for x in z)<k for p,k in need.items()):continue
            A_=np.array([[x["pos"]==p for x in z] for p in need]+[[x["price"]/1e6 for x in z]],float);b=list(need.values())
            q=milp(-np.array([f(x) for x in z],float),constraints=LinearConstraint(A_,b+[0],b+[cap/1e6]),integrality=np.ones(len(z)),bounds=Bounds(0,1))
            if q.x is not None:t.append(sum(x["real"] for x,y in zip(z,q.x) if y>.5))
        res_[n]=t;print("  ",n,"%.0f"%np.mean(t),"rounds",len(t))
    print("   ours beat season avg in",sum(a>b for a,b in zip(res_["ours"],res_["season avg"])),"price in",sum(a>b for a,b in zip(res_["ours"],res_["price"])))
