import io,contextlib,json,itertools
with contextlib.redirect_stdout(io.StringIO()):
    from no_supercoach_backtest import *
    import position_stats_test as T
ORDER=["sc","tries","ta","lb","lba","tb","fdo","kicks","tackles","runs","base"]
OK={(x["pos"],x["st"]) for x in json.load(open("poscuts.json")) if x["ok"]}
CUT={}
for p,ss in T.WANT.items():
    R=[r for r in T.S[25] if r["pos"]==p]
    for s in ss:CUT[p,s]=[float(z) for z in np.quantile(T.walk(R,s)[:,0],[.25,.75])]
def colour(p,s,f):
    if (p,s) not in OK:return None
    lo,hi=CUT[p,s];return 2 if f>=hi else 0 if f<=lo else 1
S26=T.S[26];FC={}
def factors(rd):
    if rd not in FC:FC[rd]={(p,s):T.fac([r for r in S26 if r["pos"]==p and r["rd"]<rd],s)[0] for p in T.WANT for s in T.WANT[p]}
    return FC[rd]
B={}
for rd in(11,16,27):
    now=[r for r in S26 if r["rd"]==rd];opp={r["team"]:r["opp"] for r in now};F_=factors(rd)
    board={t:{p:[(lambda f:None if f is None else [round((f-1)*100),colour(p,s,f)])(F_[p,s].get(opp[t])) for s in T.WANT[p]] for p in T.WANT} for t in opp}
    us={}
    for r in now:
        h=[x for x in S26 if x["id"]==r["id"] and x["rd"]<rd]
        if h:us[r["id"]]=dict(pos=r["pos"],usual=[round(float(np.mean([x[s] for x in h])),1) for s in ORDER],act=[int(r[s]) for s in ORDER])
    B[rd]=dict(board=board,us=us,opp=opp)
for rd in(11,16):
    D=json.load(open(f"r{rd}.json"));P=[]
    for p in D["players"]:
        u=B[rd]["us"].get(p["id"])
        if u:P.append({k:v for k,v in p.items() if k not in("pos","usual","act")}|u)
    json.dump(dict(rd=rd,opp=B[rd]["opp"],home=D["home"],board=B[rd]["board"],players=P),open(f"n{rd}.json","w"),separators=(",",":"),ensure_ascii=False);print(rd,len(P))
json.dump({str(i):dict(pos=u["pos"],usual=u["usual"]) for i,u in B[27]["us"].items()}|{"board":B[27]["board"]},open("n27.json","w"))
# accuracy of picks under the new positions
W=defaultdict(list);SP=defaultdict(list)
POS2={(r["rd"],r["id"]):r["pos"] for r in S26}
for rd in range(6,28):
    F_=factors(rd);z=[x for x in out if x["r"]["rd"]==rd and x["n26"]>=3 and (rd,x["r"]["id"]) in POS2]
    for x,y in itertools.combinations(z,2):
        p=POS2[rd,x["r"]["id"]]
        if p!=POS2[rd,y["r"]["id"]] or x["r"]["sc"]==y["r"]["sc"]:continue
        gap=abs(x["ps"]-y["ps"]);SP[0 if gap<5 else 1 if gap<10 else 2 if gap<20 else 3].append((x["r"]["sc"]>y["r"]["sc"])==(x["ps"]>y["ps"]))
        if gap>=5 or (p,"sc") not in OK:continue
        fx,fy=F_[p,"sc"].get(x["r"]["opp"]),F_[p,"sc"].get(y["r"]["opp"])
        if fx is None or fy is None:continue
        a,b=colour(p,"sc",fx),colour(p,"sc",fy)
        if a!=b:W[abs(a-b)].append(((x if a>b else y)["r"]["sc"])>((y if a>b else x)["r"]["sc"]))
print("same position by gap",{k:(round(100*np.mean(v)),len(v)) for k,v in sorted(SP.items())});print("near ties: colour steps",{k:(round(100*np.mean(v)),len(v)) for k,v in W.items()})
D=json.load(open("n11.json"))
for p in D["players"]:
    if "Marzhew" in p["name"] or "Thomas Jenkins"==p["name"]:print(p["name"],p["pos"],list(zip(T.WANT[p["pos"]],D["board"][p["team"]][p["pos"]])),p["usual"],p["act"])
print("R27 Farnworth",json.load(open("n27.json"))["board"]["Dolphins"]["CTW"])
