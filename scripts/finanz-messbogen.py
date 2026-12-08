# K-13 Messbogen: python3 scripts/finanz-messbogen.py <ordner> [<ordner> …] (diag-*.json aus scripts/finanz-diagnose.ts)
# Je Liga und Fenster: Ergebnis, Polster und Minus zu Saisonbeginn, Einnahmen je Verein, Fanbasis, Auslastung, Nachfrage/Platz,
# Personal/Umsatz; Liga 3 schwächstes Drittel (nach Umsatz); Insolvenzen; Aufsteiger halten die Klasse.
import json, glob, sys, statistics as st
M = lambda xs: st.mean(xs) if xs else float('nan')
Md = lambda xs: st.median(xs) if xs else float('nan')
def load(d):
    R, EV = [], []
    for f in sorted(glob.glob(d + '/diag-*.json')):
        x = json.load(open(f))
        for r in x['rows']: r['seed'] = x['seed']; R.append(r)
        for e in x.get('events', []): e['seed'] = x['seed']; EV.append(e)
    return [r for r in R if 'actRes' in r and r.get('actInc', 0) > 0], EV
for d in sys.argv[1:]:
    R, EV = load(d)
    s0 = min(r['season'] for r in R)
    print(f"\n##### {d}: {len(R)} Vereinsjahre, Welten {sorted(set(r['seed'] for r in R))}")
    print("Liga Fenster | Ergebnis | Polster Start (Median) | Minus Start | Einnahmen Mio | Fanbasis | Ausl. | Nachfr./Platz | Personal/Umsatz")
    for lv in (1, 2, 3):
        L = [r for r in R if r['lv'] == lv]
        for a, b in [(0, 2), (4, 8), (8, 12)]:
            W = [r for r in L if s0 + a <= r['season'] < s0 + b]
            if not W: continue
            print(f"L{lv} S{a+1:>2}-{b:<2} | {100*sum(r['actRes'] for r in W)/sum(r['actInc'] for r in W):5.1f} % | {100*Md([r['bal0']/r['revenuePrev'] for r in W if r.get('revenuePrev')]):5.0f} % | {100*M([r['bal0'] < 0 for r in W]):4.0f} % | {M([r['actInc'] for r in W])/1e6:6.2f} | {M([r['fanBase'] for r in W]):5.1f} | {M([r['fill'] for r in W if r.get('fill')]):.2f} | {M([r['want'] for r in W if r.get('want')]):.2f} | {100*sum(r['pay0'] for r in W)/sum(r['actInc'] for r in W):4.1f} %")
    L3 = [r for r in R if r['lv'] == 3 and r['season'] >= s0 + 4]
    weak = []
    for s in sorted(set(r['season'] for r in L3)):
        S = sorted([r for r in L3 if r['season'] == s], key=lambda r: r['actInc'])
        weak += S[:len(S) // 3]
    print(f"L3 schwächstes Drittel (nach Umsatz, S5–12): Ergebnis {100*sum(r['actRes'] for r in weak)/sum(r['actInc'] for r in weak):.1f} %, Minus zu Saisonbeginn {100*M([r['bal0'] < 0 for r in weak]):.0f} %")
    nw, ns = len(set(r['seed'] for r in R)), len(set(r['season'] for r in R))
    ins = sum(1 for e in EV if e['text'].startswith('Insolvenz'))
    print(f"Insolvenzen {ins} ({10*ins/nw/ns:.1f} je Welt und 10 Saisons)")
    idx = {(r['seed'], r['id'], r['season']): r for r in R}
    for lv in (1, 2):
        up = [r for r in R if r['lv'] == lv and (p := idx.get((r['seed'], r['id'], r['season'] - 1))) and p['lv'] == lv + 1]
        stay = [r for r in up if r.get('lvNext') == lv]
        if up: print(f"Aufsteiger L{lv} halten die Klasse: {len(stay)}/{len(up)}")
