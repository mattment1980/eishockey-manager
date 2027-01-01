import json,sys,statistics as S,collections as C,math
R=[json.loads(l) for f in('a','b') for l in open(f'/tmp/w/s6{f}.jsonl')];V=['heute','juni','mai','mai80','w20','w40']
F=sorted({r['f'] for r in R if all(any(x['f']==r['f'] and x['v']==v for x in R) for v in V)});X={(r['f'],r['v']):r for r in R}
print('Sommer',len(F),'Pool',round(S.mean(X[f,'heute']['pool'] for f in F)),'entfernt',[round(S.mean(X[f,v]['cut'] for f in F)) for v in('w20','w40')])
def pa(sp,q,f):
  B=lambda b:min(18,max(3,int((b+1e-9)/.5)*.5));x=min(18.25,max(3.25,q));b0=B(x-.25);b1=min(18,b0+.5);p0=sp.get(f'{b0:.1f}:{f}');p1=sp.get(f'{b1:.1f}:{f}');return p0 if b1==b0 else p0+(p1-p0)*min(1,max(0,(x-(b0+.25))/.5))
def sig(r,q,c=None,ref=None):
  sp=ref['prices'];o=[]
  for d in r['rec']:
    if d.get('f') in('F:i:b','D:i:b') and abs(d['q']-q)<=.5:o.append((d['v']/pa(sp,d['q'],d['f'])-1,bool(d.get('x'))))
  return o
T={10:2.228}
def out(nm,fn,k=1,d=1):
  base=[fn(X[f,'heute']) for f in F];s=f"{nm:40} heute {S.mean(base)*k:.{d}f}"
  for v in V[1:]:
    D=[(fn(X[f,v])-b)*k for f,b in zip(F,base)];ci=2.228*S.stdev(D)/math.sqrt(len(D)) if len(D)>1 else 0
    s+=f" | {v} {S.mean(D):+.{d}f} ±{ci:.{d}f}"
  print(s)
for q in(8,9,10,11,12):
  # Abweichung am selben Maßstab (Preise 'heute' am Ende)
  m=lambda r,q=q:(lambda o:S.mean(x for x,_ in o))(sig(r,q,ref=X[r['f'],'heute']))
  out(f'Abweichung {q}, inkl. ohne Angebot (Pkt)',m,100)
  out(f'  davon ohne Angebot, Anteil %',lambda r:(lambda o:S.mean(y for _,y in o))(sig(r,q,ref=X[r['f'],'heute'])),100)
  out(f'  Abschlüsse+Abgänge Zahl',lambda r:len(sig(r,q,ref=X[r['f'],'heute'])))
  out(f'  Marktpreis Oktober {q} (Tsd)',lambda r:S.mean(r['p1'][str(q)]),.001,2)
for l in(1,2,3):out(f'Kaderstärke Liga {l}',lambda r:S.mean(c['str'] for c in r['clubs'] if c['lv']==l),1,2)
for l in(1,2,3):out(f'ungenutztes Budget Liga {l} %',lambda r:100*sum(c['players']-c['signed'] for c in r['clubs'] if c['lv']==l)/sum(c['players'] for c in r['clubs'] if c['lv']==l))
for l in(1,2,3):out(f'Kadergröße Liga {l}',lambda r:S.mean(len(c['n']) for c in r['clubs'] if c['lv']==l),1,2)
thin=lambda n:any(n.count(p)<k for p,k in(('C',4),('LW',4),('RW',4),('LD',3),('RD',3)))
out('Vereine mit dünner Position %',lambda r:100*S.mean(thin(c['n']) for c in r['clubs']))
out('Notkäufe (B) ab 1.7. Gebote',lambda r:sum(o['must'] for o in r['offers']))
M=lambda a,b,q=None:(lambda r:sum(a<=o['d'][5:]<=b and (q is None or abs(o['q']-q)<=.5) for o in r['offers']))
for q in(9,10):
  out(f'Gebote Mai/Juni Stärke {q}',M('05-01','06-30',q));out(f'Gebote Juli Stärke {q}',M('07-01','07-31',q))
  out(f'Abschlüsse >1 Bieter {q} %',lambda r:100*S.mean(d['n']>1 for d in r['deals'] if abs(d['q']-q)<=.5))
out('Abschlüsse über 2× ',lambda r:sum(d['r']>2 for d in r['deals']))
