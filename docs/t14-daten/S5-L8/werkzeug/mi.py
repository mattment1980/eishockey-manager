import json,statistics as st
A=[]
for f in('all','all7','all8'): A+=json.load(open(f'{f}.json'))
ix={(z['run'],z['w'],z['c'],z['i']):z for z in A}
m=lambda v:round(st.mean(v),1) if v else None
def row(q):
  s=[z for z in q if len(z['calm'])>=30]
  g=lambda n,a,b:m([st.mean(z[n][a:b]) for z in s])
  return f"n {len(q):4d} kipp {100*st.mean([z['kipp'] for z in q]):4.0f}% | Ruhe {g('calm',0,3)} {g('calm',10,14)} {g('calm',22,28)} | Vertr {g('conf',0,3)} {g('conf',10,14)} {g('conf',22,28)} | Fans {g('fans',0,3)} {g('fans',10,14)} {g('fans',22,28)} | Kab {g('cab',0,3)} {g('cab',10,14)} {g('cab',22,28)} | Platz {g('pl',22,28)} | Start% {m([z['start']/z['rev']*100 for z in q if z['rev']])} St2 {m([z.get('ge2',0) for z in q])} St1 {m([z.get('ge1',0) for z in q])} Siege {m([z['win'][-1] for z in s])}"
for nm,flt in(('Start<0',lambda z:z['start']<0),('Start<0, vorher gekippt',lambda z:z['start']<0 and (p:=ix.get((z['run'],z['w'],z['c'],z['i']-1))) and p['kipp']),('Start>=0, vorher gekippt',lambda z:z['start']>=0 and (p:=ix.get((z['run'],z['w'],z['c'],z['i']-1))) and p['kipp']),('Start<0, vorher nicht',lambda z:z['start']<0 and (p:=ix.get((z['run'],z['w'],z['c'],z['i']-1))) and not p['kipp'])):
  print('##',nm)
  for r in('s5l5','s5l6','s5l7','s5l8'): print(r,row([z for z in A if z['run']==r and 1<=z['i']<12 and 'start' in z and flt(z)]))
print('## Zuwachs nach Tiefe des Minus: kipp%')
for r in('s5l5','s5l6','s5l7','s5l8'):
  o=[]
  for a,b in((-99,-10),(-10,-5),(-5,0),(0,5),(5,15),(15,99)):
    q=[z for z in A if z['run']==r and 1<=z['i']<12 and 'start' in z and a<=z['start']/z['rev']*100<b]; o.append(f"{a}..{b}: {100*st.mean([z['kipp'] for z in q]):.0f}% ({len(q)})")
  print(r,o)
print('## in Saison Wechsel je kippendem Verein im Minus')
for r in('s5l5','s5l6','s5l7','s5l8'):
  q=[z for z in A if z['run']==r and 1<=z['i']<12 and 'start' in z and z['start']<0]
  print(r,m([len(z['chg'])*100 for z in q]),'% Wechsel in Saison;',m([z['som']*100 for z in q]),'% Sommer')
