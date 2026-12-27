import sys,gzip,re,random; sys.path.insert(0,'/tmp/w')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
  from h import *
def build(k):
  A=[]
  for wi,D in enumerate(W[k]):
    for i,s in enumerate(D):
      cl={c['id']:c for c in s['clubs']}; sq={q['id']:q for q in s['squads']['clubs']}; la=s['levelAfter']
      g=defaultdict(list)
      for c in s['clubs']: g[c['lid']].append(c)
      rk={}
      for v in g.values():
        for j,c in enumerate(sorted(v,key=lambda c:c['rank'])): rk[c['id']]=(j+1,len(v))
      ms={lid:mean([sq[c['id']]['strength'] for c in v if c['id'] in sq and sq[c['id']]['strength']]) for lid,v in g.items()}
      mr={lid:mean([c['revenue'] for c in v]) for lid,v in g.items()}
      for m in s['money']:
        c=cl.get(m['id']); q=sq.get(m['id'])
        if not c or not q or not q['squad'] or not q['strength']: continue
        nl=la.get(m['id']) if isinstance(la,dict) else None
        A.append(dict(w=wi,i=i,id=m['id'],lv=c['lv'],lid=c['lid'],st=m['start']/m['revenue'],en=m['end']/m['revenue'],n=q['squad']['n'],F=q['squad']['F'],De=q['squad']['D'],G=q['squad']['G'],u23=q['squad']['u23'],imp=q['squad']['imp'],s=q['strength'],ds=q['strength']-ms[c['lid']],rel=c['revenue']/mr[c['lid']],pl=rk[c['id']][0],of=rk[c['id']][1],nl=nl,
          down=(nl is None or nl>c['lv']),up=(nl is not None and nl<c['lv']),champ=c['champion'],style=q['style'],trust=c.get('trustAfter'),post=c.get('post')))
  return A
def ci(X,g):
  cl=defaultdict(list)
  for r in X: cl[(r['w'],r['id'])].append(g(r))
  ks=list(cl); rnd=random.Random(1); v=[]
  for _ in range(1000):
    s=n=0
    for c in rnd.choices(ks,k=len(ks)): s+=sum(cl[c]); n+=len(cl[c])
    v.append(s/n)
  v.sort(); return f"{mean([g(r) for r in X]):.2f} [{v[25]:.2f};{v[974]:.2f}]"
GR=[('tief',lambda r:r['st']<-.08),('leicht',lambda r:-.08<=r['st']<0),('gesund',lambda r:r['st']>=0)]
ALL={k:[r for r in build(k)] for k in('l3','l2')}
if __name__=='__main__':
 print('levelAfter-Beispiel None?',Counter(r['nl'] is None for r in ALL['l3']))
 # Jugendspieler
 Y={}; val=[]
 for wi in range(4):
  w=json.load(gzip.open(f'/tmp/l3/detail/Basis-welt-{2026+wi}.json.gz'))
  for i,s in enumerate(w['saisons']):
    S=s['saison']; d0=min(r[0] for r in s['spielerstand']); geb={r[0]:(r[4],r[8]) for r in s['spieler']}
    n=0
    for r in s['spielerstand']:
      if r[0]==d0 and r[1].startswith(f'ps{S}-'):
        b=geb.get(r[1]); 
        if b is None or (S-int(b[0][:4])<=21 and (b[1] or 0)<=13000): Y.setdefault((wi,i,r[2]),[]).append(r[3]); n+=1
    f=W['l3'][wi][i]['squads']['world'].get('fill'); val.append((n,f and f['sep']))
 print('Pruefung erkannt/gezaehlt',val)
 for r in ALL['l3']: r['kids']=len(Y.get((r['w'],r['i'],r['id']),[])); r['kidq']=Y.get((r['w'],r['i'],r['id']),[])
 for k in('l3','l2'):
  R=[r for r in ALL[k] if r['i']>0]
  for lv in(1,2,3):
   for nm,f in GR:
    X=[r for r in R if r['lv']==lv and f(r)]
    if len(X)<3: print(k,lv,nm,len(X)); continue
    m=lambda g:round(mean([g(r) for r in X]),2)
    print(k,'L',lv,nm,'n',len(X),'Kader',m(lambda r:r['n']),'F/D/G',m(lambda r:r['F']),m(lambda r:r['De']),m(lambda r:r['G']),'Staerke',m(lambda r:r['s']),'ggLiga',ci(X,lambda r:r['ds']),'Umsatz/Liga',m(lambda r:r['rel']),'Platz',ci(X,lambda r:r['pl']),'von',m(lambda r:r['of']),'letzte3',m(lambda r:r['pl']>r['of']-3),'Abst',ci(X,lambda r:100*r['down']),'Aufst',ci(X,lambda r:100*r['up']),'U23',m(lambda r:r['u23']),('Jugend %.2f Anteil>0 %.2f >=5 %.2f'%(m(lambda r:r['kids']),m(lambda r:r['kids']>0),m(lambda r:r['kids']>=5)) if k=='l3' else ''))
