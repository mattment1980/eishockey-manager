import json,gzip,statistics as st,collections
out=collections.defaultdict(list); sty=collections.defaultdict(list); tq=[]
for w in (2026,2027,2028,2029):
    d=json.load(gzip.open(f'/home/claude/s5l5/detail/Basis-welt-{w}.json.gz')); c={n:i for i,n in enumerate(d['spalten']['spieler'])}
    r=json.load(open(f'/home/claude/s5l5/laeufe/basis-{w}.json'))
    for s in d['saisons'][1:]:
        rows=[q for q in s['spieler'] if q[c['liga']]==1 and q[c['pos']]!='G' and q[c['sp']]>0]
        pts=[(q[c['t']]+q[c['a']],q) for q in rows]
        reg=[x for x in s['spiel'] if x[1]=='de-1' and x[2]=='regular']; out['Tore'].append(st.mean(x[5]+x[6] for x in reg))
        for k in(1,.95,.92,.9,.88): out[f'50+ x{k}'].append(sum(p*k>=49.5 for p,_ in pts)); out[f'20T x{k}'].append(sum(q[c['t']]*k>=19.5 for _,q in pts)); out[f'40+ x{k}'].append(sum(p*k>=39.5 for p,_ in pts))
        big=[q for p,q in pts if p>=50]; out['sp der 50+'].append(st.mean(q[c['sp']] for q in big))
        f=[q for q in rows if q[c['pos']] not in('LD','RD')]; reg12=[q for q in f if q[c['sp']]>=40]
        out['Stürmer ab 40 Sp'].append(len(reg12)); out['Median Eiszeit Stürmer 40+'].append(st.median(q[c['toi']]/q[c['sp']]/60 for q in reg12))
        cl=collections.defaultdict(list)
        for q in f: cl[q[c['verein']]].append(q)
        out['Ø Spiele der 6 Meistspielenden'].append(st.mean(q[c['sp']] for v in cl.values() for q in sorted(v,key=lambda q:-q[c['toi']])[:6]))
        g=collections.Counter()
        for x in reg: g[x[3]]+=x[5]; g[x[4]]+=x[6]
        nb=collections.Counter(q[c['verein']] for q in big)
        for v in g: tq.append((g[v]/52,nb[v]))
        out['Punkte D-Anteil'].append(sum(q[c['t']]+q[c['a']] for q in rows if q[c['pos']] in('LD','RD'))/sum(p for p,_ in pts))
for k,v in out.items(): print(k,round(st.mean(v),2))
for a,b in((0,2.75),(2.75,3.25),(3.25,3.75),(3.75,9)):
    z=[n for t,n in tq if a<=t<b]; print('Vereinstore/Spiel',a,b,len(z),'50+ je Verein',round(st.mean(z),2),'Anteil aller 50+',round(sum(z)/sum(n for _,n in tq),2))
print('Streuung Vereinstore',st.pstdev(t for t,_ in tq))
