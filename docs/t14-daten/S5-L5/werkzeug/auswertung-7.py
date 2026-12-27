exec(open('/tmp/w/a5.py').read().split("for t,W in A.items():")[0])
from statistics import mean,median
for t,W in A.items():
  R=list(rows(W)); print('==',t)
  def g(n,X):
    if X: print(n,len(X),'Aenderung im Jahr %.1f%%'%(100*mean((m['end']-m['start'])/m['revenue'] for m in X)),'Ende<0 %.0f%%'%(100*mean(m['end']<0 for m in X)))
  for lv in(1,2,3):
    P=[(m,c) for _,_,m,c,*_ in R if m['lv']==lv]
    neg=[(m,c) for m,c in P if m['start']<0]
    g(f'L{lv} Start<0 Maezen',[m for m,c in neg if c.get('patron')]); g(f'L{lv} Start<0 andere',[m for m,c in neg if not c.get('patron')]); g(f'L{lv} Start>=0 Maezen',[m for m,c in P if m['start']>=0 and c.get('patron')]); g(f'L{lv} Start>=0 andere',[m for m,c in P if m['start']>=0 and not c.get('patron')])
  # Abstuerze
  cr=defaultdict(list)
  for w,i,m,c,q,p,av in R:
    if m['lv']==3 and m['end']<0 and q and q['strength'] and q['strength']<av[3]-.8: cr[(w,m['id'])].append((i,round(q['strength']-av[3],1),round(100*m['end']/m['revenue']),'Abst' if p and p['lv']<3 else '', 'M' if c.get('patron') else '', 'gesperrt' if c.get('frozen') else '', q.get('kids')))
  for k,v in cr.items(): print(k,v)
  fz=defaultdict(list); 
