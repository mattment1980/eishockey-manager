import json
A=json.load(open('/home/claude/krise/all.json'))+json.load(open('/home/claude/krise/all7.json'))+json.load(open('/home/claude/krise/all8.json'))
ix={(z['run'],z['w'],z['c'],z['i']):z for z in A}
sev=lambda z:sum(max(0,-40-c) for c in z['calm'])
for N in(6,7,8,9,10,12):
  o=[]
  for run in('s5l5','s5l6','s5l7','s5l8'):
    n=ok=0;k=0;ch=0
    for z in A:
      if z['run']!=run or not 1<=z['i']<N: continue
      ch+=z['som']
      if z['kipp']:
        k+=1
        q=ix.get((run,z['w'],z['c'],z['i']+1))
        if z['i']+1<N and q: n+=1; ok+=(not q['kipp']) or sev(q)<=sev(z)/2
    o.append(f'{run} gekippt {k} Quote {100*ok/max(1,n):.0f}% ({ok}/{n}) Sommer {ch}')
  print(N,'Saisons |',' | '.join(o))
