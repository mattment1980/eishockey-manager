import json,statistics as st
from collections import defaultdict,Counter
W={'l2':[json.load(open(f'/tmp/l2/laeufe/basis-{y}.json')) for y in range(2026,2034)],'l3':[json.load(open(f'/tmp/l3/laeufe/basis-{y}.json')) for y in range(2026,2030)]}
W={k:[d['data'] if isinstance(d,dict) else d for d in v] for k,v in W.items()}
P=['matchday','sponsors','media','mediaOwn','youthFund','venue','subsidy','players','fees','staff','bonus','other']
mean=lambda x:st.mean(x) if x else float('nan')
def rows(k):
  R=[]
  for wi,D in enumerate(W[k]):
    prev={}
    for i,s in enumerate(D):
      C={c['id']:c for c in s['clubs']}
      for m in s['money']:
        c=C.get(m['id']); 
        if not c: continue
        r=dict(m); r.update(w=wi,i=i,lead=c['lead'],rank=c['rank'],c=c); p=prev.get(m['id'])
        r['prev']=p; R.append(r)
      prev={m['id']:m|{'c':C.get(m['id'])} for m in s['money']}
  return R
if __name__=='__main__':
 for k in('l2','l3'):
  R=[r for r in rows(k) if r['i']>0 and r['plan'] and not r['open']]
  print('=====',k,len(R))
  for name,f in [('start<-8%',lambda r:r['start']<-.08*r['revenue']),('start -8..-3%',lambda r:-.08*r['revenue']<=r['start']<-.03*r['revenue']),('start -3..0',lambda r:-.03*r['revenue']<=r['start']<0),('0..5%',lambda r:0<=r['start']<.05*r['revenue']),('>5%',lambda r:r['start']>=.05*r['revenue'])]:
   X=[r for r in R if f(r)]
   if not X: continue
   u=lambda g:round(100*mean([g(r)/r['revenue'] for r in X]),1)
   print(f"{name:14} n={len(X)} L={Counter(r['lv'] for r in X)} start {u(lambda r:r['start'])} soll(34%) {u(lambda r:max(0,-r['start'])*.34)} planEnd-start {u(lambda r:r['planEnd']-r['start'])} plansumme {u(lambda r:sum(r['plan'].values()))} IST {u(lambda r:r['end']-r['start'])}  stage>=1 {mean([r['lead']['stage']>=1 for r in X]):.2f} abgestiegen {mean([bool(r['prev']) and r['prev']['lv']<r['lv'] for r in X]):.2f} aufgest {mean([bool(r['prev']) and r['prev']['lv']>r['lv'] for r in X]):.2f} lowered {mean([bool(r['lowered']) for r in X]):.2f}")
   print('    abw:',{p:u(lambda r:r['ist'][p]-r['plan'][p]) for p in P if abs(u(lambda r:r['ist'][p]-r['plan'][p]))>=.1})
   Y=[r for r in X if r['useJul'] and r['useSep']]
   print('    useJul',round(100*sum(r['useJul'][0] for r in Y)/sum(r['useJul'][1] for r in Y)),'useSep',round(100*sum(r['useSep'][0] for r in Y)/sum(r['useSep'][1] for r in Y)), 'gebunden-Budget Sep %Ums',round(100*mean([(r['useSep'][0]-r['useSep'][1])/r['revenue'] for r in Y]),1))
