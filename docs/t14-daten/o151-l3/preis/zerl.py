import sys,math,statistics as S;sys.path.insert(0,'/tmp/w')
from korr import RUN,price,corr,bands,slope
import collections as C
def ds(r,i,q,w=.5):
  return [d for d in r['data'][i]['squads']['deals'] if not d['imp'] and d['g'] in 'FD' and 23<=d['age']<=30 and abs(d['q']-q)<=w and d['ratio'] and not d['auto']]
def leave(r,i,q):return (r['data'][i]['market'].get('gone')or{}).get(str(q),0)
if __name__=='__main__':
  for q in(9,10,12):
    print('\n#### Stärke',q)
    for n in('vorher','beides','l2','l3'):
      R=RUN[n];T=C.Counter();Z=[];
      X=[d for r in R for i in range(4,12) for d in ds(r,i,q)];N=len(X);y=len(R)*8
      dev=lambda Y:100*S.mean(d['ratio']-1 for d in Y) if Y else float('nan')
      part=lambda Y:100*sum(d['ratio']-1 for d in Y)/N
      dr=100*S.mean(slope([price(r,i,q) for i in range(4,12)]) for r in R)
      print(f"{n:7} Abschlüsse/J {N/y:.0f} Abw {dev(X):+.1f} % = über 2×: {part([d for d in X if d['ratio']>2]):+.1f} | 1,05–2×: {part([d for d in X if 1.05<d['ratio']<=2]):+.1f} | unter 0,95: {part([d for d in X if d['ratio']<.95]):+.1f} (Anteil {100*sum(d['ratio']<.95 for d in X)/N:.0f} %) | Verläng. {dev([d for d in X if d['ext']]):+.1f} ({100*sum(d['ext'] for d in X)/N:.0f} %) neu {dev([d for d in X if not d['ext']]):+.1f} | Juli/Aug {dev([d for d in X if d['date'][5:7] in('07','08')]):+.1f} ({100*sum(d['date'][5:7] in('07','08') for d in X)/N:.0f} %) | Liga "+' '.join(f"{l}:{dev([d for d in X if d['lv']==l]):+.1f}({100*sum(d['lv']==l for d in X)/N:.0f}%)" for l in(1,2,3))+f" | Abgänge o. Angebot/J alle Gruppen {S.mean(leave(r,i,q) for r in R for i in range(4,12)):.1f} | Preis {dr:+.2f} %/J")
  print('\n## Gleichung: Preisänderung Sept→Sept gegen Abweichung der Abschlüsse und Abgänge (alle Läufe, S3–S12)')
  import itertools
  for q in(9,10,12):
    A=[];B=[];G=[];K=[]
    for n in RUN:
      for r in RUN[n]:
        for i in range(2,12):
          Y=ds(r,i,q)
          if len(Y)<5:continue
          A.append(S.mean(d['ratio']-1 for d in Y));B.append(price(r,i,q)-price(r,i-1,q));G.append(leave(r,i,q));K.append(math.log(bands(r,i,'9–10')))
    print(q,len(A),'Preis~Abweichung r=%.2f'%corr(A,B),'Preis~Abgänge r=%.2f'%corr(G,B),'Preis~Bestand r=%.2f'%corr(K,B),'Abweichung~Bestand r=%.2f'%corr(A,K),'Abgänge~Bestand r=%.2f'%corr(G,K))
