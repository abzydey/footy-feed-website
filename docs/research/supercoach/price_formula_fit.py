import json,numpy as np
D=json.load(open("prices26.json"));FLOOR=201400
rows=[]
for n,d in D.items():
    if not d["price"]:continue
    P=d["price"];S=d["score"];M=d["mins"];pl=[]
    for r in range(26):
        if M[r]>0:pl.append(S[r])
        if r>0 and M[r]>0 and len(pl)>=3:rows.append(dict(rd=r+1,n=n,p0=P[r-1],s3=sum(pl[-3:]),p1=P[r]))
rds=sorted(set(x["rd"] for x in rows))
def run(ratio):
    e=[];C={}
    for rd in rds:
        R=[x for x in rows if x["rd"]==rd];fit=[x for x in R if x["p1"]>FLOOR]
        if len(fit)<10:continue
        base=np.array([x["p0"]+ratio*x["s3"] for x in fit],float);y=np.array([x["p1"] for x in fit],float);c=(base@y)/(base@base);C[rd]=c
        for x in R:e.append(max(FLOOR,round(c*(x["p0"]+ratio*x["s3"])/100)*100)-x["p1"])
    return np.abs(np.array(e)),C
best=min(((run(r)[0].mean(),r) for r in np.arange(1083,1090,0.25)));r=best[1];e,C=run(r)
print(f"ratio {r} MAE ${e.mean():.0f} exact {np.mean(e==0)*100:.0f}% within$100 {np.mean(e<=100)*100:.0f}% max ${e.max():.0f}")
print("weekly factor:",{k:round(v,5) for k,v in C.items()})
print("--- conservation test: c_pred = sum(p0)/sum(p0+ratio*s3) over players who played")
E=[]
for rd in rds:
    R=[x for x in rows if x["rd"]==rd]
    if rd not in C:continue
    cp=sum(x["p0"] for x in R)/sum(x["p0"]+r*x["s3"] for x in R)
    for x in R:E.append(max(FLOOR,round(cp*(x["p0"]+r*x["s3"])/100)*100)-x["p1"])
    print(rd,round(C[rd],5),"pred",round(cp,5))
E=np.abs(np.array(E));print(f"MAE ${E.mean():.0f} within $1k {np.mean(E<=1000)*100:.0f}%")
