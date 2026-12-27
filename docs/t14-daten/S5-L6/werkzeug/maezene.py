import json
from collections import Counter
for d,n in(('s5l5',12),('s5l6',12),('s5l6',15)):
  R={s:json.load(open(f'/home/claude/{d}/laeufe/basis-{s}.json'))['data'][:n] for s in(2026,2027,2028,2029)}
  print('=====',d,n)
  pay=Counter();amt=Counter();res={};again=Counter();N=Counter();reas=Counter();viol=[];strk=[];rel=0;asks=0
  for s,D in R.items():
    for i,S in enumerate(D):
      for k,v in S['squads']['world']['reasons'].items():
        if i: reas[k]+=v
      if S['squads']['world']['ruleBreaks']: viol.append((s,S['season'],S['squads']['world']['ruleBreaks']))
      cl={c['id']:c for c in S['clubs']}
      asks+=sum((c.get('patron') or {}).get('asks',0) for c in S['clubs']) if i else 0
      if not i: continue
      for m in S['money']:
        a=m.get('august') or {}; r=a.get('relief')
        if r is None: 
          continue
        lv=m['lv']; N[lv]+=1
        if r>0:
          pay[lv]+=1; amt[lv]+=r; again[lv]+= m['end']<0
          x=sum(m['ist'].values())-m['ist']['subsidy']; q=res.setdefault(lv,[0,0]); q[0]+=x;q[1]+=m['revenue']
      
  print('Mäzen-Saisons',dict(N),'Zahlungen',dict(pay),sum(pay.values()),'Mio',{k:round(v/1e6,1) for k,v in amt.items()},'Ø T€',{k:round(amt[k]/pay[k]/1e3) for k in pay})
  print('am Ende wieder im Minus %',{k:round(100*again[k]/pay[k]) for k in sorted(pay)},'gesamt',round(100*sum(again.values())/sum(pay.values())),'Ergebnis ohne Zuschuss % Umsatz',{k:round(100*v[0]/v[1],1) for k,v in sorted(res.items())},'Bitten',asks)
  # Strecken
  st=[]
  for s,D in R.items():
    run=Counter()
    for S in D[1:]:
      p={m['id'] for m in S['money'] if (m.get('august') or {}).get('relief')}
      for k in list(run):
        if k not in p: st.append(run.pop(k))
      for k in p: run[k]+=1
    st+=run.values()
  print('Strecken Ausgleich',sorted(Counter(st).items()))
  print('Gründe',reas.most_common(8),sum(reas.values())); print('Verstöße',viol)
  dn=Counter();dd=Counter()
  for s,D in R.items():
    for S in D[1:]:
      for r in S['squads']['clubs']:
        if r['lv']==3 and r['prev'] and r['prev']<3 and r['sep']: dd[s]+=1; dn[s]+=r['months']['ge2']>0
  print('Absteiger L3 Stufe 2 je Welt',dict(dn),dict(dd))
