import json,statistics as st,random
from collections import defaultdict
A={}
for f in('all.json','all7.json'):
  for z in json.load(open('/home/claude/krise/'+f)): A.setdefault(z['run'],[]).append(z)
print({k:len(v) for k,v in A.items()}, sorted(A['s5l7'][0].keys()))
def P(q): return (round(100*st.mean([z['kipp'] for z in q]),1),len(q)) if q else None
for r in('s5l5','s5l6','s5l7'):
  x=[z for z in A[r] if 1<=z['i']<12 and 'start' in z]
  print(r,'gesamt',P(x),'| Konto<0: Wechsel',P([z for z in x if z['start']<0 and z['som']]),'ohne',P([z for z in x if z['start']<0 and not z['som']]),'| Konto>=0: Wechsel',P([z for z in x if z['start']>=0 and z['som']]),'ohne',P([z for z in x if z['start']>=0 and not z['som']]))
# Zufall je Welt
for r in('s5l5','s5l6','s5l7'):
  d=defaultdict(int)
  for z in A[r]:
    if 1<=z['i']<12: d[z.get('w',z.get('world'))]+=z['kipp']
  print(r,dict(d))
