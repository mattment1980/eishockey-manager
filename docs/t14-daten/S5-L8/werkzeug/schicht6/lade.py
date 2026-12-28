import json,statistics as st
from collections import defaultdict
W=(2026,2027,2028,2029)
D={w:json.load(open(f's5-l8/laeufe/basis-{w}.json'))['data'] for w in W}
R=[] # je Verein-Saison
for w in W:
  for i,s in enumerate(D[w]):
    c={x['id']:x for x in s['clubs']}; q={x['id']:x for x in s['squads']['clubs']}
    for m in s['money']:
      r=dict(m=m,c=c.get(m['id']),q=q.get(m['id']),w=w,i=i,id=m['id'],lv=c[m['id']]['lv'] if m['id'] in c else m['lv'],start=m['start'],end=m['end'],rev=max(1,m['revenue']),lower=m['lower'],planEnd=m['planEnd'],open=m['open'])
      r['ge1'],r['ge2'],r['n']=[ (r['q'] or {}).get('months',{}).get(k) for k in('ge1','ge2','n')]
      R.append(r)
K={(r['w'],r['id'],r['i']):r for r in R}
for r in R: r['prev']=K.get((r['w'],r['id'],r['i']-1)); r['next']=K.get((r['w'],r['id'],r['i']+1))
X=[r for r in R if r['i']>=1 and not r['open']]
med=lambda x:st.median(x) if x else float('nan')
def L(f,xs=None): return [f([r for r in (xs or X) if r['lv']==l]) for l in(1,2,3)]
