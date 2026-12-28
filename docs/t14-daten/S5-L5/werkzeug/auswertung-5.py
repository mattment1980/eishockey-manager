import json,random
from statistics import mean
from collections import defaultdict,Counter
def L(t): return [json.load(open(f'/tmp/{t}/laeufe/basis-{y}.json'))['data'] for y in range(2026,2030)]
A={'L3':L('l3'),'L5':L('l5')}; random.seed(1)
def rows(W):
  for wi,D in enumerate(W):
    for i,s in enumerate(D):
      if not i: continue
      C={c['id']:c for c in s['clubs']}; Q={r['id']:r for r in s['squads']['clubs']}; pv={m['id']:m for m in D[i-1]['money']}
      av={lv:mean(r['strength'] for r in Q.values() if r['lv']==lv and r['strength']) for lv in(1,2,3)}
      for m in s['money']:
        if m['id'] in C: yield wi,i,m,C[m['id']],Q.get(m['id']),pv.get(m['id']),av
for t,W in A.items():
  R=list(rows(W)); deep=lambda m:m['end']<-.08*m['revenue']
  print('=====',t,'tief',sum(deep(m) for _,_,m,*_ in R),'davon Maezen',{lv:f"{sum(deep(m) for _,_,m,c,*_ in R if c.get('patron') and m['lv']==lv)}/{sum(1 for _,_,m,c,*_ in R if c.get('patron') and m['lv']==lv)}" for lv in(1,2,3)},'uebrige',{lv:sum(deep(m) for _,_,m,c,*_ in R if not c.get('patron') and m['lv']==lv) for lv in(1,2,3)}, 'je Welt',Counter(w for w,_,m,*_ in R if deep(m)))
  cr={(w,m['id']) for w,i,m,c,q,p,av in R if m['lv']==3 and m['end']<0 and q and q['strength'] and q['strength']<av[3]-.8}; print('Abstuerze L3 Vereine',len(cr))
  dn=[(m,c,q,p) for w,i,m,c,q,p,av in R if p and p['lv']<m['lv']==3]; print('Absteiger nach L3',len(dn),'Staff>=15%%: %d'%sum(-m['ist']['staff']>=.15*m['revenue'] for m,*_ in dn),'Staff/Umsatz %.1f'%(100*mean(-m['ist']['staff']/m['revenue'] for m,*_ in dn)),'tief %d'%sum(deep(m) for m,*_ in dn),'Staerke-Liga')
  fz=[q for w,i,m,c,q,p,av in R if m['lv']==3 and c.get('frozen') and q and q.get('squad')]; print('gesperrt L3',len(fz))
  if t=='L5':
    k=[q['kids'] for w,i,m,c,q,p,av in R if m['lv']==3 and c.get('frozen') and q and q.get('kids') is not None]; k0=[q['kids'] for w,i,m,c,q,p,av in R if m['lv']==3 and not c.get('frozen') and q and q.get('kids') is not None]; ms=[q['kids'] for w,i,m,c,q,p,av in R if m['lv']==3 and m['start']<-.05*m['revenue'] and q and q.get('kids') is not None]; print('Jugend gesperrt/uebrige/Start<-5%',round(mean(k),2),round(mean(k0),2),round(mean(ms),2) if ms else None,len(ms))
    rel=[(w,i,m,c) for w,i,m,c,q,p,av in R if (m.get('august') or {}).get('relief')]; print('Ausgleich',len(rel),'Ø T€',{lv:round(mean([m['august']['relief'] for _,_,m,_ in rel if m['lv']==lv])/1000) for lv in(1,2,3)},'Ende nach Ausgleich im Minus %.0f%%'%(100*mean(m['end']<0 for _,_,m,_ in rel)))
    by=defaultdict(set); [by[(w,m['id'])].add(i) for w,i,m,c in rel]; st=Counter()
    for v in by.values():
      n=0
      for i in range(1,14):
        if i in v: n+=1
        else:
          if n: st[n]+=1
          n=0
    print('Jahre in Folge',dict(sorted(st.items())),'Vereine',len(by))
    for lv in(1,2,3):
      X=[m for _,_,m,*_ in R if m['lv']==lv and m.get('staffExtra')]; off=lambda m:abs(m['staffExtra'][1]-m['staffExtra'][0])>.1*max(1,m['staffExtra'][0]); F=[m for m in X if m['august']['fit']]; N=[m for m in X if not m['august']['fit']]
      print('L',lv,'Zusatzpersonal >10%% daneben: ersetzt %.0f%% (%d) sonst %.1f%%'%(100*mean(map(off,F)),len(F),100*mean(map(off,N))),'Abweichung T€ Ø',round(mean(abs(m['staffExtra'][1]-m['staffExtra'][0]) for m in F if off(m))/1000,1),'vom Umsatz %.2f%%'%(100*mean(abs(m['staffExtra'][1]-m['staffExtra'][0])/m['revenue'] for m in F if off(m))))
  # Trend Schere je Welt
  for key in('budget','salaries'):
    out=[]
    for D in W:
      sp=[]
      for i in range(1,12):
        was={m['id'] for m in D[i-1]['money'] if m['lv']==1}; x=[m[key] for m in D[i]['money'] if m['lv']==1 and m['id'] in was]; sp.append(max(x)/min(x))
      out.append((round(100*(mean(sp[-3:])/mean(sp[:3])-1)),[round(v,1) for v in sp]))
    print('Schere L1',key,out)
  ex=[g['streak'] for D in W for s in D[1:] for l in s['leagues'] if l['lv']==1 for g in l['liga']['groups']]; print('Serien >17 L1',sum(x>17 for x in ex),'von',len(ex))
  print('Staff/Umsatz',{lv:round(100*mean(-m['ist']['staff']/m['revenue'] for _,_,m,*_ in R if m['lv']==lv),1) for lv in(1,2,3)},'Staffguete',{lv:round(mean(q['squad']['staffSkill'] for *_,q,p,av in [(w,i,m,c,q,p,av) for w,i,m,c,q,p,av in R if m['lv']==lv] if q and q.get('squad')),1) for lv in(1,2,3)})
