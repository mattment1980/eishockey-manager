import json,gzip,statistics as st
from datetime import date
for run in('s5l5','s5l7'):
  n=[];ge={1:0,2:0,3:0};fac={};three=0;tot=0;sal=[]
  for y in(2026,2027,2028,2029):
    w=json.load(gzip.open(f'/home/claude/{run}/detail/Basis-welt-{y}-endwelt.json.gz')); w=w.get('world',w); lv={l['id']:l['level'] for l in w['leagues']}
    for k in w['clubs']:
      if not k.get('events') or k['leagueId'] not in lv: continue
      ch=[date.fromisoformat(d) for d in k['events']['coaching']['changes']]
      if not k.get('matchplan'): continue
      tot+=1;n.append(len(ch))
      for i,d in enumerate(ch):
        f=sum((d-e).days<1095 for e in ch[:i+1]); fac[min(f,5)]=fac.get(min(f,5),0)+1
  a=sum(fac.values()); print(run,'Vereine',tot,'Wechsel',a,'je Verein',round(a/tot,1),'max',sorted(n)[-8:],'als n-ter Wechsel in 3 Jahren %',{k:round(100*v/a) for k,v in sorted(fac.items())})
