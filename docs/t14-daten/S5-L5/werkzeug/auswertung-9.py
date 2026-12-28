exec(open('/tmp/w/a5.py').read().split("for t,W in A.items():")[0])
from statistics import mean
rl=lambda m:(m.get('august') or {}).get('relief') or 0
for t,W in A.items():
  R=list(rows(W))
  if t=='L3':
    c=R[0][3]; print('club',{k:c[k] for k in c if not isinstance(c[k],(dict,list))}); print('squad',{k:v for k,v in R[0][4].items() if not isinstance(v,(dict,list))}); print('liga',list(W[0][1]['leagues'][0].keys()))
  for lv in(1,2,3):
    for n,f in(('Maezen',lambda c,m:c.get('patron')),('  davon Ausgleich',lambda c,m:rl(m)),('andere',lambda c,m:not c.get('patron'))):
      X=[m for _,_,m,c,*_ in R if m['lv']==lv and f(c,m) and m.get('plan')]
      if len(X)<5: continue
      d=lambda k:round(100*mean((m['ist'][k]-m['plan'][k])/m['revenue'] for m in X),1)
      tot=lambda s:round(100*mean(sum(m[s].values())/m['revenue'] for m in X),1)
      print(t,lv,n,len(X),'Ist-Plan: Spieltag',d('matchday'),'Spons',d('sponsors'),'Spieler',d('players'),'Staff',d('staff'),'Zuschuss',d('subsidy'),'Rest',round(d('other')+d('bonus')+d('fees')+d('media')+d('youthFund'),1),'| Plan-Saldo',tot('plan'),'Ist',tot('ist'),'Untergrenze 0:',round(mean((m['lower'] or 0)<=0 for m in X),2))
