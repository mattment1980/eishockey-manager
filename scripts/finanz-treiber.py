# P-08 Treiber-Analyse (Einnahmenwachstum, Marktwert-Faktoren, Fanbasis-Teilbeträge, Etatplan gegen Ist): python3 scripts/finanz-treiber.py <ordner mit diag-*.json>
import json, glob, sys, math, statistics as st
from collections import defaultdict
R = []
for f in glob.glob(sys.argv[1] + '/diag-*.json'):
    x = json.load(open(f))
    for r in x['rows']:
        r['seed'] = x['seed']; R.append(r)
R = [r for r in R if 'actRes' in r and r.get('actInc', 0) > 0 and 'mv' in r]
M = lambda xs: st.mean(xs) if xs else float('nan')
G = lambda xs: math.exp(M([math.log(max(1e-9, v)) for v in xs])) if xs else float('nan')
INC = ['tickets', 'playoffs', 'catering', 'merch', 'sponsors', 'media', 'subsidy', 'loges', 'rental', 'mediaOwn']
s0 = min(r['season'] for r in R); sN = max(r['season'] for r in R)
A = lambda L: [r for r in L if r['season'] <= s0 + 1]          # Saison 1–2
Z = lambda L: [r for r in L if r['season'] >= sN - 1]          # letzte zwei
W = lambda L, a, b: [r for r in L if s0 + a <= r['season'] - 0 < s0 + b]
pct = lambda a, b: 100 * (b / a - 1) if a else float('nan')

