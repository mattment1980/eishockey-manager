import sys,gzip; sys.path.insert(0,'/tmp/w')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
  from h import *
G3={'millionaire':300,'multimillionaire':500,'billionaire':900}; SC={1:2.6,2:1,3:.45}
clamp=lambda x:max(0,min(100,x))
END={}
for y in range(4):
  w=json.load(gzip.open(f'/tmp/l3/detail/Basis-welt-{2026+y}-endwelt.json.gz')); w=w.get('world',w)
  for c in w['clubs']:
    if c['profile']=='patron': END[(y,c['id'])]=(bool(c['backer'].get('gone')),c['backer']['mood'],bool(c.get('matchplan')))
def hist(k,wi):
  h=defaultdict(list)
  for i,s in enumerate(W[k][wi]):
    cl={c['id']:c for c in s['clubs']}; sq={q['id']:q for q in s['squads']['clubs']}
    for m in s['money']:
      if m['id'] in cl: h[m['id']].append((i,m,cl[m['id']],sq.get(m['id'])))
  return h
def gone_from(v):
  m=60; g=None
  for i,mm,c,q in v:
    if g is None:
      m-=12*(c['patron']['asks'])
      if c['patron']['gone'] or m<20: g=i  # Ausstieg in dieser Saison
      T=c.get('trustAfter') if c.get('trustAfter') is not None else 40
      m=round(clamp(m+(T-60)/5+(60-m)*.2))
      if m<20 and g is None: g=i+1
  return g if g is not None else 99,m
ok=n=0; bad=[]
for wi in range(4):
  for cid,v in hist('l3',wi).items():
    if v[0][2].get('patron') and (wi,cid) in END and END[(wi,cid)][2]:
      g,m=gone_from(v); n+=1; hit=(g<=12)==END[(wi,cid)][0]; ok+=hit
      if not hit: bad.append((wi,cid,g,m,END[(wi,cid)]))
print('Rekonstruktion Ausstieg richtig',ok,'von',n,bad)
def runs(f):
  b=c=0
  for x in f: c=c+1 if x else 0; b=max(b,c)
  return b
def chain(k,ws,mode,show=False):
  o=Counter()
  for wi in ws:
    for cid,v in hist(k,wi).items():
      pat=v[0][2].get('patron'); g=gone_from(v)[0] if pat else -1
      acc=0; fl=[]
      for i,m,c,q in v:
        rev=m['revenue']
        if i>0:
          st0=m['start']; st=st0+acc; rel=0
          active=pat and i<g
          oldc=min(.34*max(0,-st0),.25*rev)
          if 'M' in mode and active and st<0: rel=min(-st,G3[pat['wealth']]*1000*SC[c['lv']]*.95)
          r=st+rel; sh=.5 if 'T' in mode else .34; newc=min(sh*max(0,-r),.25*rev)
          low=(m['lower'] or 0)
          if 'G' in mode and pat and not active: low=max(low,.043*rev)   # ohne Maezen: Rahmen eines vorsichtigen Vereins
          oldb=.34*max(0,(m['lower'] or 0)-st0) if st0>=0 else 0
          newb=.34*max(0,low-max(0,r)) if (r>=0 or 'R' in mode) else 0
          cut=(newc+newb)-(oldc+oldb)
          eff=cut*(.75 if cut>0 else 1)  # weniger Spielerbudget -> schlechterer Platz -> rund ein Viertel geht wieder verloren
          acc+=rel+eff
          if rel: o['zahl']+=1; o['T€']+=round(rel/1000)
          if st0<-.08*rev and pat: o['tief Start aktiv' if active else 'tief Start weg']+=1
          fl.append(m['end']+acc<-.08*rev)
      o['tief']+=sum(fl); r_=runs(fl); o['>=3']+=r_>=3; o['>=4']+=r_>=4
      if r_>=3 and show: print('   Rest:',wi+2026,cid,r_,'Maezen' if pat else v[-1][3] and v[-1][3]['style'], 'weg ab',g if pat else '')
  return dict(o)
for k,ws in (('l2',range(4)),('l2',range(4,8)),('l3',range(4))):
  print('==',k,list(ws))
  for mode in ('','M','G','R','GR','MGR','T','MT'): print(f'{mode or "ist":5}',chain(k,ws,mode,k=='l3' and mode in('MGR',)))
R=RR['l3']; sq={(wi,i,q['id']):q for wi,D in enumerate(W['l3']) for i,s in enumerate(D) for q in s['squads']['clubs']}
X=[r for r in R if r['start']<-.08*r['revenue']]
Y=[r for r in X if (q:=sq[(r['w'],r['i'],r['id'])]) and q.get('may') and q['may']['signed']>q['may']['players']]
print('gebunden>Budget',len(Y),Counter(r['style'] for r in Y),[ (r['w'],r['id'],r['i'],round(sq[(r['w'],r['i'],r['id'])]['may']['signed']/1000),round(sq[(r['w'],r['i'],r['id'])]['may']['players']/1000)) for r in Y])
sub=sum(r['end']<0 for r in X); print('tiefe Starts',len(X),'mit gutem Fortschritt',sum(r['end']-r['start']>=r['planEnd']-r['start'] for r in X), 'Median Schuld T€',sorted(-r['start'] for r in X)[len(X)//2])
pay=[]
for wi,cid in ((3,'c-kie'),(0,'c-rok'),(0,'c-erd'),(0,'c-gap')):
  v=hist('l3',wi)[cid]; print(cid,wi+2026,'weg ab Saison-Index',gone_from(v)[0],END.get((wi,cid)),'Minus-Starts',[i for i,m,c,q in v if m['start']<0],'Zuschuss',[round(m['ist']['subsidy']/1000) for i,m,c,q in v],[c.get('trustAfter') for i,m,c,q in v],v[0][2]['patron']['wealth'])
