from lade import *
import gzip
G=json.load(open('geld.json')); g=lambda r:G.get(f"{r['w']}|{r['id']}|{r['i']}")
pct=lambda a,b:round(100*a/b,2) if b else None
Y=[r for r in X if g(r)]
def d2(r,cat,key):
  t=0
  for m in g(r)['monate']: t+=m[2].get(cat,{}).get(key,0) if len(m)>2 else 0
  return t
import re
MED=1.2*12
src=open('/home/claude/eishockey-manager/packages/core/src/config/economy.ts').read()
mp=float(re.search(r'MEDICAL_PER_INJURED: ([\d_]+)',src).group(1).replace('_','')); ps=float(re.search(r'PHYSIO_SAVE: ([\d.]+)',src).group(1)); em=1.2*mp*12*(1-.5*ps); print('expMedical',em)
cats=defaultdict(int)
for r in Y:
  for m in g(r)['monate']:
    for k in m[2].get('admin',{}): cats[('admin',k)]+=1
    for k in m[2].get('fees',{}): cats[('fees',k)]+=1
    for k in m[2].get('fines',{}): cats[('fines',k)]+=1
    for k in m[2].get('medical',{}): cats[('medical',k)]+=1
print(dict(cats)); pc=defaultdict(float)
for r in Y:
  for k,v in g(r)['posten'].items(): pc[(r['lv'],k)]+=v
rv={l:sum(r['rev'] for r in Y if r['lv']==l) for l in(1,2,3)}
for k in('fines','fees','admin','medical'): print(k,[pct(-pc[(l,k)],rv[l]) for l in(1,2,3)])
print('medical T€ je Verein',[round(-pc[(l,'medical')]/sum(r['lv']==l for r in Y)/1e3,1) for l in(1,2,3)],'geplant % Umsatz',[pct(em*sum(r['lv']==l for r in Y),rv[l]) for l in(1,2,3)])
for l in(1,2,3):
  tot=-pc[(l,'fines')]-pc[(l,'fees')]-pc[(l,'admin')]-pc[(l,'medical')]-em*sum(r['lv']==l for r in Y); print('A74 L',l,round(tot/(.008*rv[l]),2),'ohne Medizin',round((-pc[(l,'fines')]-pc[(l,'fees')]-pc[(l,'admin')])/(.008*rv[l]),2),'Quote in % Umsatz',pct(tot,rv[l]))
# Finanznote
S=[r for r in X if r['planEnd'] is not None and r['m']['plan']]
inS=lambda r:(r['m']['exp'] or {}).get('season',0) or 0
for nm,f in(('heute (planEnd inkl. nicht genutzter Rücklage)',lambda r:r['end']-(r['planEnd']+inS(r))),('nur Rücklage raus',lambda r:r['end']-r['planEnd']),('dazu Prämien',lambda r:r['end']-(r['planEnd']+r['m']['plan']['bonus']))):
  print(nm,'≥0:',L(lambda x:pct(sum(f(r)>=0 for r in x),len(x)),S),'≥2%',L(lambda x:pct(sum(f(r)>=.02*r['rev'] for r in x),len(x)),S),'Median',L(lambda x:round(med([100*f(r)/r['rev'] for r in x]),2),S))
# E4 Schuldner
c=defaultdict(int); seen=set()
for r in R:
  p=r['prev']
  if r['end']<-.08*r['rev'] and not (p and p['end']<-.08*p['rev']) and r['i']<=8:
    y=K.get((r['w'],r['id'],r['i']+3)); c['n']+=1; c['weg']+=y is None; c['ok']+=(y is not None and not y['open'] and y['end']>=-.08*y['rev'])
print('A17',dict(c),pct(c['ok'],c['n']))
# A16
for nm,x in(('Minus',[r for r in X if r['start']<0]),('Rest',[r for r in X if r['start']>=0])): print(nm,'Stufe2',pct(sum((r['ge2'] or 0)>0 for r in x),len(x)))
