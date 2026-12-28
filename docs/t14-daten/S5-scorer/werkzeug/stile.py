import json,gzip,statistics as st,collections
S=collections.defaultdict(lambda:collections.defaultdict(list)); pp=collections.defaultdict(list); ppsh=[]
for w in (2026,2027,2028,2029):
    d=json.load(gzip.open(f'/home/claude/s5l5/detail/Basis-welt-{w}.json.gz')); e=json.load(gzip.open(f'/home/claude/s5l5/detail/Basis-welt-{w}-endwelt.json.gz'))
    c={n:i for i,n in enumerate(d['spalten']['spieler'])}
    sty={x['id']:x['matchplan']['tactics'] for x in e['clubs'] if x.get('matchplan')}
    if w==2026: print(json.dumps(next(iter(sty.values()))), '| dist', collections.Counter(json.dumps(x['matchplan'].get('iceTime') or x['matchplan'].get('distribution') or x['matchplan'].get('usage')) for x in e['clubs'] if x.get('matchplan')), list(e['clubs'][0]['matchplan'].keys()))
    for s in d['saisons'][1:]:
        A=collections.defaultdict(lambda:[0]*7); lid={}
        for x in s['spiel']:
            if x[2]!='regular': continue
            l=x[1][:4]; pp[(l,s['saison'])].append((x[26]+x[27])/2)
            for me,ot,g,ga,u,ug,ut,ps in((x[3],x[4],x[5],x[6],x[26],x[27],x[28],x[36]),(x[4],x[3],x[6],x[5],x[27],x[26],x[29],x[37])):
                a=A[me]; a[0]+=1; a[1]+=g; a[2]+=ga; a[3]+=u; a[4]+=ug; a[5]+=ut; lid[me]=l
        n=collections.Counter()
        for q in s['spieler']:
            if q[c['pos']]!='G' and q[c['t']]+q[c['a']]>=50: n[q[c['verein']]]+=1
        for v,a in A.items():
            if v in sty:
                t=sty[v]; k=(lid[v],t['forecheck'],t.get('forecheckIntensity'),t.get('breakout'),t.get('tempo'))
                S[k]['tf'].append(a[1]/a[0]);S[k]['ga'].append(a[2]/a[0]);S[k]['pp'].append(a[3]/a[0]);S[k]['pk'].append(a[4]/a[0]);S[k]['n'].append(n[v]);S[k]['pg'].append(a[5]/a[0])
for l in('de-1','de-2','de-3'):
    print(l,'PP je Team',round(st.mean(x for k,v in pp.items() if k[0]==l for x in v),2))
    for k,v in sorted(S.items(),key=lambda z:-len(z[1]['n'])):
        if k[0]==l and len(v['n'])>8: print('  ',k[1:],len(v['n']),*(f'{a}={st.mean(v[a]):.2f}' for a in('tf','ga','pp','pk','pg','n')))
