import sys,math,statistics as S,collections as C;sys.path.insert(0,'/tmp/w')
from korr import RUN,price,corr,bands,slope,P
STEP=1-(1-.5)**(1/12)
def curves(r):return {m['m']:m['base'] for s in r['data'] for m in s['market'].get('months',[])}
def nextm(m,k=1):
  y,a=map(int,m.split('-'));a+=k-1;return f"{y+a//12}-{a%12+1:02d}"
def model(r,q):
  cu=curves(r);ms=sorted(cu);out=C.defaultdict(lambda:C.Counter())
  D=C.defaultdict(list)
  for s in r['data']:
    for d in s['squads']['deals']:
      if d['imp'] or d['g'] not in 'FD' or not 23<=d['age']<=30 or not d['ratio'] or d['auto'] or abs(d['q']-q)>.5:continue
      D[d['g']].append(d)
  first=r['data'][0]['season']
  for g in 'FD':
    f=g+':i:b';k=P.index(q)
    for m in ms:
      y,a=map(int,m.split('-'));se=y if a<10 else y+1  # Sept-Jahr
      pm=nextm(m,-1)
      if pm not in cu:continue
      cur=cu[pm][f][k];lo=nextm(m,-12)
      N=[d for d in D[g] if lo<=d['date'][:7]<m]
      if not N:continue
      dv=[]
      for d in N:
        dm=d['date'][:7];b=cu.get(dm) or cu.get(nextm(dm,1))
        if not b:continue
        dv.append((d['ratio']*b[f][k]/cur-1,d))
      if not dv:continue
      n=len(dv)
      out[se]['modell']+=STEP*sum(v for v,_ in dv)/n/2
      out[se]['hoch']+=STEP*sum(v for v,d in dv if d['ratio']>1.05)/n/2
      out[se]['tief']+=STEP*sum(v for v,d in dv if d['ratio']<.95)/n/2
      out[se]['echt']+=math.log(cu[m][f][k]/cur)/2
      out[se]['m']+=1
  return out
X={}
for q in(9,10):
  print('## Stärke',q,'% je Jahr, Sept S5 → Sept S12')
  for n,R in RUN.items():
    A=[];rows=[]
    for r in R:
      o=model(r,q);X[n,r['seed'],q]=o
      for i in range(2,12):
        z=o.get(r['data'][i]['season'])
        if z and z['m']>=22:rows.append((n,r['seed'],i,z))
    L=[z for _,_,i,z in rows if i>=5];g=lambda k:100*S.mean(z[k] for z in L)
    print(f"  {n:7} echt {g('echt'):+.2f} | aus Abschlüssen {g('modell'):+.2f} (über Preis {g('hoch'):+.2f}, unter Preis {g('tief'):+.2f}) | Rest (Abgänge ohne Angebot, Nachbarstärken) {g('echt')-g('modell'):+.2f} | r Modell/echt {corr([z['modell'] for *_,z in rows],[z['echt'] for *_,z in rows]):.2f} n={len(rows)}")
  al=[(n,s,i) for n in RUN for r in RUN[n] for s in[r['seed']] for i in range(2,12) if X[n,s,q].get(r['data'][i]['season'],{}).get('m',0)>=22]
  R0={(n,r['seed']):r for n in RUN for r in RUN[n]}
  e=[];mo=[];hi=[];lo=[];b=[];b2=[];go=[];key=[]
  for n,s,i in al:
    r=R0[n,s];z=X[n,s,q][r['data'][i]['season']];e.append(z['echt']);mo.append(z['modell']);hi.append(z['hoch']);lo.append(z['tief']);b.append(bands(r,i,'9–10'));go.append((r['data'][i]['market'].get('gone')or{}).get(str(q),0));key.append((n,s))
    bu=r['data'][i]['market']['budget'];b2.append(bands(r,i,'9–10')/math.log(0.5*bu['2']*14+bu['3']*26))
  def within(v):
    M=C.defaultdict(list)
    for k,x in zip(key,v):M[k].append(x)
    return [x-S.mean(M[k]) for k,x in zip(key,v)]
  for t,f in(('alle',lambda v:v),('innerhalb der Welten',within)):
    print('  ',t,'n',len(e),*(f"{a}: {corr(f(x),f(e)):+.2f}" for a,x in(('Modell',mo),('über Preis',hi),('unter Preis',lo),('Abgänge',go),('Bestand',b))),'| Bestand→unter Preis %.2f, Bestand→über Preis %.2f, Bestand→Abgänge %.2f'%(corr(f(b),f(lo)),corr(f(b),f(hi)),corr(f(b),f(go))))
  W=('2026','2027')
print('\ngleiche vier Welten l2 gegen l3, Stärke 9');
for n in('l2','l3'):
  L=[X[n,s,9][r['data'][i]['season']] for r in RUN[n] for s in[r['seed']] if s<2030 for i in range(5,12)]
  print(n,{k:round(100*S.mean(z[k] for z in L),2) for k in('echt','modell','hoch','tief')})
