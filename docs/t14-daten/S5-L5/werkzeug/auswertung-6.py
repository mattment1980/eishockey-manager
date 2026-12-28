import json
exec(open('/tmp/w/a5.py').read().split("for t,W in A.items():")[0])
from statistics import mean
R=list(rows(A['L5']))
for lv in(1,2,3):
  F=[m for _,_,m,*_ in R if m['lv']==lv and m.get('staffExtra') and m['august']['fit']]
  o=[m for m in F if abs(m['staffExtra'][1]-m['staffExtra'][0])>.1*max(1,m['staffExtra'][0])]
  print(lv,'ersetzt daneben',len(o),'drueber',sum(m['staffExtra'][1]>m['staffExtra'][0] for m in o),[(m['staffExtra'],m['august']) for m in o[:4]])
by=defaultdict(list)
for w,i,m,c,q,p,av in R: by[(w,m['id'])].append((i,m,c,q))
for k,v in by.items():
  n=sum(1 for i,m,c,q in v if (m.get('august') or {}).get('relief'))
  if n>=4: print(k,[(i,m['lv'],round(100*m['start']/m['revenue']),round(100*m['end']/m['revenue']),round((m['august'].get('relief')or 0)/1000)) for i,m,c,q in v])
