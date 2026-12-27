import sys; sys.path.insert(0,'/tmp/w')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): exec(open('/tmp/w/v.py').read())
P2=['matchday','sponsors','media','youthFund','players','fees','staff','bonus','other']
for k in('l3','l2'):
  A=ALL[k]; ix={(r['w'],r['id'],r['i']):r for r in A}
  M=lambda r:MM[(k,r['w'],r['i'],r['id'])]; C=lambda r:CC[(k,r['w'],r['i'],r['id'])]
  R=[r for r in A if r['i']>0 and r['lv']==3 and M(r)['plan'] and not M(r)['open']]
  # ohne Absteiger der letzten 4 Jahre
  N=[r for r in R if not any((p:=ix.get((r['w'],r['id'],r['i']-d))) and p['lv']<3 for d in(1,2,3,4))]
  for nm,lo,hi in (('<1,5 Mio',0,1.5e6),('1,5-2',1.5e6,2e6),('2-3',2e6,3e6),('>3',3e6,9e9)):
    X=[r for r in N if lo<=M(r)['revenue']<hi]
    if len(X)<5: continue
    u=lambda g:round(100*mean([g(r)/M(r)['revenue'] for r in X]),1)
    nx=[(r,n) for r in X if (n:=ix.get((r['w'],r['id'],r['i']+1))) and n['lv']==3]
    print(k,nm,'n',len(X),'Vereine',len({(r['w'],r['id']) for r in X}),'Konto Start %.1f'%u(lambda r:M(r)['start']),'geplant',u(lambda r:M(r)['planEnd']-M(r)['start']),'ist',u(lambda r:M(r)['end']-M(r)['start']),'Abw',{p:u(lambda r:M(r)['ist'][p]-M(r)['plan'][p]) for p in P2},'Playoff',u(lambda r:M(r)['src']['playoffs']-M(r)['exp']['po']),'Umsatz Folgejahr %.1f%%'%(100*mean([MM[(k,n['w'],n['i'],n['id'])]['revenue']/M(r)['revenue']-1 for r,n in nx])),'Fans Folgejahr %.1f'%mean([CC[(k,n['w'],n['i'],n['id'])]['fans']-C(r)['fans'] for r,n in nx]),'Platz14 %.1f'%mean([14*r['pl']/r['of'] for r in X]),'ggLiga %.2f'%mean([r['ds'] for r in X]),'tief %.1f%%'%(100*mean([r['en']<-.08 for r in X])),'minus %.0f%%'%(100*mean([r['en']<0 for r in X])))
  # Kostenstruktur in % Umsatz
    print('     Struktur',{p:u(lambda r:M(r)['ist'][p]) for p in('matchday','sponsors','media','players','staff','other')},'fans %.0f'%mean([C(r)['fans'] for r in X]),'Auslastung %.2f'%mean([C(r)['fill'] or 0 for r in X]))
  # Weg der Vereine nach Jahren in Liga 3 ohne L2: Neulinge
  tr=defaultdict(list)
  for (w_,c_) in {(r['w'],r['id']) for r in A}:
    v=sorted([r for r in A if (r['w'],r['id'])==(w_,c_)],key=lambda r:r['i'])
    if any(r['lv']<3 for r in v): continue
    f0=v[0]['i']
    for r in v:
      if k and not M(r)['open'] and M(r)['revenue']<2e6: tr[('Neuling' if f0>0 else 'Start',r['i']-f0)].append(r)
  for typ in('Neuling','Start'):
    print('  Verlauf',typ,[(j,len(tr[(typ,j)]),'Konto%% %.0f'%(100*mean([r['en'] for r in tr[(typ,j)]])),'Ums %.0f'%mean([M(r)['revenue']/1000 for r in tr[(typ,j)]]),'St %.1f'%mean([r['s'] for r in tr[(typ,j)]])) for j in range(0,11,1) if tr[(typ,j)]])
