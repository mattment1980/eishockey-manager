from lade import *
pct=lambda a,b:round(100*a/b,1) if b else None
# S7
for l in(1,2,3):
  print('Fans L',l,[round(st.mean(r['c']['fans'] for r in R if r['i']==i and r['lv']==l),1) for i in range(12)],'fill',[round(100*st.mean(r['c']['fill'] for r in R if r['i']==i and r['lv']==l)) for i in range(12)])
print('je Welt Fans 1->12',{(w,l):round(st.mean(r['c']['fans'] for r in R if r['w']==w and r['i']==11 and r['lv']==l)-st.mean(r['c']['fans'] for r in R if r['w']==w and r['i']==0 and r['lv']==l),1) for w in W for l in(1,2,3)})
# Aufsteiger/Absteiger
Up=[r for r in R if r['i']>=1 and r['prev'] and r['prev']['lv']>r['lv']]; Dn=[r for r in R if r['i']>=1 and r['prev'] and r['prev']['lv']<r['lv']]
pl=lambda r:sum(r['m']['plan'].values()); it=lambda r:sum(r['m']['ist'].values())
for n,U in(('Auf',Up),('Ab',Dn)):
 for l in(1,2,3):
  x=[r for r in U if r['lv']==l and r['m']['plan'] and not r['open']]
  if not x: continue
  f=lambda k:(round(st.mean(r['m']['ist'][k]-r['m']['plan'][k] for r in x)/1e3),pct(sum(r['m']['ist'][k]-r['m']['plan'][k] for r in x),sum(r['m']['plan'][k] for r in x)))
  print(n,l,'n',len(x),'Zuschauer',f('matchday'),'Sponsoren',f('sponsors'),'Spieler',f('players'),'gesamt T€',round(st.mean(it(r)-pl(r) for r in x)/1e3),'Plan/Ist Mittel %',round(st.mean(100*pl(r)/r['rev'] for r in x),1),round(st.mean(100*it(r)/r['rev'] for r in x),1),'Median Ist',round(med([100*it(r)/r['rev'] for r in x]),1),'Stufe2',sum(r['ge2']>0 for r in x),'Start%',round(med([100*r['start']/r['rev'] for r in x]),1))
  A=[r for r in x if r['m']['exp']]; print('   Aktionen gg Plan % Umsatz',pct(sum(r['m']['extra']['act']-r['m']['exp']['act'] for r in A),sum(r['rev'] for r in A)),'Playoffs',round(st.mean(r['m']['src']['playoffs']-r['m']['exp']['po'] for r in A)/1e3))
rest=[r for r in X if r['m']['plan'] and r not in Up and r not in Dn]
print('übrige Zuschauer gg Plan %',L(lambda x:pct(sum(r['m']['ist']['matchday']-r['m']['plan']['matchday'] for r in x),sum(r['m']['plan']['matchday'] for r in x)),rest))
print('Absteiger L3 nach Start',[(k,len(x),sum(r['ge2']>0 for r in x)) for k,x in(('minus',[r for r in Dn if r['lv']==3 and not r['open'] and r['start']<0]),('zwischen',[r for r in Dn if r['lv']==3 and not r['open'] and 0<=r['start']<r['lower']]),('drüber',[r for r in Dn if r['lv']==3 and not r['open'] and r['start']>=max(0,r['lower'])]))])
# A47
for l in(1,):
  J=defaultdict(list)
  for r in Up:
    if r['lv']!=1: continue
    y=r;n=1
    while y and y['lv']==1:
      a=st.mean(z['rev'] for z in R if z['w']==y['w'] and z['i']==y['i'] and z['lv']==1); J[n].append(100*y['rev']/a); y=y['next'];n+=1
  print('A47',{k:(round(med(v)),len(v),round(min(v)),round(max(v))) for k,v in J.items() if k<6})
# A21
T=defaultdict(lambda:[0,0]);
O=defaultdict(list)
for w in W:
  for i,s in enumerate(D[w]):
    for o in s['venueOrders']:
      if o['key'].startswith('block:'): O[(w,o['id'])].append((i,o['funding']))
print('Blöcke',sum(len(v) for v in O.values()),{f:sum(y[1]==f for v in O.values() for y in v) for f in('loan','cash','operator')}, 'je Welt+Saison',round(sum(len(v) for v in O.values())/48,2))
for thr in(.5,):
 T=defaultdict(lambda:[0,0])
 for r in R:
  p=r['prev']
  if not p or not r['c'] or r['i']>8 or r['c']['venue']['own']=='operator': continue
  if p['c']['venue']['soldOut']>thr and r['c']['venue']['soldOut']>thr:
    sit=(r['q'].get('may')or{}).get('situation') if r['q'] else None
    T[sit][1]+=1; T[sit][0]+=any(r['i']<=a<=r['i']+2 for a,f in O[(r['w'],r['id'])])
 print('A21 soldOut>',thr,dict(T))
sit=defaultdict(int)
for r in X:
  if r['q'] and r['q'].get('may'): sit[(r['q']['may']['situation'])]+=1
print(sit)
