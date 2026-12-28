import json,gzip,statistics as st,collections
A=collections.defaultdict(list);B=[]
for w in (2026,2027,2028,2029):
    d=json.load(gzip.open(f'/home/claude/s5l5/detail/Basis-welt-{w}.json.gz')); c={n:i for i,n in enumerate(d['spalten']['spieler'])}
    for s in d['saisons'][1:]:
        G=collections.defaultdict(list)
        for q in s['spieler']:
            if q[c['liga']] and q[c['pos']]=='G' and q[c['sa']]: G[(q[c['liga']],q[c['verein']])].append((q[c['staerkeStart']],q[c['gs']],q[c['sa']],q[c['ga']]))
        for (l,v),g in G.items():
            g.sort(reverse=True); t=sum(a[1] for a in g)
            if len(g)>1 and t>40: A[l].append((g[0][1]/t,g[0][0]-g[1][0],1-g[0][3]/g[0][2],1-sum(a[3] for a in g[1:])/sum(a[2] for a in g[1:]),sum(a[2] for a in g[1:])/sum(a[2] for a in g),max(a[1] for a in g)/t))
for l in(1,2,3):
    x=A[l]; print('Liga',l,'Anteil Stärkster',round(st.mean(a[0] for a in x),3),'meiste Einsätze',round(st.mean(a[5] for a in x),3),'Abstand Nr2',round(st.mean(a[1] for a in x),2),'Fang Nr1',round(100*st.mean(a[2] for a in x),2),'Nr2',round(100*st.mean(a[3] for a in x),2),'Schüsse Nr2',round(st.mean(a[4] for a in x),3))
    for lo,hi in((0,1),(1,2),(2,3),(3,9)):
        z=[a[0] for a in x if lo<=a[1]<hi]; print('   Abstand',lo,hi,len(z),round(st.mean(z),2))
