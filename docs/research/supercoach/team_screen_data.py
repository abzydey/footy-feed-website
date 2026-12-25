# Players for the team screens, Round 11 2026: starters we can rate, plus those on a bye, on the bench or not named
import io,contextlib,json,glob
with contextlib.redirect_stdout(io.StringIO()):
    from no_supercoach_backtest import *
import position_stats_test as T
RD=11;F=1086.75;D=json.load(open(f"s{RD}.json"));S26=T.S[26]
P=[]
for p in D["players"]:
    q=p["d"]["rows"][0]
    P.append({k:p[k] for k in("id","name","num","team","pos","proj","lo","hi","l3","avg","price","be")}|{"m":[q[1],q[2]],"act":p["act"][0]})
have={p["id"] for p in P};now={r["id"]:r for r in A if r["rd"]==RD};nm_={}
for f in sorted(glob.glob("g26/*.json")):
    d=json.load(open(f))
    if int(f[4:6])>=RD:continue
    for t in("homeTeam","awayTeam"):
        for p in d[t]["players"]:nm_[p["playerId"]]=(p["firstName"]+" "+p["lastName"],p["number"])
h25i=defaultdict(list);H26=defaultdict(list);pos={};num={}
for r in B:h25i[r["id"]].append(r["sc"])
for r in A:
    if r["rd"]<RD:H26[r["id"]].append(r)
for r in S26:
    if r["rd"]<RD:pos[r["id"]]=r["pos"]
def price(i):
    v=h25i[i];p=K*np.mean(v) if len(v)>=8 else max(201400,K*np.mean(v)*len(v)/8) if v else 201400
    p=max(p,201400);s=[]
    for x in H26[i]:
        s.append(x["sc"])
        if len(s)>=3:p=max(201400,C*(p+F*sum(s[-3:])))
    return int(round(p,-2)),round(float((p/C-p)/F-sum(s[-2:]))),s
print("prices match",all(price(p["id"])[0]==p["price"] for p in P))
O=[]
for i,h in H26.items():
    if len(h)<5 or i in have or i not in pos:continue
    pr,be,s=price(i);tm=h[-1]["team"];why="Bye" if tm not in D["opp"] else "On the bench" if i in now else "Not named"
    O.append(dict(id=i,name=nm_[i][0],num=h[-1]["num"],team=tm,pos=pos[i],proj=0,lo=0,hi=0,l3=round(float(np.mean(s[-3:]))),avg=round(float(np.mean(s))),price=pr,be=be,m=[None,None],act=int(now[i]["sc"]) if i in now else 0,out=why))
json.dump(dict(rd=RD,opp=D["opp"],home=D["home"],players=P+O),open("team11.json","w"),separators=(",",":"),ensure_ascii=False)
print(len(P),len(O))
C2=.733
def rise(p):
    l2=(p["price"]/C2-p["price"])/F-p["be"];return max(201400,C2*(p["price"]+F*(l2+p["proj"])))-p["price"]
for k in T.WANT:
    z=[p for p in P if p["pos"]==k];z.sort(key=lambda p:-p["price"]);print(k," ".join(f'{p["name"].split(" ",1)[1]}:{p["proj"]}/{p["price"]//1000}/{rise(p)/1000:+.0f}' for p in z[:22]))
print("OUT",[(p["name"],p["pos"],p["price"]//1000,p["out"]) for p in sorted(O,key=lambda p:-p["price"])[:24]])
