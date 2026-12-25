import io,contextlib,csv,itertools
with contextlib.redirect_stdout(io.StringIO()):
    from no_supercoach_backtest import *
import position_stats_test as T
P7={(r["rd"],r["id"]):r["pos"] for r in T.S[26]}
NAME={nm(k):" ".join(k.split(", ")[::-1]) for k in real}
C=.733;K=C*3*1086.75/(1-C);ours={}
for n,v in RL.items():       # our own price before and after each round, no SuperCoach data
    if n not in h26 or len(h25[n])<8:continue
    p=K*np.mean(h25[n]);s=[]
    for rd in range(1,27):
        ours[n,rd]=(p,s[-2:])
        if rd in h26[n]:
            s.append(h26[n][rd])
            if len(s)>=3:p=max(201400,C*(p+1086.75*sum(s[-3:])))
R=[]
for o in out:
    r=o["r"];act=rs(r)
    if act is None or o["n26"]<3 or r["pos"]=="BN" or (r["rd"],r["id"]) not in P7:continue
    rd=r["rd"];v=RL[r["name"]];pr,af=v["price"][rd-2],v["price"][rd-1];q=ours.get((r["name"],rd));pc=None
    if q and len(q[1])==2:pc=max(201400,C*(q[0]+1086.75*(sum(q[1])+o["ps"])))-q[0]
    R.append(dict(rd=rd,name=NAME[r["name"]],pos=P7[rd,r["id"]],team=r["team"],opp=r["opp"],pred=round(o["ps"]),real=act,avg=o["avg"],ps=o["ps"],price=pr,pc=pc,rc=af-pr if pr and af else None))
print("rows",len(R),"players",len({x["name"] for x in R}))
def pairs(z):
    w=[]
    for a,b in itertools.combinations(z,2):
        if a["pos"]==b["pos"] and a["real"]!=b["real"]:w.append((a["ps"]>b["ps"])==(a["real"]>b["real"]))
    return w
allp=[];g=lambda v:abs(v)
for rd in range(4,27):
    z=[x for x in R if x["rd"]==rd];w=pairs(z);allp+=w
    d=[(x["pc"]>0)==(x["rc"]>0) for x in z if x["pc"] is not None and x["rc"]]
    if z:print(rd,"n",len(z),"miss %.1f"%np.mean([g(x["ps"]-x["real"]) for x in z]),"avgpred %.0f real %.0f"%(np.mean([x["ps"] for x in z]),np.mean([x["real"] for x in z])),"pairs %s of %d"%(round(100*np.mean(w)) if w else None,len(w)),"price dir",f"{sum(d)}/{len(d)}")
e=np.array([x["ps"]-x["real"] for x in R]);d=[(x["pc"]>0)==(x["rc"]>0) for x in R if x["pc"] is not None and x["rc"]]
print("ALL miss %.1f season avg %.1f within10 %.0f%% within20 %.0f%% >30 %.0f%% pairs %.0f%% of %d price dir %.0f%% of %d"%(abs(e).mean(),np.mean([abs(x["avg"]-x["real"]) for x in R]),100*np.mean(abs(e)<=10),100*np.mean(abs(e)<=20),100*np.mean(abs(e)>30),100*np.mean(allp),len(allp),100*np.mean(d),len(d)))
for lo,hi in((0,40),(40,50),(50,60),(60,70),(70,80),(80,200)):
    z=[x["real"] for x in R if lo<=x["ps"]<hi];z and print("said",lo,hi,"n",len(z),"pred %.0f"%np.mean([x["ps"] for x in R if lo<=x["ps"]<hi]),"real %.0f"%np.mean(z))
z=sorted([x for x in R if x["rd"]==26],key=lambda x:-x["price"])[:15]
for x in z:print(x["name"],x["pos"],x["team"],"v",x["opp"],"pred",x["pred"],"real",x["real"],"miss",x["real"]-x["pred"],"| price",x["price"],"pred chg",None if x["pc"] is None else round(x["pc"]/1000),"real chg",x["rc"]//1000)
with open("predictions-v-real-2026.csv","w",newline="",encoding="utf-8-sig") as f:
    c=csv.writer(f);c.writerow(["Round","Player","Position","Team","Opponent","We predicted (score)","Real SuperCoach score","Difference","Real price before","We predicted (price change)","Real price change","Up or down right?"])
    for x in sorted(R,key=lambda x:(x["rd"],-x["price"])):
        ok="" if x["pc"] is None or not x["rc"] else "Yes" if (x["pc"]>0)==(x["rc"]>0) else "No"
        c.writerow([x["rd"],x["name"],x["pos"],x["team"],x["opp"],x["pred"],x["real"],x["real"]-x["pred"],x["price"],"" if x["pc"] is None else round(x["pc"],-2).__int__(),"" if x["rc"] is None else x["rc"],ok])
