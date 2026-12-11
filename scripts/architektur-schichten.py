"""
Schichten-Analyse für packages/core (P-10 Block C): Wie viele Importe gingen bei einer gegebenen Zuordnung der Dateien zu
Bereichen „nach oben“ (= möglicher Kreis zwischen Bereichen)? Liest nur, ändert nichts.

  python3 scripts/architektur-schichten.py [zuordnung.json] [--reihenfolge a,b,c,…] [--alle]

- Ohne --reihenfolge sucht das Skript die Reihenfolge der Bereiche mit den wenigsten Importen nach oben (lokale Suche,
  300 Startpunkte, fester Zufall). 'base' liegt immer ganz unten und darf nichts außer config/content importieren.
- Gezählt wird jede `from '…'`-Zeile mit relativem Pfad (auch `import type` – reine Typ-Importe erzeugen zur Laufzeit keinen
  Kreis, sind aber Kopplung; siehe --ohne-typen). config/ und content/ sind neutral (zählen nicht).
- Ausgabe: Verstöße je Bereichspaar mit allen betroffenen Dateien.
"""
import json, os, re, sys, random, collections

args = sys.argv[1:]
path = next((a for a in args if a.endswith('.json')), 'scripts/architektur-schichten.json')
fixed = next((args[i + 1] for i, a in enumerate(args) if a == '--reihenfolge'), None)
no_types = '--ohne-typen' in args
cfg = json.load(open(path))
root = 'packages/core/src'
M = {}
for d, names in cfg['files'].items():
    for n in names.split(): M[n] = d
dirs = cfg['dirs']

def dom(p):
    rel = os.path.relpath(p, root)
    if rel in M: return M[rel]
    parts = rel.split(os.sep)
    if len(parts) > 1: return dirs.get(parts[0], '?' + parts[0])
    return M.get(parts[0][:-3], '?' + parts[0][:-3])

G = collections.defaultdict(list)
imp = re.compile(r"^\s*(import|export)\s+(type\s+)?[^'\"]*from\s+'(\.[^']+)'", re.M)
for dp, _, fs in os.walk(root):
    for f in fs:
        if not f.endswith('.ts'): continue
        p = os.path.join(dp, f); a = dom(p)
        if a in ('?index', 'config', 'content'): continue
        for m in imp.finditer(open(p, encoding='utf-8').read()):
            if no_types and m.group(2): continue
            t = os.path.normpath(os.path.join(dp, m.group(3)))
            if not t.endswith('.ts'): t += '.ts'
            b = dom(t)
            if a != b and b not in ('config', 'content'):
                G[(a, b)].append(os.path.relpath(p, root) + ' → ' + os.path.relpath(t, root))

unknown = sorted({d for e in G for d in e if d.startswith('?')})
if unknown: print('Ohne Zuordnung:', unknown)
W = {e: len(v) for e, v in G.items()}
doms = sorted({d for e in W for d in e if d != 'base'})
def cost(o):
    r = {d: i for i, d in enumerate(o)}
    return sum(w for (a, b), w in W.items() if a != 'base' and b != 'base' and r[b] > r[a])
if fixed:
    order = fixed.split(',')
else:
    random.seed(1); best = None
    for _ in range(300):
        o = doms[:]; random.shuffle(o); c = cost(o); better = True
        while better:
            better = False
            for i in range(len(o)):
                for j in range(len(o)):
                    if i == j: continue
                    n = o[:]; x = n.pop(i); n.insert(j, x); cn = cost(n)
                    if cn < c: o, c, better = n, cn, True
        if best is None or c < best[0]: best = (c, o)
    order = best[1]
r = {d: i for i, d in enumerate(order)}
base_up = [(b, W[(a, b)]) for (a, b) in W if a == 'base']
print('base importiert aus höheren Bereichen:', base_up or 'nichts')
print('Reihenfolge (unten → oben): base < ' + ' < '.join(order))
viol = [(a, b) for (a, b) in W if a != 'base' and b != 'base' and r.get(b, 99) > r.get(a, 99)]
print('Importe nach oben:', sum(W[e] for e in viol), 'in', len(viol), 'Bereichspaaren')
for e in sorted(viol, key=lambda e: -W[e]):
    print(f'  {e[0]} → {e[1]} ({W[e]}):')
    for x in G[e]: print('      ' + x)
