import sys,gzip; sys.path.insert(0,'/tmp/w')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): exec(open('/tmp/w/sp0.py').read())
PO={}
for wi in range(4):
  w=json.load(gzip.open(f'/tmp/l3/detail/Basis-welt-{2026+wi}.json.gz'))
  for i,s in enumerate(w['saisons']):
    d=defaultdict(set)
    for g in s['spiel']:
      if g[2]=='playoffs': d[g[3]].add(g[4]); d[g[4]].add(g[3])
    if wi==0 and i==1: print(Counter(g[2] for g in s['spiel']))
    for c,o in d.items(): PO[(wi,i,c)]=len(o)
T=[0.3,0.19,0.12,0.09,0.07,0.06,0.05,0.04,0.03,0.02,0.02,0.01];F=[0.46,0.36,0.24,0.21,0.18,0.14,0.11,0.09,0.08,0.05,0.05,0.02,0.01]
S6=[0.9,0.8,0.75,0.65,0.6,0.55,0.5,0.4,0.3,0.25,0.15,0.1,0.05,0.05];P8=[0.95,0.9,0.85,0.85,0.75,0.7,0.65,0.6,0.5,0.4,0.35,0.25,0.2,0.1]
R={4:(0,2),3:(2,5),2:(5,8),1:(8,11),0:(11,99)}
gc=lambda t,g:mean(t[R[g][0]:R[g][1]])
# Bonussummen je Ziel und Art aus den Endwelten (alle 4)
AM=defaultdict(lambda:defaultdict(float)); N=Counter(); G=['survival','prePlayoffs','quarterfinal','semifinal','title']
for y in range(2026,2030):
  w=json.load(gzip.open(f'/tmp/l3/detail/Basis-welt-{y}-endwelt.json.gz')); w=w.get('world',w); lvl={l['id']:l['level'] for l in w['leagues']}
  for c in w['clubs']:
    if not c.get('matchplan') or not c.get('seasonGoal'): continue
    k_=(lvl[c['leagueId']],G.index(c['seasonGoal'])); N[k_]+=1
    for d in c['sponsors']['deals']:
      if d['untilSeason']>=w['season']:
        for b in d['bonuses']: AM[k_][b['kind']]+=b['amount']
k='l3'
A=[r for r in ALL[k] if r['i']>0]
for lv in(1,2,3):
  tp=ti=0; det=Counter(); 
  for g in range(5):
    X=[r for r in A if r['lv']==lv and QQ[(k,r['w'],r['i'],r['id'])]['final']==g]; e=1 if lv==3 else 0
    n=lambda z:mean([PO.get((r['w'],r['i'],r['id']),0)>=z+e for r in X])
    act={'playoffs':n(1),'semifinal':n(2),'title':mean([bool(r['champ']) for r in X]),'top6':mean([r['pl']<=6 for r in X])}
    o8,o2=gc(P8,g),gc(F,g); o4=(o8*o2)**.5
    pl={'playoffs':o4 if e else o8,'semifinal':o2 if e else o4,'title':gc(T,g)/(1+e),'top6':gc(S6,g)}
    print('L',lv,'Ziel',g,'plan',{a:round(100*b) for a,b in pl.items()},'ist',{a:round(100*b) for a,b in act.items()},'Finale plan/ist',round(100*o2/(1+e)),round(100*n(3)))
    for a in act: tp+=AM[(lv,g)][a]*pl[a]; ti+=AM[(lv,g)][a]*act[a]; det[a+' plan']+=AM[(lv,g)][a]*pl[a]/1e3; det[a+' ist']+=AM[(lv,g)][a]*act[a]/1e3
  print('  => Erfolgsboni geplant/mit Ist-Haeufigkeit %.2f'%(tp/ti),{a:round(b) for a,b in det.items()})
