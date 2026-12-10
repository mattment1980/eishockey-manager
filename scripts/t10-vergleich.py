"""
T-10 Stufe D (Mess-Code): Varianten eines simlab-Laufs gegen die Basis als kompakte Tabelle – Leitplanken, Wirtschaft und K-18 Jugend.
  python3 scripts/t10-vergleich.py <lauf> [--alle] [--namen 'name1,name2,…']
Spalte je Variante: Wert (Unterschied zur Basis, * = echt laut simlab-Urteil). Schreibt sim-ergebnisse/<lauf>/vergleich.md.
"""
import json, sys, os

run = sys.argv[1]
alle = '--alle' in sys.argv
names = None
if '--namen' in sys.argv: names = sys.argv[sys.argv.index('--namen') + 1].split(',')
d = json.load(open(os.path.join('sim-ergebnisse', run, 'ergebnis.json')))
KEYS = [
    'Insolvenzen pro Welt', 'Sanierungsfälle', 'Aufsteiger hält die Klasse', 'Kontostand Saisonende in % vom Umsatz', 'Jahresüberschuss in % vom Umsatz',
    'Personalkosten-Anteil', 'Gehaltsrahmen ausgeschöpft', 'Stärke-Drift', 'Weltschnitt der Stärke', 'Verschiedene Meister', 'Vereine mit Kontostand im Minus',
    'Durchschnittsstärke der Liga', 'Junge Deutsche (U23) im Kader', 'Eigengewächse unter den 18', 'Eiszeit der eigenen U23', 'Übernahmen aus der eigenen Jugend',
    'Gehalt junger Deutscher', 'Deutsche U23-Feldspieler ab Stärke 11', 'Vereinslose deutsche U23: Stärke unter 9', 'Kooperationen je Saison', 'Vereine unter dem Mindeststandard',
    'Stärkekosten der Regel', 'Regel bindet', 'Pflichtplätze: Platzhalter', 'Eigengewächse im letzten Vertragsjahr', 'Liga 3: Kadergröße', 'Liga 3: Anteil Deutscher',
    'Vereine in Eskalationsstufe 2', 'Ausbildungsentschädigung', 'Spieler in der Welt', 'Vereinslose deutsche U21',
]
base = {z['key']: z for z in d['basis']['zeilen']}
vars_ = d['varianten']
label = lambda v, i: (names[i] if names and i < len(names) else json.dumps(v['params'], ensure_ascii=False)[:40])
def fmt(x):
    if x is None: return '–'
    a = abs(x)
    s = f'{x:.0f}' if a >= 100 else f'{x:.1f}' if a >= 10 else f'{x:.2f}'
    return s.replace('.', ',')
rows = []
for k, z in base.items():
    if not alle and not any(z['label'].startswith(key) for key in KEYS): continue
    cells = []
    for v in vars_:
        r = next((x for x in v['zeilen'] if x['line']['key'] == k), None)
        if not r: cells.append('–'); continue
        star = '*' if r['verdict'].startswith('echt') else ''
        cells.append(f"{fmt(r['variant']['value'])} ({'+' if r['diff'] >= 0 else ''}{fmt(r['diff'])}{star})")
    rows.append(f"| {z['label'][:48]} | {z['liga']} | {fmt(z['value'])} | " + ' | '.join(cells) + f" | {z.get('ziel', '')} |")
head = '| Kennzahl | Liga | Basis | ' + ' | '.join(label(v, i) for i, v in enumerate(vars_)) + ' | Ziel |'
out = [f'# Vergleich {run} ({d["saisons"]} Saisons, Welten {", ".join(map(str, d["seeds"]))})', '', '`*` = Unterschied echt (Intervall ohne 0)', '', head, '|' + '---|' * (len(vars_) + 4)] + rows
open(os.path.join('sim-ergebnisse', run, 'vergleich.md'), 'w').write('\n'.join(out))
print('\n'.join(out))
