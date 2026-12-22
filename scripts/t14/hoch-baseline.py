# T-14 S3 E3.51: Kennzahlen der Baseline ohne KI-Eingriffe aus den Aufzeichnungen von hochphasen.ts (Welten 11-18): python3 scripts/t14/hoch-baseline.py <ordner>
import sys
import json,statistics as S
def ph(xs,ins,m=6):
    out=[];n=0
    for x in xs+[None]:
        if x is not None and ins(x): n+=1; continue
        if n>=m: out.append(n)
        n=0
    return out
R={l:dict(calm=[],cab=[],trust=[],kc=0,ec=0,cs=0,rec=0,recn=0,means=[]) for l in (1,2,3)}
L={l:{'K':[], 'E':[]} for l in (1,2,3)}
for s in range(11,19):
    r=json.load(open(f'{sys.argv[1]}/t14-hoch-w{s}.json')); f=r['first']
    for ev in r['clubs'].values():
        by={}
        for e in ev:
            if e['wk'] and e['s']>f: by.setdefault(e['s'],[]).append(e)
        for y,w in by.items():
            q=R[w[0]['lv']]; q['cs']+=1; c=[e['calm'] for e in w]
            q['calm']+=c; q['cab']+=[e['cab']*e['env'] for e in w]; q['trust']+=[e['b'] for e in w]; q['means'].append(S.mean(c))
            k=ph(c,lambda v:v<-40); q['kc']+=bool(k); q['ec']+=bool(ph(c,lambda v:v>40))
            if k and y+1 in by: q['recn']+=1; q['rec']+=by[y+1][0]['calm']>-10
        seq=[e for y in sorted(by) for e in by[y]]
        for kk,ins in (('K',lambda v:v<-40),('E',lambda v:v>40)):
            n=0;lv=None
            for e in seq+[None]:
                if e and ins(e['calm']):
                    if n==0: lv=e['lv']
                    n+=1; continue
                if n>=6: L[lv][kk].append((n,e is not None))
                n=0
sh=lambda p,n:(lambda k:100*sum(x[0]>=n for x in k)/len(k) if k else float('nan'))([x for x in p if x[1] or x[0]>=n])
print('Baseline ohne KI-Eingriffe: Welten 11-18, Saisons 2-5, L1/L2/L3')
g=lambda f:' / '.join(f(R[l]) for l in (1,2,3))
print('Ruhe Schnitt:',g(lambda q:f"{S.mean(q['calm']):.1f}"))
print('Ruhe Streuung ueber Vereinswochen:',g(lambda q:f"{S.pstdev(q['calm']):.1f}"))
print('Ruhe Streuung der Saisonmittel je Verein:',g(lambda q:f"{S.pstdev(q['means']):.1f}"))
print('Kabine (mal Umfeld) Schnitt:',g(lambda q:f"{S.mean(q['cab']):.1f}"))
print('Vorstandsvertrauen Schnitt:',g(lambda q:f"{S.mean(q['trust']):.1f}"))
print('Kippende Vereine je 14 Vereine und Saison:',g(lambda q:f"{14*q['kc']/q['cs']:.2f}"))
print('Vereine mit Euphorie je 14 Vereine und Saison:',g(lambda q:f"{14*q['ec']/q['cs']:.2f}"))
print('Gekippte zum 1. Spieltag zurueck ueber -10 (%):',g(lambda q:f"{100*q['rec']/q['recn']:.0f} (von {q['recn']})"))
for kk,nm in (('K','Krise'),('E','Euphorie')):
    print(nm,'>=20/30/40/60 Spielwochen (%):',' | '.join(f"L{l} n {len(L[l][kk])}: "+'/'.join(f'{sh(L[l][kk],n):.0f}' for n in (20,30,40,60)) for l in (1,2,3)))
