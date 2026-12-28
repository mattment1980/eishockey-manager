import json,statistics as st
from collections import defaultdict
m=lambda x,d=1:round(st.mean(x),d) if x else None
Q={}
for run in('s5l5','s5l6','s5l7'):
  A=defaultdict(lambda:defaultdict(list))
  for w in(2026,2027,2028,2029):
    D=json.load(open(f'/home/claude/{run}/laeufe/basis-{w}.json'))['data'][:12]
    for i,s in enumerate(D):
      if i<1: continue
      mo={c['id']:c for c in s['money']}; prev={c['id']:c for c in D[i-1]['money']}
      cl={c['id']:c for c in s['clubs']}
      for c in s['squads']['clubs']:
        q=mo.get(c['id']); 
        if not q: continue
        for key in ((c['lv'],'alle'),)+(((c['lv'],'Absteiger'),) if c.get('prev') and c['prev']<c['lv'] else ()):
          a=A[key]; R=q['revenue']/100
          a['Start%'].append(q['start']/R);a['Ende%'].append(q['end']/R);a['Start<0'].append(100*(q['start']<0));a['Ende<0'].append(100*(q['end']<0));a['St2Mon%'].append(c['months']['ge2']/.12);a['St2je'].append(100*(c['months']['ge2']>0));a['Anträge%'].append(c['requests']/R if isinstance(c['requests'],(int,float)) else 0)
          a['planEnd%'].append(q['planEnd']/R);a['lower%'].append(q['lower']/R);a['Umsatz'].append(q['revenue']/1e3)
          for k in q['plan']: a['p_'+k].append(q['plan'][k]/R if q['plan'][k] else 0)
          for k in q['ist']: a['i_'+k].append(q['ist'][k]/R if q['ist'][k] else 0)
  Q[run]={k:{x:m(v) for x,v in a.items()} for k,a in A.items()}; N={k:len(a['Ende%']) for k,a in A.items()}
for k in sorted(Q['s5l7'],key=str):
  print('==',k,N[k])
  for x in Q['s5l7'][k]:
    v=[Q[r][k].get(x) for r in Q]
    if x.startswith('p_') or x.startswith('i_'):
      if max(v)-min(v)<.4: continue
    print('  ',x,v)
