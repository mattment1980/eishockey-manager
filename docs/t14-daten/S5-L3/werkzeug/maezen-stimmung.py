import sys; sys.path.insert(0,'/tmp/w')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): exec(open('/tmp/w/n2.py').read())
def go(k,ws,cost):
  o=Counter(); streak=Counter()
  for wi in ws:
    for cid,v in hist(k,wi).items():
      if not v[0][2].get('patron'): continue
      m=60; acc=0; gone=False; fl=0; st_=0; o['vereine']+=1
      for i,mm,c,q in v:
        if i==0: 
          T=c.get('trustAfter'); T=40 if T is None else T; m=.8*m+.2*T; continue
        s0=mm['start']; s=s0+acc; rel=0; mx=G3[c['patron']['wealth']]*1000*SC[c['lv']]*(.75+m/200)
        if s<0 and not gone:
          rel=min(-s,mx); o['zahlungen']+=1; o['T']+=rel/1000; st_+=1
          if cost: m-=3+9*rel/mx
        else:
          if st_: streak[st_]+=1
          st_=0
        r=s+rel; cut=.34*max(0,-r)-.34*max(0,-s0); acc+=rel+cut*(.75 if cut>0 else 1)
        o['tief']+=mm['end']+acc<-.08*mm['revenue']
        T=c.get('trustAfter'); T=40 if T is None else T; m=.8*m+.2*T
        if m<20 and not gone: gone=True; o['ausstieg']+=1
      if st_: streak[st_]+=1
  return {a:round(b) for a,b in o.items()},dict(sorted(streak.items()))
for k,ws in (('l3',range(4)),('l2',range(8))):
  for c in (0,1): print(k,'mit Stimmungskosten' if c else 'kostenlos',go(k,ws,c))
for T in (50,25):
  for c in (0,12):
    m=60; s=[]
    for _ in range(8): m=.8*m+.2*T-c; s.append(round(m))
    print('Vertrauen',T,'jedes Jahr Kosten',c,s)
