import json,gzip,statistics as st
W=[json.load(gzip.open(f'/home/claude/s5l7/detail/Basis-welt-{w}.json.gz'))['saisons'][:12] for w in(2026,2027,2028,2029)]
out=[]; tot=0
for ph in('saisonende','sommer'):
  keys={(g,p) for w in W for s in w for g,x in s['extrem'].get(ph,{}).items() for p in x}
  for g,p in keys:
    ser=[[s['extrem'].get(ph,{}).get(g,{}).get(p) for s in w] for w in W]
    if any(not all(x) for x in ser): continue
    tot+=1
    def av(j,a,b): return st.mean([st.mean([x[j] for x in w[a:b]]) for w in ser])
    n=av(0,0,3)
    if n<8 : continue
    r={nm:(av(j,1,4),av(j,9,12)) for nm,j in(('Ø',1),('min',2),('Med',4),('q3',5),('max',6))}
    q1=(av(3,1,4),av(3,9,12)); iqr=max(r['q3'][0]-q1[0],1e-9)
    rng=max(abs(r['max'][0]-r['min'][0]),1e-9)
    dmax=(r['max'][1]-r['max'][0])/rng; dmin=(r['min'][1]-r['min'][0])/rng; dm=(r['Ø'][1]-r['Ø'][0])/rng
    # in allen Welten gleiche Richtung
    def same(j): 
      d=[st.mean([x[j] for x in w[9:12]])-st.mean([x[j] for x in w[1:4]]) for w in ser]; return all(v>0 for v in d) or all(v<0 for v in d)
    s=0
    if same(6) and abs(dmax)>.35: s=max(s,abs(dmax))
    if same(2) and abs(dmin)>.35: s=max(s,abs(dmin))
    if same(1) and abs(dm)>.12: s=max(s,abs(dm)*2.5)
    if s: out.append((s,ph,g,p,{k:tuple(float(f'{v:.4g}') for v in x) for k,x in r.items()}))
print('geprüft',tot,'auffällig',len(out))
import re
skip=re.compile(r'eason|\.year|history|Years|birth|goalRecord|\.from$|intake|\.youth$|moveKnown|weeks$|since|\.until|[aA]ge$|seasons|Id$|titles|legends|career|\.day|date',re.I)
L=[o for o in sorted(out,key=lambda o:-o[0]) if o[1]=='saisonende' and not skip.search(o[3])]
print('ohne Zeitangaben, Saisonende',len(L))
for o in L: print(round(o[0],2),o[2],o[3],' '.join(f'{k}{v[0]:g}→{v[1]:g}' for k,v in o[4].items()))
