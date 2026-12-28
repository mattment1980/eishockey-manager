import json,gzip,statistics as st
from datetime import date
from collections import defaultdict
for run in('s5l5','s5l7'):
  g=defaultdict(list)
  for y in(2026,2027,2028,2029):
    w=json.load(gzip.open(f'/home/claude/{run}/detail/Basis-welt-{y}-endwelt.json.gz')); w=w.get('world',w)
    ch={k['id']:[date.fromisoformat(d) for d in k['events']['coaching']['changes']] for k in w['clubs'] if k.get('events')}
    D=json.load(open(f'/home/claude/{run}/laeufe/basis-{y}.json'))['data'][:12]
    for i,s in enumerate(D):
      if i<1: continue
      lv={c['id']:c['lv'] for c in s['squads']['clubs']}
      for q in s['money']:
        n=sum(0<=(date(2026+i,8,1)-d).days<1095 for d in ch.get(q['id'],[]))
        g[(lv.get(q['id']),'3+' if n>=3 else '0-2')].append((-q['ist']['staff']/q['revenue']*100,-q['plan']['staff']/q['revenue']*100,q['end']/q['revenue']*100-q['start']/q['revenue']*100))
  print(run); [print('  ',k,len(v),'Personal % Umsatz',round(st.mean([a[0] for a in v]),1),'Plan',round(st.mean([a[1] for a in v]),1),'Kontoänderung',round(st.mean([a[2] for a in v]),1)) for k,v in sorted(g.items(),key=str)]
