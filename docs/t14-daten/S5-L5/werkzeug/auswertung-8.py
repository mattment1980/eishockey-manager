exec(open('/tmp/w/a5.py').read().split("for t,W in A.items():")[0])
from statistics import mean,median
R=list(rows(A['L5']))
print({k:(v if not isinstance(v,(dict,list)) or len(str(v))<900 else '...') for k,v in [m for _,_,m,*_ in R if (m.get('august') or {}).get('relief')][0].items()})
rl=lambda m:(m.get('august') or {}).get('relief') or 0
for lv in(1,2,3):
  P=[(m,c) for _,_,m,c,*_ in R if m['lv']==lv]
  G={'mit Ausgleich':[m for m,c in P if rl(m)],'andere Start -1..5%':[m for m,c in P if not c.get('patron') and -.01<=m['start']/m['revenue']<=.05],'Maezen Start -1..5% ohne':[m for m,c in P if c.get('patron') and not rl(m) and -.01<=m['start']/m['revenue']<=.05]}
  for n,X in G.items():
    if not X: continue
    print('L',lv,n,len(X),'Start+Ausgleich %.1f'%(100*mean((m['start']+rl(m))/m['revenue'] for m in X)),'Ende %.1f'%(100*mean(m['end']/m['revenue'] for m in X)),'Ausgleich %.1f'%(100*mean(rl(m)/m['revenue'] for m in X)))
    ks=set(X[0]['ist'])
    print('   ist',{k:round(100*mean((m['ist'].get(k)or 0)/m['revenue'] for m in X),1) for k in sorted(ks)})
    if X[0].get('plan') and isinstance(X[0]['plan'],dict): print('   plan',{k:round(100*mean(((m['plan'] or {}).get(k) or 0)/m['revenue'] for m in X),1) for k in sorted(X[0]['plan']) if isinstance(X[0]['plan'][k],(int,float))})
