import sys; sys.path.insert(0,'/tmp/w')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): exec(open('/tmp/w/k1.py').read())
G=['survival','prePlayoffs','quarterfinal','semifinal','title']; mid=[12.5,9.5,7,4,1.5]
for k in('l3','l2'):
  A=ALL[k]; ix={(r['w'],r['id'],r['i']):r for r in A}
  M=lambda r:MM[(k,r['w'],r['i'],r['id'])]; C=lambda r:CC[(k,r['w'],r['i'],r['id'])]; Q=lambda r:QQ[(k,r['w'],r['i'],r['id'])]
  g=defaultdict(list)
  for r in A: g[(r['w'],r['i'],r['lid'])].append(r)
  for v in g.values():
    for j,r in enumerate(sorted(v,key=lambda r:-r['s'])): r['sr']=14*(j+1)/len(v)
  R=[r for r in A if r['i']>0 and r['lv']==3 and M(r)['plan'] and not M(r)['open']]
  N=[r for r in R if not any((p:=ix.get((r['w'],r['id'],r['i']-d))) and p['lv']<3 for d in(1,2,3,4))]
  pi=lambda r:sum(max(0,M(r)['plan'][p]) for p in('matchday','sponsors','media','youthFund','venue','mediaOwn'))
  for nm,lo,hi in (('Plan <1,5',0,1.5e6),('1,5-1,75',1.5e6,1.75e6),('1,75-2,2',1.75e6,2.2e6),('>2,2',2.2e6,9e9)):
    X=[r for r in N if lo<=pi(r)<hi]
    if len(X)<8: continue
    u=lambda g:ci(X,lambda r:100*g(r)/M(r)['revenue'])
    po=lambda r:M(r)['src']['playoffs']-M(r)['exp']['po']; md=lambda r:M(r)['ist']['matchday']-M(r)['plan']['matchday']
    print(k,nm,'n',len(X),'geplant',u(lambda r:M(r)['planEnd']-M(r)['start']),'ist',u(lambda r:M(r)['end']-M(r)['start']),'Zuschauer',u(md),'davon Playoffs',u(po),'Rest',u(lambda r:md(r)-po(r)),'Spieler gespart',u(lambda r:M(r)['ist']['players']-M(r)['plan']['players']),'uebrige',u(lambda r:M(r)['ist']['other']-M(r)['plan']['other']),'Platz-Zielplatz %.1f'%mean([14*r['pl']/r['of']-mid[Q(r)['final'] if Q(r)['final'] is not None else 1] for r in X]),'Staerkerang %.1f Platz %.1f'%(mean([r['sr'] for r in X]),mean([14*r['pl']/r['of'] for r in X])))
  # chronisch: kleine Vereine, die tief enden; Schicksal
  sm=lambda r:pi(r)<1.75e6
  by=defaultdict(list)
  for r in N:
    if sm(r): by[(r['w'],r['id'])].append(r)
  end=Counter(); 
  for key,v in by.items():
    e='nie im Minus' if all(r['en']>=0 for r in v) else 'mal leicht im Minus' if all(r['en']>=-.08 for r in v) else 'tief'
    end[e]+=1
  print(k,'kleine Vereine (Plan <1,75 Mio)',len(by),dict(end)) 
  for key,v in by.items():
    if any(r['en']<-.08 for r in v):
      w_,c_=key; print('   ',w_+2026,c_,[(r['i'],'%d/%d'%(r['pl'],r['of']),r['s'],round(M(r)['revenue']/1000),round(100*r['en']),'kids%d'%r.get('kids',0)) for i in range(12) if (r:=ix.get((w_,c_,i)))])
  # Verschleiss: Ergebnis vs Lebensjahre
  X=[r for r in N if sm(r)]
  print('  Ergebnis T€ je Saison Quartile',sorted(round((M(r)['end']-M(r)['start'])/1000) for r in X)[len(X)//10::len(X)//5])
  for a,b in ((0,.02),(.02,.08),(.08,.2),(.2,9)):
    Y=[r for r in X if a<=r['st']<b]; print('   Startkonto %.0f-%.0f%%'%(100*a,100*b),len(Y),'geplant %.1f'%(100*mean([(M(r)['planEnd']-M(r)['start'])/M(r)['revenue'] for r in Y])),'ist %.1f'%(100*mean([r['en']-r['st'] for r in Y])),'lower %.1f'%(100*mean([M(r)['lower']/M(r)['revenue'] for r in Y])))
