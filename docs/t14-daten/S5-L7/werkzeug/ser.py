import json,gzip,statistics as st
W=[json.load(gzip.open(f'/home/claude/s5l7/detail/Basis-welt-{w}.json.gz'))['saisons'][:12] for w in(2026,2027,2028,2029)]
def s(g,p,ph='saisonende',k=1):
  print(f'{g} {p}')
  for nm,j in(('Ø',1),('min',2),('max',6)):
    r=[]
    for i in range(12):
      v=[w[i]['extrem'][ph].get(g,{}).get(p) for w in W]; v=[x for x in v if x]
      r.append(f"{(st.mean([x[j] for x in v]) if j==1 else (min if j==2 else max)([x[j] for x in v]))/k:.4g}" if v else '-')
    print('   ',nm,' '.join(r))
for L in('L1','L2','L3'):
  s(f'Verein {L}','finances.balance',k=1000); s(f'Verein {L}','venue.loans#'); s(f'Verein {L}','fanBase'); s(f'Verein {L}','backer.mood')
  s(f'Verein {L}','board.confidence'); s(f'Spieler {L}','contract.salary',k=1000)
s('Verein L1','venue.operatorRent',k=1000); s('Verein L1','sponsors.deals[].bonuses[].threshold')
g=W[0][0]['extrem']['saisonende']['Verein L1']; print([p for p in g if 'loan' in p or 'oard' in p or 'onfid' in p or 'eupho' in p.lower()])
print(list(W[0][0]['extrem']['saisonende'].keys()))
