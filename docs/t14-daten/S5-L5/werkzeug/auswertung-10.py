exec(open('/tmp/w/a5.py').read().split("for t,W in A.items():")[0])
from statistics import mean
rl=lambda m:(m.get('august') or {}).get('relief') or 0
R=list(rows(A['L5']))
print('Ausgleich gesamt Mio',sum(rl(m) for _,_,m,*_ in R)/1e6,'Faelle',sum(1 for _,_,m,*_ in R if rl(m)),'Maezen-Saisons',sum(1 for _,_,m,c,*_ in R if c.get('patron')))
D=[(m,c) for _,_,m,c,*_ in R if c.get('patron') and m['end']<-.08*m['revenue']]
k=Counter()
for m,c in D: k['mit Ausgleich im selben Jahr' if rl(m) else 'Start>=0 (Einbruch in einem Jahr)' if m['start']>=0 else 'Start<0 ohne Ausgleich']+=1
print(len(D),dict(k)); 
print('Start<0 ohne Ausgleich, Maezen:',sum(1 for _,_,m,c,*_ in R if c.get('patron') and m['start']<0 and not rl(m)))
for t,W in A.items():
  X=[(m,c,p) for _,_,m,c,q,p,av in rows(W) if m.get('staffExtra') and not (m.get('august') or {}).get('fit')]
  for lv in(2,3):
    for n,f in(('gleiche Liga',lambda m,p:p and p['lv']==lv),('Auf/Abstieg',lambda m,p:p and p['lv']!=lv)):
      for n2,g in(('Start<0',lambda m:m['start']<0),('Start>=0',lambda m:m['start']>=0)):
        Y=[m for m,c,p in X if m['lv']==lv and f(m,p) and g(m)]; o=[m for m in Y if abs(m['staffExtra'][1]-m['staffExtra'][0])>.1*max(1,m['staffExtra'][0])]
        print(t,lv,n,n2,f"{len(o)}/{len(Y)}",'mehr',sum(m['staffExtra'][1]>m['staffExtra'][0] for m in o))
rr=[(round((a[1]-a[0])/1000),a) for a in [m['staffExtra'] for _,_,m,*_ in R if m['lv']==3 and m.get('staffExtra') and not m['august']['fit']] if abs(a[1]-a[0])>.1*max(1,a[0])]; print(sorted(rr)[::4])
rs=[(w,i+2026+0,c['id'],m['lv'],round(100*m['end']/m['revenue'])) for w,i,m,c,*_ in R if c.get('restructuring')]; print('Sanierung',rs)
