from lade import *
G=json.load(open('geld.json')); g=lambda r:G.get(f"{r['w']}|{r['id']}|{r['i']}")
Y=[r for r in X if g(r)]; pct=lambda a,b:round(100*a/b,2)
rv={l:sum(r['rev'] for r in Y if r['lv']==l) for l in(1,2,3)}; n={l:sum(r['lv']==l for r in Y) for l in(1,2,3)}
E=defaultdict(float)
for r in Y:
  for m in g(r)['monate']:
    for c,d in m[2].items():
      for k,v in d.items():
        if k in('event','clinic') or (c in('fines','admin')): E[(c,k,r['lv'])]+=v
for ck in sorted({k[:2] for k in E}): print(ck,[pct(E[ck+(l,)],rv[l]) for l in(1,2,3)],'T€',[round(E[ck+(l,)]/n[l]/1e3,1) for l in(1,2,3)])
r=Y[500]; print(json.dumps({k:r['m'][k] for k in('src','exp','extra')}))
for l in(1,2,3):
  x=[r for r in Y if r['lv']==l]; p=lambda r,k:-g(r)['posten'].get(k,0)
  for nm,f in(('fines+admin',lambda r:p(r,'fines')+p(r,'admin')),('+Med über Plan',lambda r:p(r,'fines')+p(r,'admin')+p(r,'medical')-30600),('Med/Plan',None)):
    if f: print(l,nm,'Summe/0,8%',round(sum(map(f,x))/(.008*rv[l]),2),'Median',round(med([f(r)/(.008*r['rev']) for r in x]),2),'Mittel',round(st.mean(f(r)/(.008*r['rev']) for r in x),2))
    else: print(l,nm,round(sum(p(r,'medical') for r in x)/(30600*len(x)),2))
# A63/A57
import itertools
a=[];b=[]
for w in W:
  for i in range(1,12):
    x=sorted([r for r in R if r['w']==w and r['i']==i and r['lv']==3],key=lambda r:r['rev'])[:3]
    for r in x: (b if r['open'] else a).append(100*r['res']/r['rev'] if r.get('res') is not None else 100*(r['end']-r['start'])/r['rev'])
print('A63',round(med(a),2),len(a),round(med(b),2) if b else None,len(b))
