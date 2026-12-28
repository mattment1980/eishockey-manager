from lade import *
print(len(R),len(X),sum(r['open'] for r in R),[sum(r['lv']!=r['m']['lv'] for r in R)])
pct=lambda a,b:round(100*a/b,1) if b else None
print('Stufe1+ Monate',L(lambda x:pct(sum(r['ge1'] for r in x),sum(r['n'] for r in x)),[r for r in R if r['i']>=1 and r['ge1'] is not None]))
# Klassen
def kl(r,tol=.02):
  if r['ge2']>0:return 'a Stufe2'
  if r['start']<0:return 'b Minus'
  if r['start']<r['lower'] and r['planEnd']<r['lower'] and r['planEnd']>=r['start']:return 'c Aufbau'
  if r['planEnd']<r['lower']and r['planEnd']>=r['lower']-tol*r['rev']:return 'd knapp'
  if r['planEnd']<r['lower']:return 'd2 mehr als 2% drunter'
  return 'e drueber'
for l in(1,2,3):
  x=[r for r in X if r['lv']==l and r['ge1'] is not None and r['lower'] is not None and r['planEnd'] is not None]; T=sum(r['ge1'] for r in x); d=defaultdict(int);n=defaultdict(int)
  for r in x: d[kl(r)]+=r['ge1'];n[kl(r)]+=1
  print('Klassen L',l,{k:(pct(v,T),n[k]) for k,v in sorted(d.items())})
# Aufbau
B=[r for r in X if r['lower'] is not None and 0<=r['start']<r['lower']]
f=lambda x:(round(med([(r['end']-r['start'])/(.34*(r['lower']-r['start'])) for r in x]),2),len(x))
print('A7 alle',f(B),L(f,B)); 
f2=lambda x:(round(med([(r['end']-r['start'])/(r['planEnd']-r['start']) for r in x if r['planEnd']>r['start']]),2),sum(r['planEnd']>r['start'] for r in x)); print('A7 gegen planEnd',f2(B),L(f2,B))
S=[r for r in X if r['start']<0]; g=lambda x:(round(med([(r['end']-r['start'])/(.34*-r['start']) for r in x]),2),len(x)); print('A8',L(g,S))
P=[r for r in X if r['planEnd'] is not None]
print('A10 end-planEnd % Median',L(lambda x:round(med([100*(r['end']-r['planEnd'])/r['rev'] for r in x]),2),P))
# bereinigt um geplante Praemien (ohne Mannschaftspraemie nicht trennbar)
print('geplante Praemien % Umsatz',L(lambda x:round(med([100*-r['m']['plan']['bonus']/r['rev'] for r in x if r['m']['plan']]),2),P))
print('Rücklage',L(lambda x:round(100*sum((r['m'].get('exp')or{}).get('season',0) for r in x)/sum(r['rev'] for r in x),2),P))
print('Start im Minus -> Ende Minus',pct(sum(r['end']<0 for r in S),len(S)),len(S),'sonst',pct(sum(r['end']<0 for r in X if r['start']>=0),sum(r['start']>=0 for r in X)))
# Aufbaujahr nach Plan
A=[r for r in X if r['lower'] is not None and r['planEnd'] is not None and 0<=r['start']<r['lower'] and r['planEnd']<r['lower'] and r['planEnd']>=r['start']]
for off in(0,.007):
  h=lambda x:(pct(sum(r['end']>=r['planEnd']-(.02+off)*r['rev'] for r in x),len(x)),len(x))
  O=[r for r in P if r['start']>=0 and r not in A]; print('nach Plan off',off,'Aufbau',h(A),L(h,A),'übrige',h(O))
print('Aufbau: Stufe2',L(lambda x:(pct(sum(r['ge2']>0 for r in x),len(x)),len(x)),A),'übrige',L(lambda x:pct(sum(r['ge2']>0 for r in x),len(x)),O))
h=lambda x:(pct(sum(r['end']>r['start'] for r in x),len(x)));print('Aufbau: Konto gestiegen',h(A))
print('Verlust',L(lambda x:pct(sum(sum(r['m']['ist'].values())<0 for r in x),len(x))),'Plan<−.5%',L(lambda x:pct(sum(sum(r['m']['plan'].values())<-.005*r['rev'] for r in x),len(x)),[r for r in X if r['m']['plan']]))
print('end<0',L(lambda x:pct(sum(r['end']<0 for r in x),len(x)),[r for r in R if r['i']>=1]),'ge1 je Verein Start<lower:',L(lambda x:round(st.mean(r['ge1'] for r in x),1),A))
