import json,gzip,statistics as st
from collections import defaultdict
m=lambda x,d=1:round(st.mean(x),d) if x else None
S=defaultdict(list); big=[]; flip=defaultdict(int); neg=defaultdict(int); drop=defaultdict(list)
for w in(2026,2027,2028,2029):
  D=json.load(open(f'/home/claude/s5l7/laeufe/basis-{w}.json'))['data'][:12]
  for i,s in enumerate(D):
    mo={c['id']:c for c in s['money']}; nx={c['id']:c for c in D[i+1]['money']} if i+1<len(D) else {}; nl={c['id']:c['lv'] for c in D[i+1]['squads']['clubs']} if i+1<len(D) else {}
    for c in s['squads']['clubs']:
      k=c.get('coachSummer'); q=mo.get(c['id'])
      if i<1 or not q: continue
      if k:
        S[c['lv']].append((k['fee']/q['revenue']*100,k['raise']/q['revenue']*100,k['fee'],k['raise'],k['balance']))
        big.append((k['raise'],k['fee'],round(q['revenue']/1e6,1),w,i+1,c['id'],c['lv'],round(k['balance']/1e3)))
      n=nx.get(c['id'])
      if n and n['start']<0:
        neg[nl[c['id']]]+=1
        if k:
          drop[nl[c['id']]].append(1); flip[nl[c['id']]]+=n['start']+k['fee']>=0
for lv,v in S.items(): print(lv,len(v),'Abf %Umsatz',m([x[0] for x in v],2),'Mehrgehalt %',m([x[1] for x in v],2),'Mehrgehalt Median T€',st.median([x[3] for x in v])/1e3,'Abf Median',st.median([x[2] for x in v])/1e3)
print('Start<0',dict(neg),'davon mit Wechsel im Sommer',{k:len(v) for k,v in drop.items()},'ohne Abfindung im Plus',dict(flip))
print('größte Mehrgehälter (T€-Betrag, Abf, Umsatz Mio, Welt, Saison, Verein, Liga, Konto)'); [print(x) for x in sorted(big,reverse=True)[:12]]
