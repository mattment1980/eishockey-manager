import sys,math,statistics as S,collections as C
exec(open('/tmp/w/korr.py').read().split("if __name__")[0])
STEP=1-.5**(1/12)
def curves(r):return {m['m']:m['base'] for s in r['data'] for m in s['market'].get('months',[])}
def nm(m,k=1):
  y,a=map(int,m.split('-'));a+=k-1;return f"{y+a//12}-{a%12+1:02d}"
def ctr(v,k):
  M=C.defaultdict(list)
  for a,x in zip(k,v):M[a].append(x)
  return [x-S.mean(M[a]) for a,x in zip(k,v)]
CAT={'Winter über Preis (Okt–Apr)':lambda d:d['date'][5:7] in('10','11','12','01','02','03','04') and d['ratio']>1.02,'Sommer unter Preis (Mai–Aug)':lambda d:d['date'][5:7] in('05','06','07','08') and d['ratio']<.98,'Saison unter Preis (Sep–Apr)':lambda d:d['date'][5:7] not in('05','06','07','08') and d['ratio']<.98,'Liga 1 kauft':lambda d:d['lv']==1,'Liga 2 kauft':lambda d:d['lv']==2,'Liga 3 kauft':lambda d:d['lv']==3,'mehrere Bieter':lambda d:d['n']>1,'ein Bieter':lambda d:d['n']<=1}
for q in(9,10):
  K=[];Y=[];Z=C.defaultdict(list)
  for n,R in RUN.items():
    for r in R:
      cu=curves(r);k=P.index(q);se=[s['season'] for s in r['data']];gone=[(s['market'].get('gone')or{}).get(str(q),0) for s in r['data']]
      D=C.defaultdict(list)
      for s in r['data']:
        for d in s['squads']['deals']:
          if not d['imp'] and d['g'] in'FD' and 23<=d['age']<=30 and d['ratio'] and not d['auto'] and abs(d['q']-q)<=.5:D[d['g']].append(d)
      for i in range(3,12):
        acc=C.Counter();m=f"{se[i]-0}-09" ;act=price(r,i,q)-price(r,i-1,q)
        months=[nm(m,-j) for j in range(12)]
        for g in'FD':
          for mm in months:
            pm=nm(mm,-1)
            if pm not in cu:continue
            cur=cu[pm][g+':i:b'][k];N=[d for d in D[g] if nm(mm,-12)<=d['date'][:7]<mm]
            for d in N:
              b=cu.get(d['date'][:7]) or cu.get(nm(d['date'][:7]));
              if not b:continue
              v=STEP*(d['ratio']*b[g+':i:b'][k]/cur-1)/len(N)/2;acc['Summe aller Abschlüsse']+=v
              for c,f in CAT.items():
                if f(d):acc[c]+=v
        K.append((n,r['seed'],i));Y.append(act)
        for c in['Summe aller Abschlüsse',*CAT]:Z[c].append(acc[c])
        Z['Spieler ohne Angebot, gehen'].append(-(gone[i]+gone[i-1])/2)
  kw=[a[:2] for a in K];ky=[(a[0],a[2]) for a in K];print('## Stärke',q,'n',len(Y),'| r roh, in der Welt, ohne Zeittrend | Mittel %/J')
  for c,x in Z.items():print(f"{c:32} {corr(x,Y):+.2f} {corr(ctr(x,kw),ctr(Y,kw)):+.2f} {corr(ctr(ctr(x,kw),ky),ctr(ctr(Y,kw),ky)):+.2f} | {100*S.mean(x):+.2f}")
