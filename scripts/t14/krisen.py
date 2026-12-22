"""T-14 S3 Punkt 5: Tabelle der einzelnen Krisen (Ruhe < −40, mindestens 6 Spielwochen) aus `ergebnis.json` eines Welt-Laufs.
Je Krise: Saisonziel, Platz und Bilanz beim Beginn, letzte 5 Wochen davor, Endplatz, Fans/Vorstand/Kabine beim Beginn und im Schnitt.
  python3 -I scripts/t14/krisen.py <ergebnis.json> [erste gezählte Saison = 1]"""
import json, statistics as S, sys

d = json.load(open(sys.argv[1])); skip = int(sys.argv[2]) if len(sys.argv) > 2 else 1
GP = {'title': 2, 'semifinal': 3, 'quarterfinal': 6, 'prePlayoffs': 10, 'survival': 12}
ZIEL = {'title': 'Titel', 'semifinal': 'Halbfinale', 'quarterfinal': 'Viertelfinale', 'prePlayoffs': 'Pre-Playoffs', 'survival': 'Klassenerhalt'}

def phases(w):
    n = 0
    for i, x in enumerate(w + [0]):
        if x < -40: n += 1
        else:
            if n >= 6: yield i - n, i
            n = 0

for name, runs in [('Basis', d['basis']['laeufe'])] + [(v['key'], v['laeufe']) for v in d['varianten']]:
    rows = []
    for r in runs:
        for i, s in enumerate(r['data']):
            if i < skip: continue
            for l in s['leagues']:
                st = l.get('state')
                if not st or not st.get('measures'): continue
                for c, w in st['calm']['weeks'].items():
                    g = st['measures']['log'].get(c)
                    if not g: continue
                    L = g['w']
                    for a, b in phases(w):
                        x, e, m = L[min(a, len(L) - 1)], L[-1], L[a:b]
                        p = L[a - 6] if a > 5 else [0] * 7
                        rows.append((S.mean(w[a:b]), f"| {r['names'].get(c, c)} | {l['lv']} | {r['seed']}/{s['season']} | {ZIEL.get(g['goal'], '–')} ({GP.get(g['goal'], '–')}) | {a + 1} | {b - a} | {x[0]} | {e[0]} | {x[4]}/{x[5]}/{x[6]} | {x[4] - p[4]}/{x[5] - p[5]}/{x[6] - p[6]} | {S.mean(w[a:b]):.0f} | {x[1]:.0f} → {S.mean(z[1] for z in m):.0f} | {x[2]:.0f} → {S.mean(z[2] for z in m):.0f} | {x[3]:.0f} → {S.mean(z[3] for z in m):.0f} |"))
    print(f'## {name}: {len(rows)} Krisen\n')
    print('| Verein | Liga | Welt/Saison | Ziel (Platz) | ab Woche | Wochen | Platz Beginn | Platz Ende | S/V/N bis Beginn | letzte 6 Wochen | Ruhe Ø | Fans Beginn → Ø | Vorstand | Kabine |')
    print('|' + '---|' * 14)
    for _, t in sorted(rows): print(t)
    print()
