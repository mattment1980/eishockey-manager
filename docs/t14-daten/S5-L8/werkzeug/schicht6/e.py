from lade import *
import gzip
from collections import Counter
rows=[]
P=[100e3,150e3,250e3,350e3,450e3,550e3]
for w in W:
  e=json.load(gzip.open(f's5-l8/detail/Basis-welt-{w}-endwelt.json.gz')); C={c['id']:c for c in e['clubs']}
  for cid,c in C.items():
    rs=[r for r in R if r['w']==w and r['id']==cid and r['lv']==1]
    if len(rs)<8 : continue
    post=[r['c']['post'] for r in rs]; ch=sum(r['c']['champion'] for r in rs)
    paid=sum(-(json.loads('0') if False else 0) for r in rs)
    rows.append((w,cid,len(rs),sum(p>=1 for p in post),sum(p>=2 for p in post),ch,c.get('grounds'),c['lead'].get('prestigeClaim'),c['finances']['balance'],c['venue']['facilities'],c['venue']['comfort'],C[cid]['lead']['stage'],c['finances']['budget']))
G=json.load(open('geld.json'))
def build(w,cid): 
  t=0
  for i in range(12):
    g=G.get(f'{w}|{cid}|{i}')
    if g: t+=sum(-m[2].get('grounds',{}).get('build',0) for m in g['monate'])
  return t
print(Counter(r['c']['post'] for r in R if r['lv']==1))
out=[]
for x in rows:
  b=build(x[0],x[1]); val=sum(0 for _ in [0]); out.append((x[3],x[4],x[5],round(b/1e6,2),x[7],round(x[8]/x[12]*100) ,x[0],x[1],x[2]))
print('VF>=8,Titel<=1:'); v=[o for o in out if o[0]>=8 and o[2]<=1]; [print(o) for o in sorted(v)]; print(len(v),'Mittel',st.mean(o[3] for o in v),'Median',med([o[3] for o in v]))
print('Titel>=3:',[o for o in out if o[2]>=3])
json.dump(out,open('gel.json','w'))
