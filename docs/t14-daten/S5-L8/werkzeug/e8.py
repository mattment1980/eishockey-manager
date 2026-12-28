import json,statistics as st,math
from collections import defaultdict
import numpy as np
Z={}
for run in('s5l8',):
  for w in(2026,2027,2028,2029):
    d=json.load(open(f'{run}/laeufe/basis-{w}.json'))
    for i,x in enumerate(d['data']):
      sq={c['id']:c for c in x['squads']['clubs']}; mo={c['id']:c for c in x['money']}
      for l in x['leagues']:
        M=l['state']['measures']; cw=l['state']['calm']['weeks']; well=set(l['state']['calm']['well'])
        for c,g in M['log'].items():
          t=dict(goal=g['goal'],pl=[a[0] for a in g['w']],fans=[a[1] for a in g['w']],conf=[a[2] for a in g['w']],cab=[a[3] for a in g['w']],win=[a[4] for a in g['w']],ot=[a[5] for a in g['w']],los=[a[6] for a in g['w']],calm=cw.get(c,[]),lv=l['lv'],i=i,run=run,w=w,c=c,
            som=any(a[0]==c and a[2]=='sommer' for a in M['coach']),chg=[a[1] for a in M['coach'] if a[0]==c and a[2]!='sommer'],lead=M['lead'].get(c,[None,None]),well=c in well)
          if c in mo: t.update(start=mo[c]['start'],end=mo[c]['end'],lower=mo[c]['lower'],rev=mo[c]['revenue'],planEnd=mo[c]['planEnd'],salaries=mo[c]['salaries'])
          if c in sq: t.update(ge1=sq[c]['months']['ge1'],ge2=sq[c]['months']['ge2'],style=sq[c]['style'],patron=sq[c]['patron'],final=sq[c]['final'],ann=sq[c]['announced'])
          n=0;k=False;ks=0
          for j,v in enumerate(t['calm']):
            n=n+1 if v<-40 else 0
            if n>=6:k=True
          t['kipp']=k; t['kw']=sum(v<-40 for v in t['calm'])
          Z[(run,w,c,i)]=t
json.dump([v for v in Z.values()],open('krise/all8.json','w'))
P=[(z,Z[(z['run'],z['w'],z['c'],z['i']+1)]) for z in Z.values() if z['i']>=2 and z['kipp'] and (z['run'],z['w'],z['c'],z['i']+1) in Z and 'ge2' in z and 'ge2' in Z[(z['run'],z['w'],z['c'],z['i']+1)]]
print(len(P),{lv:[sum(a['lv']==lv for a,b in P),round(100*st.mean([not b['kipp'] for a,b in P if a['lv']==lv]))] for lv in(1,2,3)})
def tab(name,f):
  D=defaultdict(list)
  for a,b in P: D[f(a,b)].append(b['kipp'])
  print(name,{str(k):(len(v),round(100*st.mean(v))) for k,v in sorted(D.items(),key=lambda x:str(x[0]))})
tab('Sommerwechsel',lambda a,b:b['som']); tab('Konto Saisonende <0',lambda a,b:a['end']<0)
tab('Konto<0,Wechsel',lambda a,b:(a['end']<0,b['som']))
tab('Vertrauen Ende<30, Konto<0, Wechsel',lambda a,b:(a['conf'][-1]<30,a['end']<0,b['som']))
tab('Stufe2-Monate Folgesaison',lambda a,b:min(2,(b['ge2']>0)+(b['ge2']>=6)))
tab('Stufe2 Krisensaison',lambda a,b:min(2,(a['ge2']>0)+(a['ge2']>=6)))
tab('Kabine Start',lambda a,b:(b['cab'][0]>=-8)+(b['cab'][0]>=0)+(b['cab'][0]>=8))
tab('Vertrauen Start',lambda a,b:(b['conf'][0]>=30)+(b['conf'][0]>=35)+(b['conf'][0]>=40)+(b['conf'][0]>=45))
tab('Ruhe Start',lambda a,b:(b['calm'][0]>=-40)+(b['calm'][0]>=-25)+(b['calm'][0]>=-10))
tab('Ziel hoeher/gleich/tiefer',lambda a,b:(b['final'] or 0)>(a['final'] or 0) and 'hoch' or ((b['final'] or 0)<(a['final'] or 0) and 'tief' or 'gleich'))
tab('Liga gewechselt',lambda a,b:(a['lv'],b['lv'])); tab('Typ',lambda a,b:a['style'])
X=[];y=[]
for a,b in P:
  X.append([1,b['conf'][0]/10,b['cab'][0]/10,b['fans'][0]/10,b['ge2']/6,b['ge1']/6,b['som'],a['lv']==1,a['lv']==2,{'tradition':1.23,'patron':1.1,'promoted':1.02,'corporate':.86,'development':.79}.get(a['style'],1)*10, (b['lead'][0] or 9)/1]);y.append(b['kipp'])
X=np.array(X,float);y=np.array(y,float);b=np.zeros(X.shape[1])
for _ in range(30):
  p=1/(1+np.exp(-X@b));H=X.T@(X*(p*(1-p))[:,None])+1e-3*np.eye(len(b));b+=np.linalg.solve(H,X.T@(y-p)-1e-3*b)
se=np.sqrt(np.diag(np.linalg.inv(H)))
for n,bb,s in zip('1 conf0/10 cab0/10 fans0/10 ge2/6 ge1/6 som L1 L2 env*10 lead'.split(),b,se): print(f'{n:9s} {bb:6.2f} ±{s:.2f}')
