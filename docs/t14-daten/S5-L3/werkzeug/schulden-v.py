import sys; sys.path.insert(0,'/tmp/w')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): exec(open('/tmp/w/t.py').read())
MM={(k,wi,i,m['id']):m for k in('l3','l2') for wi,D in enumerate(W[k]) for i,s in enumerate(D) for m in s['money']}
CC={(k,wi,i,c['id']):c for k in('l3','l2') for wi,D in enumerate(W[k]) for i,s in enumerate(D) for c in s['clubs']}
QQ={(k,wi,i,c['id']):c for k in('l3','l2') for wi,D in enumerate(W[k]) for i,s in enumerate(D) for c in s['squads']['clubs']}
for k in('l3','l2'):
  A=ALL[k]; ix={(r['w'],r['id'],r['i']):r for r in A}
  # Schicksal nach Liga des ersten tiefen Jahres
  seen=set(); o=defaultdict(Counter)
  for r in sorted(A,key=lambda r:r['i']):
    if r['en']<-.08 and r['i']>=1 and (r['w'],r['id']) not in seen:
      seen.add((r['w'],r['id']))
      if r['i']<=8:
        x=ix.get((r['w'],r['id'],r['i']+3)); o[r['lv']]['raus' if not x else 'tief' if x['en']<-.08 else 'erholt']+=1
  print(k,'nach 3 J. je Liga des ersten tiefen Jahres',{a:dict(b) for a,b in sorted(o.items())})
  R=[r for r in A if r['i']>0 and r['lv']==3]
  crash=[r for r in R if r['ds']<-.8]; 
  print(k,'Liga3 Staerke >0,8 unter Schnitt n',len(crash),'Vereine',len({(r['w'],r['id']) for r in crash}),{nm:sum(f(r) for r in crash) for nm,f in GR},'je Welt+Saison %.2f'%(len(crash)/(11*len(W[k]))),'raus %.0f%%'%(100*mean([r['down'] for r in crash])))
  vor=Counter()
  cs={}
  for r in sorted(crash,key=lambda r:r['i']): cs.setdefault((r['w'],r['id']),r)
  for (w_,c_),r in cs.items():
    prev=[ix.get((w_,c_,r['i']-d)) for d in(1,2,3)]; vor['Abstieg aus L2 in den letzten 3 J.' if any(p and p['lv']<3 for p in prev) else 'Neuling' if not prev[0] else 'schon in L3']+=1
    if k=='l3': print('  ',w_+2026,c_,r['style'],'Saison',r['i'],'ds %.1f'%r['ds'],'Start %.0f%%'%(100*r['st']),'kids',r.get('kids'),'Vorjahre',[(p['lv'],p['s'],round(100*p['en'])) if p else None for p in prev])
  print('  Herkunft',dict(vor))
  # Kostenstruktur Liga 3
  def struct(X,nm):
    if len(X)<3: return
    def g(f): return round(100*mean([f(MM[(k,r['w'],r['i'],r['id'])],CC[(k,r['w'],r['i'],r['id'])])/MM[(k,r['w'],r['i'],r['id'])]['revenue'] for r in X]),1)
    print('  ',nm,'n',len(X),'Umsatz T€ %.0f'%mean([MM[(k,r['w'],r['i'],r['id'])]['revenue']/1000 for r in X]),{p:g(lambda m,c,p=p:m['ist'][p]) for p in ('matchday','sponsors','players','staff','other','fees')},'davon Halle/Rate',g(lambda m,c:(c['venue']['rates'] if c['venue'] else 0)),'Unterhalt',g(lambda m,c:(c['venue']['upkeep'] if c['venue'] else 0)),'Nachwuchs',g(lambda m,c:(c['biz']['items']['youth'] if c['biz'] else 0)),'Kapazitaet %.0f'%mean([CC[(k,r['w'],r['i'],r['id'])]['venue']['cap'] for r in X if CC[(k,r['w'],r['i'],r['id'])]['venue']]))
  struct([r for r in R if r['st']>=0],'gesund'); struct([r for r in R if r['st']<-.08],'tief'); struct([r for r in crash if r['st']<0],'Absturz im Minus'); struct([r for r in crash if r['st']>=0],'schwach, Konto Plus')
  fr=[r for r in R if (p:=ix.get((r['w'],r['id'],r['i']-1))) and p['lv']==2]; struct(fr,'Absteiger 1. Jahr')
  for nm,f in (('Start>=5%',lambda r:r['st']>=.05),('0..5',lambda r:0<=r['st']<.05),('<0',lambda r:r['st']<0)):
    Z=[r for r in fr if f(r)]
    if Z: print('     Absteiger',nm,len(Z),'ggLiga %.2f'%mean([r['ds'] for r in Z]),'Platz14 %.1f'%mean([14*r['pl']/r['of'] for r in Z]),'Durchgereicht %.0f%%'%(100*mean([r['down'] for r in Z])),'kids %.1f'%mean([r.get('kids',0) for r in Z]),'Ende<-8 %.0f%%'%(100*mean([r['en']<-.08 for r in Z])))
