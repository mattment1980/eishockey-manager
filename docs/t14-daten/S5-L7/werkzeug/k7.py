import json,gzip,statistics as st
from datetime import date
from collections import defaultdict
Z=[]
for f in('all.json','all7.json'): Z+=json.load(open('/home/claude/krise/'+f))
for run in('s5l5','s5l7'):
  ch={};mood=defaultdict(list)
  for y in(2026,2027,2028,2029):
    w=json.load(gzip.open(f'/home/claude/{run}/detail/Basis-welt-{y}-endwelt.json.gz')); w=w.get('world',w); lv={l['id']:l['level'] for l in w['leagues']}
    for k in w['clubs']:
      if k.get('events'): ch[(y,k['id'])]=[date.fromisoformat(d) for d in k['events']['coaching']['changes']]
      if k.get('matchplan') and k.get('backer') and k['leagueId'] in lv: mood[lv[k['leagueId']]].append(k['backer'].get('mood',0))
  print(run,'Mäzenstimmung am Ende',{l:round(st.mean(v),1) for l,v in mood.items()},'unter 20:',{l:sum(x<20 for x in v) for l,v in mood.items()})
  g=defaultdict(list)
  for z in Z:
    if z['run']!=run or not 1<=z['i']<12: continue
    s0=date((2026)+z['i'],8,1); y=z['w']
    n=sum(0<=(s0-d).days<1095 for d in ch.get((y,z['c']),[]))
    g[min(n,4)].append(z)
  for n,v in sorted(g.items()): print('  Wechsel in 3 J. davor',n,'Vereinsjahre',len(v),'Konto<0 %',round(100*st.mean([z['start']<0 for z in v])),'gekippt %',round(100*st.mean([z['kipp'] for z in v]),1),'Kipper',sum(z['kipp'] for z in v))
# Konto-Verlauf
for run in('s5l5','s5l6','s5l7'):
  for L in(1,2,3):
    r=[]
    for i in range(12):
      v=[]
      for y in(2026,2027,2028,2029):
        pass
      r.append(None)
