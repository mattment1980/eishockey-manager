exec(open('/tmp/w/a5.py').read().split("for t,W in A.items():")[0])
from statistics import mean
for t,W in A.items():
  for lv in(1,2,3):
    X=[(abs(m['staffExtra'][1]-m['staffExtra'][0])/m['revenue']) for _,_,m,*_ in rows(W) if m['lv']==lv and m.get('staffExtra')]
    print(t,lv,'Zusatzpersonal daneben >0,5%% Umsatz: %.1f  >1%%: %.1f'%(100*mean(x>.005 for x in X),100*mean(x>.01 for x in X)))
R=list(rows(A['L5']))
K=[(w,i,m,c,q,p,av) for w,i,m,c,q,p,av in R if q and (q.get('kids') or 0)>=8]
print('Vereine mit >=8 Jugendspielern',len(K),'von',len(R))
for w,i,m,c,q,p,av in K:
  sq=q.get('squad') or {}
  print((w,i,c['id']),'L',p and p['lv'],'->',m['lv'],'kids',q['kids'],'Staerke-Schnitt',round((q['strength'] or 0)-av[m['lv']],1),'Rang',c['rank'],'Start',round(100*m['start']/m['revenue']),'Ende',round(100*m['end']/m['revenue']),'frozen',c.get('frozen'),'useJul/Sep',m['useJul'],m['useSep'],'naechstes Jahr L',next((x['lv'] for s in A['L5'][w][i+1:i+2] for x in s['money'] if x['id']==c['id']),None))
print([k for k in R[0][4]]); print([k for k in (R[0][4].get('squad') or {})])
print('----')
for w,i,m,c,q,p,av in K:
  print((w,i,c['id']),{k:q.get(k) for k in('sep','nov','moved','months','trust','left','outs','requests','expiring','kids','goal','final')},'n',(q.get('squad')or{}).get('n'))
