from lade import *
import gzip
WK={}
for w in W:
  d=json.load(gzip.open(f's5-l8/detail/Basis-welt-{w}.json.gz')); c=d['spalten']['woche']
  for i,s in enumerate(d['saisons']):
    a=defaultdict(list)
    for r in s['woche']: a[r[c.index('verein')]].append(r[c.index('staerke')])
    for k,v in a.items(): WK[(w,k,i)]=st.mean(v)
G=json.load(open('geld.json'))
def rows(i,key):
  T=defaultdict(list);B=defaultdict(list);sd=[]
  for w in W:
    x=[r for r in R if r['w']==w and r['i']==i and r['lv']==1 and (w,r['id'],i) in WK]
    x=sorted(x,key=key); sd.append(st.pstdev([WK[(w,r['id'],i)] for r in x]))
    for D,z in((T,x[:4]),(B,x[-4:])):
      for r in z:
        g=G.get(f"{w}|{r['id']}|{i}"); p=g['posten'] if g else {}
        D['s'].append(WK[(w,r['id'],i)]); D['rev'].append(r['rev'] or 0); D['pl'].append(-p.get('salaries',0)); D['etat'].append(g['etat'] if g else 0)
  return T,B,st.mean(sd)
for nm,key in(('nach Umsatz',lambda r:-(r['rev'] or 0)),('nach Tabelle',lambda r:r['c']['rank'])):
  print(nm)
  for i in range(12):
    T,B,sd=rows(i,key); m=st.mean
    print(2026+i,'Stärke',round(m(T['s']),2),round(m(B['s']),2),'Abstand',round(m(T['s'])-m(B['s']),2),'SD',round(sd,2),'| Umsatz',round(m(T['rev'])/1e6,1),round(m(B['rev'])/1e6,1),round(m(T['rev'])/m(B['rev']),2),'| Gehälter',round(m(T['pl'])/1e6,1),round(m(B['pl'])/1e6,1),round(m(T['pl'])/max(1,m(B['pl'])),2),'Etat',round(m(T['etat'])/1e6,1),round(m(B['etat'])/1e6,1))
for w in W: print(w,'Meister',[next((r['id'] for r in R if r['w']==w and r['i']==i and r['lv']==1 and r['c']['champion']),None) for i in range(12)])
for i0,i1 in((1,5),(8,12)):
  c=defaultdict(int);n=0
  for w in W:
    for i in range(i0,i1):
      x=sorted([r for r in R if r['w']==w and r['i']==i and r['lv']==1],key=lambda r:-(r['rev'] or 0)); 
      for k,r in enumerate(x):
        if r['c']['champion']: c['top4' if k<4 else 'rest']+=1
        if k<4: c['umsatz-top4 in tabellen-top4']+=r['c']['rank']<=4
  print(i0,i1,dict(c))
