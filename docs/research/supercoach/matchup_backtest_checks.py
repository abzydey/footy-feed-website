import matchup_backtest as bt,json,glob,numpy as np
from matchup_backtest import *
def gap(o):
    s=summ(o);return s
print("== significance, 200 scrambles")
for st in STATS:
    g=summ(run(st))["gap"];c=[summ(run(st,shuffle=True,seed=i))["gap"] for i in range(200)]
    print(st,f"gap {g*100:+.1f}% beaten by {sum(x>=g for x in c)}/200 scrambles")
print("== halves / positions (green, red vs own average)")
for st in STATS:
    o=run(st);h=[summ([x for x in o if (x[5]<=16)==a]) for a in(True,False)]
    print(st,"R6-16 %.2f/%.2f  R17-27 %.2f/%.2f"%(h[0]["green"],h[0]["red"],h[1]["green"],h[1]["red"]),
      " ".join("%s %.2f/%.2f"%(p,s["green"],s["red"]) for p in("FB","WG","CE","HV","HK","MID","ED") for s in[summ([x for x in o if x[3]==p])]))
# edges: attacker jersey side. 2,3,12 = one side; 4,5,11 = other
key={}
for f in glob.glob("g26/*.json"):
    d=json.load(open(f));rd=int(f.split("/")[-1][:2])
    for t in("homeTeam","awayTeam"):
        for p in d[t]["players"]:key[(rd,p["playerId"])]=p.get("number")
side={2:"R",3:"R",12:"R",4:"L",5:"L",11:"L"}
base=bt.rows[:];E=[]
for r in base:
    n=key.get((r["rd"],r["id"]))
    if n in side and r["pos"] in("WG","CE","ED"):E.append(dict(r,edge=side[n]))
sw={};
for r in E:sw.setdefault((r["id"],r["pos"]),[]).append(r["edge"])
v=[max(x.count("L"),x.count("R"))/len(x) for x in sw.values() if len(x)>=5]
print("== edges: rows",len(E),"players 5+ games",len(v),"avg share on usual side %.2f"%np.mean(v))
for st in("tries","lb","metres"):
    # same players: rating by position only vs by position+edge
    bt.rows=E;a=summ(run(st))
    bt.rows=[dict(r,pos=r["pos"]+r["edge"]) for r in E];b=summ(run(st))
    # does a side-specific leak persist? odd vs even rounds, L minus R conceded
    D={}
    for r in E:D.setdefault(r["opp"],{0:[],1:[]})[r["rd"]%2].append(r[st]*(1 if r["edge"]=="L" else -1))
    c=np.corrcoef([sum(x[0]) for x in D.values()],[sum(x[1]) for x in D.values()])[0,1]
    print(st,"no edge G/R %.2f/%.2f  with edge G/R %.2f/%.2f  | odd-even repeatability of team L-R lean r=%.2f"%(a["green"],a["red"],b["green"],b["red"],c))
