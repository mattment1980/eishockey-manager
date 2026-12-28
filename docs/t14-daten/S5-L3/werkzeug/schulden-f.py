import sys; sys.path.insert(0,'/tmp/w')
from b8 import *
import random
from collections import Counter,defaultdict
G=['survival','prePlayoffs','quarterfinal','semifinal','title']; mid=[12.5,9.5,7,4,1.5]
def prep(k):
  A=rows(k); grp=defaultdict(list)
  for r in A: grp[(r['w'],r['i'],r['c']['lid'])].append(r)
  for g in grp.values():
    for j,r in enumerate(sorted(g,key=lambda r:-(r['c']['strength'] or 0))): r['sr']=j+1
    for j,r in enumerate(sorted(g,key=lambda r:r['rank'])): r['lr']=j+1
  return [r for r in A if r['i']>0 and r['plan'] and not r['open']]
RR={'l2a':[r for r in prep('l2') if r['w']<4],'l2b':[r for r in prep('l2') if r['w']>=4],'l3':prep('l3')}
def ci(X,g):
  cl=defaultdict(list)
  for r in X: cl[(r['w'],r['id'])].append(g(r))
  ks=list(cl); rnd=random.Random(1); v=[]
  for _ in range(2000):
    s=n=0
    for c in rnd.choices(ks,k=len(ks)): s+=sum(cl[c]); n+=len(cl[c])
    v.append(s/n)
  v.sort(); return f"{mean([g(r) for r in X]):.1f} [{v[50]:.1f};{v[1949]:.1f}]"
pc=lambda f:(lambda r:100*f(r)/r['revenue'])
for k,R in RR.items():
  deepSeasons=sum(r['c']['balance']<-.08*r['revenue'] for r in R)
  print('==',k,'n',len(R),'Saisonende tief',deepSeasons)
  for nm,lo,hi in [('tief <-8',-9,-.08),('-8..-3',-.08,-.03),('-3..0',-.03,0),('0..5',0,.05)]:
    X=[r for r in R if lo<=r['start']/r['revenue']<hi]
    print(nm,len(X),'Vereine',len({(r['w'],r['id']) for r in X}),'| Soll-Tilgung',ci(X,pc(lambda r:r['planEnd']-r['start'])),'| Ist',ci(X,pc(lambda r:r['end']-r['start'])),'| Zuschauer',ci(X,pc(lambda r:r['ist']['matchday']-r['plan']['matchday'])),'| Spieler',ci(X,pc(lambda r:r['ist']['players']-r['plan']['players'])),'| Platz-Staerke',ci(X,lambda r:r['lr']-r['sr']),'| Platz-Ziel',ci(X,lambda r:r['lr']-mid[G.index(r['lead']['goal'])]),'| lower%',ci(X,pc(lambda r:r['lower'])),'| Zinsen%% %.1f'%mean([8*max(0,-r['start'])/r['revenue'] for r in X]))
  X=[r for r in R if r['start']<0]
  print('  Anteil lower=0 bei Schuldnern %.2f'%mean([r['lower']<=0 for r in X]))
R=RR['l3']
# Regression Zuschauerabweichung ~ a + b*(Platz-Ziel)
import statistics as st
xs=[r['lr']-mid[G.index(r['lead']['goal'])] for r in R]; ys=[100*(r['ist']['matchday']-r['plan']['matchday'])/r['revenue'] for r in R]
mx,my=mean(xs),mean(ys); b=sum((x-mx)*(y-my) for x,y in zip(xs,ys))/sum((x-mx)**2 for x in xs); print('Zuschauerabw %Ums je Platz unter Ziel',round(b,2),'Achse',round(my-b*mx,2))
X=[r for r in R if r['start']<-.08*r['revenue']]; print('Rest tief nach Platz',ci(X,lambda r:100*(r['ist']['matchday']-r['plan']['matchday'])/r['revenue']-(my-b*mx)-b*(r['lr']-mid[G.index(r['lead']['goal'])])))
# Gleichgewicht
for k,R in RR.items():
  X=[r for r in R if r['start']<-.03*r['revenue']]
  e=mean([100*((r['end']-r['start'])-(r['planEnd']-r['start']))/r['revenue'] for r in X]); print(k,'Planfehler Schuldner %.1f %% Umsatz -> Ruhelage %.1f %%'%(e,-e/.34))
