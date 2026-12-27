import gzip,json,statistics as st,random
from collections import defaultdict,Counter
rows=[];seas=[]
for wi in range(4):
  w=json.load(gzip.open(f'/tmp/l3/detail/Basis-welt-{2026+wi}.json.gz'))
  for i,s in enumerate(w['saisons']):
    if i==0: continue
    for lv in(1,2,3):
      G=[g for g in s['spiel'] if g[1]==f'de-{lv}' or (lv==3 and g[1].startswith('de-3'))]; R=[g for g in G if g[2]=='regular']
      gf=Counter(); gp=Counter()
      for g in R: gf[g[3]]+=g[5]; gf[g[4]]+=g[6]; gp[g[3]]+=1; gp[g[4]]+=1
      P=[p for p in s['spieler'] if p[2]==lv and p[11]]
      F=[p for p in P if p[3]!='G']
      # Punkte ohne Playoffs? sp-Spalten
      pts=lambda p:(p[12]or 0)+(p[13]or 0)
      n50=[p for p in F if pts(p)>=50]
      T=defaultdict(list)
      for p in F: T[p[1]].append(p)
      nom={}
      for g in R: nom.setdefault(g[3],[]).append(g[8]); nom.setdefault(g[4],[]).append(g[9])
      ts={c:st.mean(v) for c,v in nom.items()}
      nt=len(ts); f=14/nt
      top3=[st.mean(sorted([p[6] or 0 for p in T[c] if p[3] not in('LD','RD','D')],reverse=True)[:3])-st.mean(sorted([p[6] or 0 for p in T[c] if p[3] not in('LD','RD','D')],reverse=True)[3:12]) for c in ts if len(T[c])>14]
      seas.append(dict(w=wi,i=i,lv=lv,g=2*sum(gf.values())/sum(gp.values()),n50=len(n50)*f,sd=st.pstdev(ts.values()),rng=max(ts.values())-min(ts.values()),top3=st.mean(top3),clubs=len({p[1] for p in n50}),games=max(gp.values()),
        fromtop4=sum(p[1] in sorted(ts,key=ts.get)[-4:] for p in n50)/max(1,len(n50)),gfmax=max(gf[c]/gp[c] for c in ts),toi=st.mean([p[17]/p[11]/60 for p in n50]) if n50 else 0,stmax=max(ts.values()),
        t10=st.mean(sorted([pts(p) for p in F],reverse=True)[:10]),
        prod=sum(v>=3.5 for v in [gf[c]/gp[c] for c in ts])*f, frauen=0))
for lv in(1,2,3):
  X=[s for s in seas if s['lv']==lv]; m=lambda k:st.mean([s[k] for s in X]); se=st.stdev([s['g'] for s in X])/len(X)**.5
  print('Liga',lv,'n',len(X),'Tore %.2f ±%.2f'%(m('g'),1.96*se),'Anteil Saisons >6,4 %.2f'%st.mean([s['g']>6.4 for s in X]),{k:round(m(k),2) for k in('n50','sd','rng','top3','clubs','games','fromtop4','gfmax','toi','t10','prod')})
  import math
  def cor(a,b): 
    xs=[s[a] for s in X];ys=[s[b] for s in X]; return st.correlation(xs,ys)
  print('   Korrelation 50+ mit',{k:round(cor('n50',k),2) for k in('g','sd','top3','gfmax','prod')})
X=[s for s in seas if s['lv']==1]
import numpy as np
A=np.array([[1,s['g'],s['sd'],s['top3']] for s in X]);y=np.array([s['n50'] for s in X]);b,*_=np.linalg.lstsq(A,y,rcond=None);print('L1 Regression 50+ = ',dict(zip(('c','Tore','Streuung Teams','Abstand 1. Reihe'),b.round(1))),'Mittel',A.mean(0).round(2))
for i in range(1,12): print(i,round(st.mean([s['g'] for s in X if s['i']==i]),2),round(st.mean([s['n50'] for s in X if s['i']==i]),1),round(st.mean([s['sd'] for s in X if s['i']==i]),2),end=' | ')
print()
from collections import defaultdict
for lv in(1,2):
  B=defaultdict(list); tot=0
  for wi in range(4):
    w=json.load(gzip.open(f'/tmp/l3/detail/Basis-welt-{2026+wi}.json.gz'))
    for i,s in enumerate(w['saisons']):
      if i==0: continue
      tot+=1
      F=[p for p in s['spieler'] if p[2]==lv and p[11] and p[3] in('C','LW','RW') and p[6]]
      a=st.mean([p[6] for p in F])
      for p in F: B[max(-1,min(4,int((p[6]-a)//1)))].append((p[12] or 0)+(p[13] or 0))
  print('Liga',lv,'Stuermer ueber Ligaschnitt (Punkte Staerke): Anzahl je Saison, Punkte, davon 50+ je Saison',{k:(round(len(v)/tot,1),round(st.mean(v)),round(sum(x>=50 for x in v)/tot,1)) for k,v in sorted(B.items())})
