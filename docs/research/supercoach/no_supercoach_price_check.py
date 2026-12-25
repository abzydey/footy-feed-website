import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from no_supercoach_backtest import *
F=1086.75
def go(sel,start):
    T=defaultdict(list);BE=[];ok=[]
    for n,v in RL.items():
        if n not in h26 or not sel(n):continue
        p=start(n);s=[];rsn=[]
        for rd in range(1,27):
            played=rd in h26[n]
            if played and len(s)>=2 and rd>1:
                rp=v["price"][rd-2]
                if rp and len(rsn)>=2:
                    be=(p/C-p)/F-sum(s[-2:]);rb=(rp/C-rp)/F-sum(rsn[-2:]);BE.append((rd,be,rb))
            if played:
                s.append(h26[n][rd]);
                if v["mins"][rd-1]>0:rsn.append(v["score"][rd-1])
                if len(s)>=3:p=max(201400,C*(p+F*sum(s[-3:])))
            if v["price"][rd-1]:T[rd].append(abs(p-v["price"][rd-1])/v["price"][rd-1])
    print("  players",len(T[1]),"price gap",{r:f"{np.mean(T[r]):.0%}" for r in(1,3,5,8,10,15,20,26)})
    for a,b in((3,8),(9,26)):
        z=np.array([(x,y) for r,x,y in BE if a<=r<=b]);d=abs(z[:,0]-z[:,1]);print(f"  break-even R{a}-{b} n={len(z)} miss {d.mean():.1f} median {np.median(d):.1f} within5 {np.mean(d<=5):.0%} within10 {np.mean(d<=10):.0%}")
print("8+ games in 2025");go(lambda n:len(h25[n])>=8,lambda n:K*np.mean(h25[n]))
print("under 8 games in 2025, start at price floor");go(lambda n:len(h25[n])<8,lambda n:max(201400,K*np.mean(h25[n])*len(h25[n])/8) if h25[n] else 201400)
print("prices of all real players at R1: min/median/max",*(int(f([v["price"][0] for v in RL.values()])) for f in(min,np.median,max)))
