import json,gzip,statistics as st,collections
P='/home/claude/s5l5/detail/Basis-welt-%d%s.json.gz'
back=[];rows=[];tim=collections.defaultdict(list);nat=collections.Counter();age=[]
for w in (2026,2027,2028,2029):
    d=json.load(gzip.open(P%(w,''))); c={n:i for i,n in enumerate(d['spalten']['spieler'])}; sc={n:i for i,n in enumerate(d['spalten']['spiel'])}
    for s in d['saisons']:
        y=s['saison']; G=collections.defaultdict(list); sal=collections.defaultdict(float); ga=collections.Counter(); sa=collections.Counter()
        for r in s['spieler']:
            if r[c['liga']]!=1: continue
            v=r[c['verein']]; sal[v]+=r[c['gehalt']] or 0
            if r[c['pos']]=='G':
                G[v].append((r[c['staerkeStart']],r[c['gs']],r[c['gehalt']],r[c['nation']],r[c['sa']],r[c['ga']]))
        gm=collections.Counter(); gg=collections.Counter(); 
        tot=[];
        for r in s['spiel']:
            if r[1]=='de-1' and r[2]=='regular':
                gg[r[4]]+=r[5]; gg[r[3]]+=r[6]; gm[r[3]]+=1; gm[r[4]]+=1; tot.append(r[5]+r[6])
        tim[y].append((st.mean(tot),sum(1 for x in tot if x>=10)/len(tot)))
        rank={v:i for i,v in enumerate(sorted(sal,key=lambda v:-sal[v]))}
        for v,x in G.items():
            x.sort(reverse=True)
            if len(x)>1: back.append(x[1][0])
            if gm[v]: 
                weights=sum(q*g for q,g,*_ in x)/max(1,sum(g for _,g,*_ in x)); share1=x[0][1]/max(1,sum(a[1] for a in x))
                rows.append((y,rank[v],x[0][0],weights,gg[v]/gm[v],x[0][2]/sal[v],share1,x[0][3],sum(a[4] for a in x),sum(a[5] for a in x)))
print('Zweittorhüter Liga1 ab 12:',sum(b>=12 for b in back),'von',len(back),'Ø',st.mean(back))
print('Jahr Tore 10+'); [print(y,f'{st.mean(a for a,_ in x):.2f} {100*st.mean(b for _,b in x):.1f}') for y,x in sorted(tim.items())]
print('Etatrang: G1, Gehaltsanteil, Einsatzanteil Nr1, gewichtete Stärke')
for a,b in ((0,4),(4,9),(9,14)):
    x=[r for r in rows if a<=r[1]<b and r[0]>2027]; print(a+1,b,*(f'{st.mean(r[i] for r in x):.3f}' for i in (2,5,6,3)))
print('Nation G1',collections.Counter('DE' if r[7]=='DE' else 'imp' for r in rows if r[0]>2027), {k:round(st.mean(r[2] for r in rows if r[0]>2027 and (r[7]=='DE')==(k=='DE')),2) for k in('DE','x')})
def ols(xs,ys):
    mx,my=st.mean(xs),st.mean(ys); b=sum((x-mx)*(y-my) for x,y in zip(xs,ys))/sum((x-mx)**2 for x in xs); return b
sv=[(r[3],1-r[9]/r[8]) for r in rows if r[8]]
print('Fangquote je Stärkepunkt TW (Pp):',100*ols([a for a,_ in sv],[b for _,b in sv]),'Ø',100*st.mean(b for _,b in sv))
for lo,hi in((0,11),(11,12),(12,13),(13,14),(14,20)):
    z=[b for a,b in sv if lo<=a<hi]; 
    if z: print(lo,hi,len(z),f'{100*st.mean(z):.2f}')
for y0,y1 in((2026,2026),(2027,2030),(2031,2034),(2035,2037)):
    z=[r for r in rows if y0<=r[0]<=y1]; print(y0,y1,'Fang',f'{100*(1-sum(r[9] for r in z)/sum(r[8] for r in z)):.2f}','gew.Stärke',f'{st.mean(r[3] for r in z):.2f}','Schüsse/Team/Spiel',f'{sum(r[8] for r in z)/len(z)/52:.1f}')
for w in (2026,2027,2028,2029):
    W=json.load(gzip.open(P%(w,'-endwelt')))
    clubs={c['id']:c for c in W['clubs']}
    def ov(p): return p.get('overall')
    gs=[p for p in W['players'] if p['position']=='G' and not p.get('youth')]
    print(w,'TW gesamt',len(gs),'ohne Vertrag',sum(1 for p in gs if not p.get('contract')),'abroad-Liste',type(W['abroad']).__name__,len(W['abroad']),'davon TW',sum(1 for a in W['abroad'] if a['player']['position']=='G'), 'Ausl. TW',sum(1 for p in gs if 'DE' not in p['nationalities']))
