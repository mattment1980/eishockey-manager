import json,gzip,statistics as st,collections
FS=[31,29,23,17]; DS=[38,34,28]
res=collections.defaultdict(list); sup=collections.defaultdict(list); hold=collections.defaultdict(list)
for w in (2026,2027,2028,2029):
    d=json.load(gzip.open(f'/home/claude/s5l5/detail/Basis-welt-{w}.json.gz')); c={n:i for i,n in enumerate(d['spalten']['spieler'])}
    for s in d['saisons']:
        y=s['saison']; by=collections.defaultdict(lambda:collections.defaultdict(list)); allg=[]
        for r in s['spieler']:
            pos=r[c['pos']]; g='G' if pos=='G' else 'D' if pos in('LD','RD') else 'F'
            by[(r[c['liga']],r[c['verein']])][g].append((r[c['staerkeStart']],r))
            if g=='G': allg.append((r[c['staerkeStart']],r[c['liga']]))
        for (l,v),x in by.items():
            if not l or not v: continue
            f=sorted([a for a,_ in x['F']],reverse=True); D=sorted([a for a,_ in x['D']],reverse=True); G=sorted([a for a,_ in x['G']],reverse=True)
            if len(f)<12 or len(D)<6 or not G: continue
            F=sum(FS[i]*st.mean(f[3*i:3*i+3]) for i in range(4))/100; DD=sum(DS[i]*st.mean(D[2*i:2*i+2]) for i in range(3))/100
            sk=.67*F+.33*DD; team=.87*sk+.13*G[0]
            res[(l,y)].append((G[0],sk,team,st.mean(f[:3]),G[1] if len(G)>1 else 0))
        for t in (11,12,13,14): sup[(t,y)].append(sum(1 for a,_ in allg if a>=t)); hold[(t,y)].append(sum(1 for a,l in allg if a>=t and l==1))
for l in (1,2,3):
    print('Liga',l,'Jahr  G1  Feld  G1-Team  F1-Team  F1')
    for y in range(2026,2038):
        x=res.get((l,y)); 
        if x: print(y,*(f'{v:.2f}' for v in (st.mean(a[0] for a in x),st.mean(a[1] for a in x),st.mean(a[0]-a[2] for a in x),st.mean(a[3]-a[2] for a in x),st.mean(a[3] for a in x))),'min',f'{st.mean(sorted(a[0] for a in x)[:len(x)//4]):.2f}')
print('Torhüter je Welt ab 11/12/13/14 (gesamt | Liga1)')
for y in range(2026,2038): print(y,*(f'{st.mean(sup[(t,y)]):.1f}|{st.mean(hold[(t,y)]):.1f}' for t in (11,12,13,14)))
