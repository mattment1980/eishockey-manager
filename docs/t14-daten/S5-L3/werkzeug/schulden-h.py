import sys; sys.path.insert(0,'/tmp/w')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
  from f import *
for k,R in RR.items():
  sty={}
  for r in R: r['pat']=r['c'].get('patron')
  W0=W['l3' if k=='l3' else 'l2']
  st={(wi if True else 0,i,q['id']):q['style'] for wi,D in enumerate(W0) for i,s in enumerate(D) for q in s['squads']['clubs']}
  for r in R: r['style']=st.get((r['w'],r['i'],r['id']))
  alle=Counter(r['style'] for r in R); X=[r for r in R if r['start']<-.08*r['revenue']]; Y=[r for r in R if r['start']<-.03*r['revenue']]
  print(k,'alle',dict(alle),'tief',dict(Counter(r['style'] for r in X)),'<-3',dict(Counter(r['style'] for r in Y)))
  for s in ('patron','corporate','tradition','development','promoted'):
    Z=[r for r in Y if r['style']==s]
    if Z: print('  ',s,len(Z),'Ist',ci(Z,pc(lambda r:r['end']-r['start'])),'Soll',ci(Z,pc(lambda r:r['planEnd']-r['start'])),'lower %.1f'%mean([100*r['lower']/r['revenue'] for r in Z]),'Zuschuss %.1f'%mean([100*r['ist']['subsidy']/r['revenue'] for r in Z]), 'Grant>0 %.2f'%mean([bool(r['pat'] and r['pat']['grant']>0) for r in Z]),'asks %.2f'%mean([r['pat']['asks'] if r['pat'] else 0 for r in Z]),'gone %.2f'%mean([bool(r['pat'] and r['pat']['gone']) for r in Z]))
# Strecken in L3
for k in ('l2','l3'):
  for wi,D in enumerate(W[k][:4]):
    h=defaultdict(list)
    for i,s in enumerate(D):
      sq={q['id']:q for q in s['squads']['clubs']}
      for c in s['clubs']: h[c['id']].append((i,c,sq.get(c['id'])))
    for cid,v in h.items():
      best=cur=0
      for i,c,q in v: cur=cur+1 if c['balance']<-.08*c['revenue'] else 0; best=max(best,cur)
      if best>=3: print(k,2026+wi,cid,'Strecke',best,v[-1][2] and v[-1][2]['style'],'Stufen',[c['lead']['stage'] for i,c,q in v],'grant',[round((c['patron'] or {}).get('grant',0)/1000) for i,c,q in v] if any(c.get('patron') for i,c,q in v) else '', [ (c.get('patron') or {}).get('wealth') for i,c,q in v][-1], 'asks',[(c['patron'] or {}).get('asks',0) for i,c,q in v],'konto%',[round(100*c['balance']/c['revenue']) for i,c,q in v],'lv',[c['lv'] for i,c,q in v])