print('######')
for t,W in A.items():
  for lab,rg in(('S2-4',(1,2,3)),('S10-12',(9,10,11))):
    mx=[];mn=[];md=[];who=Counter()
    for D in W:
      for i in rg:
        was={m['id'] for m in D[i-1]['money'] if m['lv']==1}; x=sorted([m for m in D[i]['money'] if m['lv']==1 and m['id'] in was],key=lambda m:m['budget']); C={c['id']:c for c in D[i]['clubs']}
        mx.append(x[-1]['budget']);mn.append(x[0]['budget']);md.append(x[len(x)//2]['budget']); who['reich '+[r['style'] for r in D[i]['squads']['clubs'] if r['id']==x[-1]['id']][0]]+=1; pl=sum(1 for k in range(0,i+1) if any(m['id']==x[0]['id'] and m['lv']==1 for m in D[k]['money'])); who['arm: Jahre L1 '+('<=3' if pl<=3 else '>3')]+=1
    print(t,lab,'max/min/median Mio',[round(mean(v)/1e6,1) for v in(mx,mn,md)],dict(who))
R=list(rows(A['L5'])); R3=list(rows(A['L3']))
for t,RR in(('L3',R3),('L5',R)):
  for lv in(2,3):
    X=[(m['staffExtra'][1]-m['staffExtra'][0],m) for _,_,m,*_ in RR if m['lv']==lv and m.get('staffExtra') and not (m.get('august') or {}).get('fit')]
    o=[d for d,m in X if abs(d)>.1*max(1,m['staffExtra'][0])]; print(t,lv,'sonst daneben',len(o),'darueber',sum(d>0 for d in o),'Ø T€',round(mean(map(abs,o))/1000,1),'geplant 0:',sum(m['staffExtra'][0]==0 for d,m in X if abs(d)>.1*max(1,m['staffExtra'][0])))
import gzip
for t in('l3','l5'):
  md=[];
  for y in range(2026,2030):
    w=json.load(gzip.open(f'/tmp/{t}/detail/Basis-welt-{y}-endwelt.json.gz')); w=w.get('world',w)
    md+=[(round(c['backer']['mood']),c['backer']['gone'],c['boardConfidence'],c['backer'].get('relief')) for c in w['clubs'] if c['profile']=='patron' and c['matchplan']]
  print(t,'Maezene',len(md),'weg',sum(g for _,g,*_ in md),'Stimmung Ø',round(mean(m for m,g,*_ in md if not g)),'sortiert',sorted(m for m,g,*_ in md if not g)[:14],'mit Ausgleich zuletzt:',[(m,b,r['amount']//1000) for m,g,b,r in md if r and r['season']>=2037])
