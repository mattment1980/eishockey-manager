import json,gzip,statistics as st,collections
G=[]; cls=collections.Counter(); allc=collections.Counter(); ex=[]; when=collections.Counter(); prev=collections.Counter(); newq=[]; imps=collections.Counter()
decS=collections.Counter()
for w in (2026,2027,2028,2029):
    d=json.load(gzip.open(f'/home/claude/s5l5/detail/Basis-welt-{w}.json.gz')); c={n:i for i,n in enumerate(d['spalten']['spieler'])}
    r=json.load(open(f'/home/claude/s5l5/laeufe/basis-{w}.json')); deals=collections.defaultdict(list)
    for s in r['data']:
        for x in s['squads']['deals']: deals[(x['club'],x['p'])].append(x)
    last={}
    D_NAT={q[0]:q[c['nation']] for s in d['saisons'] for q in s['spieler']}
    lvprev={}
    for s in d['saisons']:
        y=s['saison']; T=collections.defaultdict(list); lv={}
        plan={}
        for cl in r['data'][y-2026]['squads']['clubs'] if y>=2026 and y-2026<len(r['data']) else []: plan[cl['id']]=cl
        gs=collections.defaultdict(list)
        for q in s['spieler']:
            lv[q[c['verein']]]=q[c['liga']]
            if q[c['pos']]=='G': gs[q[c['verein']]].append((q[c['staerkeStart']],q[0],q[c['gs']]))
        for v,g in gs.items():
            if lv[v]!=1 or v not in plan or y<2028: continue
            g=sorted(g,reverse=True); P=plan[v].get('sep') or {}; tgt=P.get('strength'); 
            if not tgt: continue
            gap=g[0][0]-(tgt+.59)
            old=g[0][1] in last.get(v,set()); prom=lvprev.get(v,1)!=1
            D=[x for x in deals[(v,g[0][1])] if x['season']<=y]
            k='schwach' if gap<-1 else 'ok'
            tag=('Aufsteiger, ' if prom else '')+('Bestand' if old else 'neu')
            (cls if k=='schwach' else allc)[tag]+=1; G.append((gap,plan[v]['squad']['imp'],g[0][2]/max(1,sum(a[2] for a in g)),y,sum(a[0]*a[2] for a in g)/max(1,sum(a[2] for a in g))-(tgt+.59),D_NAT.get(g[0][1])))
            if k=='schwach':
                imps[plan[v]['squad']['imp']>=10]+=1
                ex.append((w,y,v,round(tgt+.59,1),[round(a,1) for a,_,_ in g[:2]],tag,plan[v]['squad']['imp'],D[-1]['date'][:7] if D else None,(D[-1]['q'],round(D[-1]['sal']/1000),round(P['players']/1000),D[-1]['ratio'],D[-1]['all'],D[-1]['years']) if D else None))
                if D: when[D[-1]['date'][5:7]]+=1
        last={v:{a[1] for a in g} for v,g in gs.items()}; lvprev=lv

m=st.mean
print('Abstand Nr1 zum Plan',m(a[0] for a in G),'n',len(G),'Einsatzanteil Nr1',m(a[2] for a in G))
print('je Jahr',{y:round(m(a[0] for a in G if a[3]==y),2) for y in range(2028,2038)})
for n,f in(('Importe>=10',lambda a:a[1]>=10),('8-9',lambda a:8<=a[1]<10),('<8',lambda a:a[1]<8)):
    x=[a for a in G if f(a)]; print(n,len(x),round(m(a[0] for a in x),2),'schwach',round(m(a[0]<-1 for a in x),2))
