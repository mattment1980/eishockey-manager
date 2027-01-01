import gzip,json,glob,re,collections as C,statistics as S,datetime as D
def pr(sp,q,f):
  B=lambda b:min(18,max(3,int((b+1e-9)/.5)*.5));x=min(18.25,max(3.25,q));b0=B(x-.25);b1=min(18,b0+.5);p0=sp.get(f'{b0:.1f}:{f}');p1=sp.get(f'{b1:.1f}:{f}')
  return p0 if b1==b0 or p1 is None else p0+(p1-p0)*min(1,max(0,(x-(b0+.25))/.5))
best={}
for f in sorted(glob.glob('/tmp/w/tr/w*.gz')):
  m=re.match(r'.*/w(\d+)-.*-(\d{4})-(\d\d)-(\d\d)\.json',f);w,y,a=m[1],int(m[2]),int(m[3]);best.setdefault((w,y),[]).append((abs(a-9) if a>=8 else 9-a+.5,f))
T={q:C.defaultdict(lambda:[0,0.0]) for q in(8,9,10,11,12)};n=0;sup=C.defaultdict(list)
for k,v in best.items():
  f=min(v)[1];w=json.load(gzip.open(f));w=w.get('world',w);mk=w['market'];sp=mk['salaryPrices'];n+=1
  for d in mk['recentDeals']:
    if d.get('f') not in('F:i:b','D:i:b') or d.get('v') is None:continue
    for q in T:
      if abs(d['q']-q)<=.5:
        r=d['v']/pr(sp,d['q'],d['f'])-1;c='Abgang ohne Angebot' if d.get('x') else 'über +5 %' if r>.05 else 'unter −5 %' if r<-.05 else 'am Preis';T[q][c][0]+=1;T[q][c][1]+=r
print('Weltjahre',n)
for q in T:
  N=sum(v[0] for v in T[q].values());print('Stärke',q,'je Jahr',round(N/n),'Summe %+.1f %%'%(100*sum(v[1] for v in T[q].values())/N),{c:f"{100*v[0]/N:.0f}% der Fälle, {100*v[1]/N:+.1f} Pkt" for c,v in T[q].items()})
