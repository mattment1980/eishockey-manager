from lade import *
G=json.load(open('geld.json')); g=lambda w,c,i:G.get(f'{w}|{c}|{i}')
T=lambda w,c,i:(lambda p:p.get('tickets',0)+p.get('catering',0)+p.get('matchday',0) if p else None)((g(w,c,i) or {}).get('posten'))
tr={}
for l in(1,2,3):
  for i in range(11):
    x=[(T(r['w'],r['id'],i),T(r['w'],r['id'],i+1)) for r in R if r['i']==i and r['lv']==l and r['next'] and r['next']['lv']==l]; x=[q for q in x if q[0] and q[1]]
    tr[(l,i)]=sum(q[1] for q in x)/sum(q[0] for q in x)
out=[]
an=lambda c,y=15,r=.05:c*r/(1-(1+r)**-y)
for w in W:
  for i,s in enumerate(D[w]):
    for o in s['venueOrders']:
      if o['key'].startswith('block:') and o['funding']!='operator':
        r=[K.get((w,o['id'],i+k)) for k in(-1,0,1,2)]
        out.append((w,o['id'],2026+i,o['lv'],o['cost'],o['funding'],[q['lv'] if q else None for q in r],[round(T(w,o['id'],i+k)/1e3) if g(w,o['id'],i+k) else None for k in(-1,0,1,2)],round(an(o['cost'])/1e3),[round(q['c']['fill'],2) if q and q['c'] else None for q in r],[q['c']['venue']['seats'] if q and q['c'] else None for q in r]))
print(len(out)); q=[]
for o in out:
  i=o[2]-2026; lv=o[6]; t=o[7]
  if i+2<12 and lv[1]==lv[2]==lv[3] and t[1] and t[3]:
    base=t[1]*tr[(lv[1],i)]; g1=t[2]-base; g2=t[3]-base*tr[(lv[1],i+1)]; f=(g1+g2)/2/o[8]; q.append(f); print(o,round(g1),round(g2),round(f,1))
print(len(q),'Median',round(med(q),2),'unter 1:',sum(x<1 for x in q))
