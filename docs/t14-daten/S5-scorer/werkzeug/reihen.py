import json,gzip,statistics as st,collections
def load(w): return json.load(gzip.open(f'/home/claude/s5l5/detail/Basis-welt-{w}.json.gz'))
P=collections.defaultdict(list); R=collections.defaultdict(list); T=collections.defaultdict(list)
for w in (2026,2027,2028,2029):
    d=load(w); c={n:i for i,n in enumerate(d['spalten']['spieler'])}
    for s in d['saisons'][1:]:
        G=collections.defaultdict(lambda:[0,0,0]); 
        for l,lid in((1,'de-1'),(2,'de-2')):
            tot=[r[5]+r[6] for r in s['spiel'] if r[1]==lid and r[2]=='regular']; T[(l,'tore')].append(st.mean(tot))
            pp=[r[24] if False else 0 for r in []]
        rows=[]
        for q in s['spieler']:
            l=q[c['liga']]
            if l not in(1,2,3) or q[c['pos']]=='G' or q[c['sp']]<10: continue
            g='D' if q[c['pos']] in('LD','RD') else 'F'
            rows.append((l,q[c['verein']],g,q[c['staerkeStart']],q[c['sp']],q[c['t']],q[c['a']],q[c['toi']]/q[c['sp']]/60,q[c['sog']],q[c['pos']]))
        for l in(1,2,3):
            x=[r for r in rows if r[0]==l]; x.sort(key=lambda r:-(r[5]+r[6])); clubs=collections.defaultdict(list)
            for r in x: clubs[r[1]].append(r)
            n=len(clubs)
            top=x[:round(16*n/14)]
            P[(l,'q')].append(st.mean(r[3] for r in top)); P[(l,'toi')].append(st.mean(r[7] for r in top)); P[(l,'sp')].append(st.mean(r[4] for r in top)); P[(l,'tA')].append(sum(r[6] for r in top)/sum(r[5] for r in top))
            cc=collections.Counter(r[1] for r in top); P[(l,'max je Verein')].append(max(cc.values())); P[(l,'Vereine')].append(len(cc))
            # rang im team nach punkten
            for v,y in clubs.items():
                tg=sum(r[5] for r in y); tp=sum(r[5]+r[6] for r in y)
                ys=sorted(y,key=lambda r:-(r[5]+r[6]))
                for i in (0,2,5): R[(l,i,'anteil')].append((ys[i][5]+ys[i][6])/tg)
                f=sorted([r for r in y if r[2]=='F'],key=lambda r:-r[7]); 
                for i in range(4):
                    z=f[3*i:3*i+3]
                    if len(z)==3: R[(l,i,'toi')].append(st.mean(r[7] for r in z)); R[(l,i,'pkt')].append(sum(r[5]+r[6] for r in z)/tg)
                R[(l,0,'staerke1-3')].append(st.mean(r[3] for r in f[:3])-st.mean(r[3] for r in f[6:9]) if len(f)>8 else 0)
for l in(1,2,3): print('Liga',l,{k[1]:round(st.mean(v),2) for k,v in P.items() if k[0]==l}); print('   ',{f'{k[2]}{k[1]+1}':round(st.mean(v),3) for k,v in R.items() if k[0]==l})
