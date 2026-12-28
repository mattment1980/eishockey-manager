import json,statistics as st,collections
D=[];dec=collections.Counter();yrs=0
for w in (2026,2027,2028,2029):
    r=json.load(open(f'/home/claude/s5l6/laeufe/basis-{w}.json'))
    for s in r['data'][2:]:
        yrs+=1; D+=s['squads']['deals']
        for k,v in s['t10']['decisions'].items():
            if k.startswith('slot|'): dec[k]+=v
print('Gründe offene Plätze je Welt-Saison'); 
for l in('F1','D1','G1','F2','D2','G2'): print(l,{k.split('|')[3]:round(v/yrs,1) for k,v in dec.items() if k.split('|')[1]==l})
print('Abschlüsse Liga 1: Gruppe, Stärke, Zahl je Weltsaison, Ø Gehalt, Gehalt/Basispreis, Bieter')
for g in 'FDG':
    for lo in(10,11,12,13,14):
        x=[d for d in D if d['lv']==1 and d['g']==g and lo<=d['q']<lo+1]
        if x: print(g,lo,round(len(x)/yrs,1),round(st.mean(d['sal'] for d in x)/1000),round(st.mean(d['ratio'] for d in x),2),round(st.mean(d['all'] for d in x),2),'imp',round(st.mean(d['imp'] for d in x),2),'alter',round(st.mean(d['age'] for d in x),1))