for lv in (1, 2, 3):
    L = [r for r in R if r['lv'] == lv]
    a, z = A(L), Z(L)
    print(f"\n=== Liga {lv}  ({len(L)} Vereinsjahre, Saison {s0}–{sN}) ===")
    ia, iz = M([r['actInc'] for r in a]), M([r['actInc'] for r in z])
    print(f"Einnahmen je Verein {ia/1e6:.2f} → {iz/1e6:.2f} Mio ({pct(ia, iz):+.0f} %)   Anteil am Wachstum je Posten:")
    for k in INC:
        va, vz = M([r['actual'].get(k, 0) for r in a]), M([r['actual'].get(k, 0) for r in z])
        if abs(vz - va) > 0.005 * ia: print(f"   {k:9} {va/1e6:6.2f} → {vz/1e6:6.2f}  ({pct(va, vz):+5.0f} %)  Beitrag {100*(vz-va)/(iz-ia):4.0f} %")
    # Marktwert-Zerlegung (log-Anteile)
    print("Marktwert (Sponsoring-Potenzial) – Wachstum je Faktor (geom. Mittel):")
    tot = math.log(G([r['mv']['total'] for r in z]) / G([r['mv']['total'] for r in a]))
    for k in ['league', 'location', 'type', 'fans', 'success', 'image', 'work']:
        fa, fz = G([r['mv'][k] for r in a]), G([r['mv'][k] for r in z])
        print(f"   {k:8} {fa:.3f} → {fz:.3f} ({pct(fa, fz):+5.1f} %)  Anteil {100*math.log(fz/fa)/tot if tot else 0:4.0f} %")
    print(f"   gesamt  {pct(math.exp(0), math.exp(tot)):+.1f} %")
    # Sponsoren ÷ Marktwert (Vertragsniveau relativ zum Potenzial)
    sa = M([r['actual'].get('sponsors', 0) / r['mv']['total'] for r in a]); sz = M([r['actual'].get('sponsors', 0) / r['mv']['total'] for r in z])
    da = M([sum(d['base'] for d in r['deals']) / r['mv']['total'] for r in a]); dz = M([sum(d['base'] for d in r['deals']) / r['mv']['total'] for r in z])
    la = M([M([d['loyalty'] for d in r['deals']]) for r in a if r['deals']]); lz = M([M([d['loyalty'] for d in r['deals']]) for r in z if r['deals']])
    print(f"Sponsoren-Ist ÷ Marktwert {sa:.2f} → {sz:.2f} ({pct(sa, sz):+.0f} %); Grundbeträge ÷ Marktwert {da:.2f} → {dz:.2f}; Ø Loyalität {la:.0f} → {lz:.0f}")
    # Fanbasis
    for nm, WW in [('S1-2', a), ('S5-8', W(L, 4, 8)), ('letzte', z)]:
        fb = [r for r in WW if 'fbChange' in r]
        parts = defaultdict(list)
        for r in fb:
            for k, v in r['fbChange']['parts'].items(): parts[k].append(v)
            parts['Rückkehr zur Mitte'].append(r['fbChange']['drift'])
        ps = ', '.join(f"{k.split()[0]} {M(v):+.2f}" for k, v in parts.items() if abs(M(v)) >= 0.05)
        print(f"Fanbasis {nm}: Ø {M([r['fanBase'] for r in WW]):.1f}, Δ/Saison {M([r['fbChange']['delta'] for r in fb]):+.2f}, Nachfrage/Platz {M([r['want'] for r in fb if r.get('want')]):.2f}, Ausl. {M([r['fill'] for r in fb if r.get('fill')]):.2f} | {ps}")
    # Halle und Preise
    ca, cz = M([r['cap'] for r in a]), M([r['cap'] for r in z])
    pa = M([r['actual'].get('tickets', 0) / max(1, r['tickAvg'] or 1) for r in a if r.get('tickAvg')]); pz = M([r['actual'].get('tickets', 0) / max(1, r['tickAvg'] or 1) for r in z if r.get('tickAvg')])
    print(f"Halle {ca:.0f} → {cz:.0f} ({pct(ca, cz):+.0f} %), Zuschauer/Spiel {M([r['tickAvg'] for r in a if r.get('tickAvg')]):.0f} → {M([r['tickAvg'] for r in z if r.get('tickAvg')]):.0f}, Ticket-€ je Ø-Zuschauer {pct(pa, pz):+.0f} %")
    print(f"Komfort {M([r['comfort'] for r in a]):.2f} → {M([r['comfort'] for r in z]):.2f}; Presse {M([r['fac']['press'] for r in a]):.2f} → {M([r['fac']['press'] for r in z]):.2f}; VIP {M([r['fac']['vip'] for r in a]):.2f} → {M([r['fac']['vip'] for r in z]):.2f}")
    for nm, WW in [('S1-2', a), ('S5-8', W(L, 4, 8)), ('letzte', z)]:
        hi = M([1 if (r['office'] or {}).get('marketing') == 'high' else 0 for r in WW]); lo = M([1 if (r['office'] or {}).get('marketing') == 'low' else 0 for r in WW])
        print(f"   KI-Marketing {nm}: hoch {100*hi:.0f} %, niedrig {100*lo:.0f} %;  Personal/Rahmen {M([r['pay0']/max(1,r['frame']) for r in WW]):.2f};  Polster Saisonstart Median {100*st.median([r['bal0']/max(1,r['revenuePrev']) for r in WW if r['revenuePrev']]):.0f} %;  Ergebnis {100*sum(r['actRes'] for r in WW)/sum(r['actInc'] for r in WW):.1f} %")
    # Plan gegen Ist je Posten (Etat-Plan expectedIncome)
    print("Etatplan (expectedIncome) gegen Ist, Saison 3 bis Ende:")
    P = [r for r in L if r['season'] >= s0 + 2]
    pairs = [('sponsors', ['sponsors']), ('matchday', ['tickets', 'catering', 'merch']), ('playoffs', ['playoffs']), ('media', ['media']), ('rental', ['rental', 'loges']), ('mediaOwn', ['mediaOwn']), ('backer', ['subsidy'])]
    tp = sum(r['expInc']['total'] for r in P); ti = sum(r['actInc'] for r in P)
    for pk, ik in pairs:
        p = sum(r['expInc'][pk] for r in P); i = sum(sum(r['actual'].get(k, 0) for k in ik) for r in P)
        if p or i: print(f"   {pk:9} Plan {p/len(P)/1e6:6.2f}  Ist {i/len(P)/1e6:6.2f}  Ist÷Plan {i/max(1,p):.2f}   Lücke-Anteil {100*(i-p)/(ti-tp):4.0f} %")
    print(f"   gesamt    Plan {tp/len(P)/1e6:6.2f}  Ist {ti/len(P)/1e6:6.2f}  Ist÷Plan {ti/tp:.2f}")
