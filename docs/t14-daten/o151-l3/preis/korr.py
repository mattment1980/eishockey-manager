import json,math,statistics as S
P=[7,8,9,10,11,12,13,14]
def L(p,k=None):
  d=json.load(open(p));return d['basis']['laeufe'] if not k else [v for v in d['varianten'] if v['key']==k][0]['laeufe']
RUN={'l3':L('/tmp/w/r3/o151-l3/ergebnis.json'),'l2':L('/tmp/w/r2/o151-l2/ergebnis.json'),'vorher':L('/tmp/w/r/o151-l1/ergebnis.json','vorher'),'beides':L('/tmp/w/r/o151-l1/ergebnis.json')}
def corr(x,y):
  a,b=S.mean(x),S.mean(y);sx=math.sqrt(sum((i-a)**2 for i in x));sy=math.sqrt(sum((i-b)**2 for i in y))
  return sum((i-a)*(j-b) for i,j in zip(x,y))/sx/sy if sx*sy else float('nan')
def slope(y):
  n=len(y);m=(n-1)/2;a=S.mean(y);return sum((i-m)*(v-a) for i,v in enumerate(y))/sum((i-m)**2 for i in range(n))
def price(r,i,q):
  s=r['data'][i];m=next((m for x in r['data'] for m in x['market'].get('months',[]) if m['m']==f"{s['season']}-09"),None)
  return S.mean(math.log(m['base'][f][P.index(q)]) for f in('F:i:b','D:i:b')) if m else None
def bands(r,i,b):return r['data'][i]['squads']['world']['bands'].get(b,0)
if __name__=='__main__':
  for n,R in RUN.items():
    print('##',n,'Preis-Index (S5=100) 9/10/12 und Bestand 9–10')
    for q in(9,10,12):print('  Preis',q,[round(100*math.exp(S.mean(price(r,i,q)-price(r,4,q) for r in R))) if all(price(r,i,q) for r in R) else None for i in range(1,12)])
    print('  Bestand',[round(S.mean(bands(r,i,'9–10') for r in R)) for i in range(1,12)])
  print('\n(1) zwischen Welten: Drift gegen Wachstum des Bestands, S5–S12')
  for n in('l3','l2','vorher','beides'):
    for q in(9,10):
      x=[100*slope([math.log(bands(r,i,'9–10')) for i in range(4,12)]) for r in RUN[n]];y=[100*slope([price(r,i,q) for i in range(4,12)]) for r in RUN[n]]
      print('  ',n,q,'r=%.2f'%corr(x,y),'Bestand %/J',[round(v,1) for v in x],'Preis %/J',[round(v,1) for v in y])
  print('\n(2) innerhalb der Welten, Jahre S3–S12')
  def dm(M):
    return [v-S.mean(row) for row in M for v in row]
  def dm2(M):
    g=S.mean(v for r in M for v in r);c=[S.mean(r[j] for r in M) for j in range(len(M[0]))];return [v-S.mean(r)-c[j]+g for r in M for j,v in enumerate(r)]
  for n in('l3','l2','vorher'):
    R=RUN[n]
    for q,b in((9,'9–10'),(10,'9–10'),(12,'11–12'),(13,'ab 13')):
      B=[[math.log(bands(r,i,b)) for i in range(2,12)] for r in R];Q=[[price(r,i,q) for i in range(2,12)] for r in R]
      dB=[[a[j+1]-a[j] for j in range(9)] for a in B];dQ=[[a[j+1]-a[j] for j in range(9)] for a in Q]
      print('  ',n,'Preis',q,'Niveau r=%.2f'%corr(dm(B),dm(Q)),'| ohne gemeinsamen Zeittrend r=%.2f'%corr(dm2(B),dm2(Q)),'| Änderung gegen Änderung r=%.2f'%corr(dm(dB),dm(dQ)),'| Änderung Preis gegen Niveau Bestand r=%.2f, ohne Trend %.2f'%(corr(dm([a[:-1] for a in B]),dm(dQ)),corr(dm2([a[:-1] for a in B]),dm2(dQ))))
