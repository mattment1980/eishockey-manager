import sys; sys.path.insert(0,'/tmp/w')
import io,contextlib
src=open('/tmp/w/r.py').read().replace("if __name__=='__main__':","if True:")
with contextlib.redirect_stdout(io.StringIO()): exec(src)
for k in('l3','l2'):
  A=ALL[k]; 
  for r in A: r['pyr']={1:0,2:14,3:28}[r['lv']]+(r['pl'] if r['lv']<3 else 2*r['pl']-.5)
  ix={(r['w'],r['id'],r['i']):r for r in A}; T=12
  pr=lambda X,nm: print(k,nm,'n',len(X),'Abst %s'%ci(X,lambda r:100*r['down']),'Aufst %s'%ci(X,lambda r:100*r['up']),'Platz/Liga14 %s'%ci(X,lambda r:14*r['pl']/r['of']),'Playoffraenge(<=8) %.2f'%mean([r['pl']<=8 for r in X]),'Meister/1. %d'%sum(r['pl']==1 for r in X),'Raus aus 3 Ligen %d'%sum(r['nl'] is None or r['nl']>3 for r in X))
  R=[r for r in A if r['i']>0]
  for nm,f in GR: pr([r for r in R if f(r)],nm)
  # gematchte Kontrolle: gleiche Liga, Saison, Staerke, gesund
  for nm,f in GR[:2]:
    X=[r for r in R if f(r)]; C=[]
    for r in X:
      c=sorted([q for q in R if (q['w'],q['i'],q['lid'])==(r['w'],r['i'],r['lid']) and q['st']>=0 and q['id']!=r['id']],key=lambda q:abs(q['s']-r['s']))[:3]; C+=c
    pr(C,'  Kontrolle gleiche Staerke zu '+nm)
  # Kohorte: erstes tiefes Saisonende
  seen=set(); ev=[]
  for r in sorted(A,key=lambda r:r['i']):
    if r['en']<-.08 and r['i']>=1 and (r['w'],r['id']) not in seen: seen.add((r['w'],r['id'])); ev.append(r)
  print(k,'erstmals tief',len(ev))
  def line(sel,nm):
   for d in range(-2,6):
    E=[(e,ix.get((e['w'],e['id'],e['i']+d))) for e in sel if 0<=e['i']+d<T]; X=[x for e,x in E if x]
    if len(X)<5: continue
    print('  ',nm,'Jahr %+d'%d,'n',len(X),'weg aus Spielbetrieb',len(E)-len(X),'Konto%% %.0f'%(100*mean([x['en'] for x in X])),'Liga %.2f'%mean([x['lv'] for x in X]),'Pyramide %.1f'%mean([x['pyr'] for x in X]),'Staerke %.2f'%mean([x['s'] for x in X]),'ggLiga %.2f'%mean([x['ds'] for x in X]),'Platz14 %.1f'%mean([14*x['pl']/x['of'] for x in X]),'Kader %.1f'%mean([x['n'] for x in X]),'Jugend %.1f'%mean([x.get('kids',0) for x in X]))
  line(ev,'alle'); base=[e for e in ev if e['i']<=8]; line(base,'nur mit >=3 Folgejahren')
  # Drei Jahre danach
  o=Counter()
  for e in base:
    x=ix.get((e['w'],e['id'],e['i']+3))
    if not x: o['ausgeschieden (Regionalliga)']+=1
    else: o['Konto '+('tief' if x['en']<-.08 else 'leicht Minus' if x['en']<0 else 'Plus')]+=1; o['Liga '+('gleich' if x['lv']==e['lv'] else 'tiefer' if x['lv']>e['lv'] else 'hoeher')]+=1
  print('  nach 3 Jahren',len(base),dict(o))
  # Vergleich: gleiche Rechnung gesunde Vereine
  H=[r for r in A if 1<=r['i']<=8 and r['en']>=0]; q=Counter()
  for e in H:
    x=ix.get((e['w'],e['id'],e['i']+3)); q['raus' if not x else 'gleich' if x['lv']==e['lv'] else 'tiefer' if x['lv']>e['lv'] else 'hoeher']+=1
  print('  gesund nach 3 J',{a:round(100*b/len(H)) for a,b in q.items()})
  if k=='l3':
   for wi,cid in ((3,'c-kie'),(0,'c-rok'),(0,'c-erd'),(0,'c-tue'),(2,'c-cri'),(1,'c-fue'),(3,'c-emd'),(1,'c-bon')):
    print(cid,wi+2026,[(f"L{r['lv']} {r['pl']}/{r['of']}",r['s'],r['n'],r.get('kids'),round(100*r['en'])) for i in range(T) if (r:=ix.get((wi,cid,i)))])
