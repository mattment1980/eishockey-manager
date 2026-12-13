"""T-12 Phase 2: Auswertung Block 1/2 (je Stellschraube: fein, grob, Extremleiter, Einstufung, Rangliste, Deckel).
   python3 scripts/t12/analyse2.py <block.jsonl> <basis-zusammenfassung.json> <ausgabe-präfix>
Siegchance zuerst: Favorit +1 und +2 Stärkepunkte (Logit über alle Paarungen, gepaart gegen dieselben Basis-Spiele), Heimsieg bei gleicher Stärke.
Rauschgrenze (Phase 1): Siegchance 2 Punkte; Tore 0,1; Anteile (Verlängerung, 10+, Ein-Tor, 3+) 1 Punkt.
"""
import json, sys, math, collections
src, basisf, out = sys.argv[1:4]
L = [json.loads(l) for l in open(src)]
B = json.load(open(basisf))
KNOWN = ('Uhr läuft', 'Torhüter: Paraden', 'Gegentore Torhüter', 'Schüsse gegen Torhüter', 'Torschütze', 'Spieler mit mehr Toren', 'mehr Überzahltore')
NOISE = {'p1': 2.0, 'p2': 2.0, 'heim': 2.0, 'goals': 0.1, 'ot': 1.0, 'ge10': 1.0, 'one': 1.0, 'big': 1.0, 'pim': 0.3, 'shots': 0.5}
def d(x, k):
    if k in ('p1', 'p2', 'heim'):
        return x['logit'][k] - x['logitBasis'][k] if 'logitBasis' in x else x['logit'][k] - B['logit'][k]
    if 'diff' in x: return x['diff'][k]['m']
    v = x['val'][k] - B['val'][k]
    return 100 * v if k in ('ot', 'one', 'big', 'ge10') else v
def ci(x, k):
    m = {'p1': 'fav1', 'p2': 'fav2', 'heim': 'heim'}.get(k, k)
    return x['diff'][m]['ci'] if 'diff' in x else float('nan')
def sig(x, k):
    """echte Wirkung: über der Rauschgrenze und Intervall ohne Null (bei Siegchance das Intervall der Spiele im Bereich)"""
    v = d(x, k); c = ci(x, k)
    return abs(v) >= NOISE[k] and (math.isnan(c) or abs(v) > c)
by = collections.defaultdict(list)
for x in L: by[x['key']].append(x)
rows = []
for key, xs in by.items():
    st = {x['label']: x for x in xs}
    f = lambda lab, k: d(st[lab], k) if lab in st else None
    fein = [x for x in xs if x['stufe'] == 'fein']; grob = [x for x in xs if x['stufe'] == 'grob']; ext = [x for x in xs if x['stufe'] in ('extrem', 'spanne', 'kurve', 'schalter')]
    allx = fein + grob + ext
    # Werkzeugfehler (keine Befunde): ungültige Platznummer bei K08_COVER, Heimvorteil 0 als „nicht gesetzt“
    tool = key.startswith('K08_COVER') or key.startswith('homeEdge')
    errs = 0 if tool else sum(len(x['errors']) for x in xs); hangs = sum(len(x['hangs']) for x in xs)
    newbad = collections.Counter(); absurd = collections.Counter()
    for x in xs:
        for kk, c in (x.get('books') or {}).items():
            if kk.startswith(KNOWN): continue
            (newbad if kk.startswith(('NaN', 'kein Sieger', 'Penaltyschießen im Playoff', 'SO ohne', 'Tor-Ereignisse', 'Summe Torschützen', 'Teamtore')) else absurd)[kk] += c
    # größter Ausschlag der Siegchance (Favorit +1, Heim) und der Tore über die ganze Leiter
    def maxabs(k, sel):
        vals = [(d(x, k), x['label']) for x in sel if not x['errors'] or x['n'] > 0]
        vals = [v for v in vals if v[0] is not None and not math.isnan(v[0])]
        return max(vals, key=lambda v: abs(v[0])) if vals else (0, '-')
    mp1 = maxabs('p1', allx); mh = maxabs('heim', allx); mg = maxabs('goals', allx)
    # Kippfaktor: kleinster Faktor (Abstand zu 1), ab dem Favorit +1 über 90 % oder unter 55 % (Stärke wirkt kaum noch) fällt
    kipp = None
    for x in sorted([x for x in ext if x.get('faktor') not in (None,)], key=lambda x: abs(math.log(abs(x['faktor']))) if x['faktor'] not in (0,) and x['faktor'] > 0 else 99):
        p = x['logit']['p1']
        if p >= 90 or p <= 55: kipp = x['label']; break
    p1x2 = st.get('×2', {}).get('logit', {}).get('p1'); p1d2 = st.get('÷2', {}).get('logit', {}).get('p1')
    gx2 = f('×2', 'goals')
    sig_fg = [k for x in fein + grob for k in NOISE if sig(x, k)]
    # heikel: ±10 % verschiebt eine Zielkennzahl um mehr als die halbe Breite ihres Zielbereichs (Liga 1) – und das über der Rauschgrenze
    HALF = {'goals': 0.2, 'ot': 2.5, 'one': 3.0, 'big': 3.0, 'ge10': 3.5, 'p1': 2.0, 'heim': 3.0}
    sig_f = [k for x in fein for k in HALF if sig(x, k) and abs(d(x, k)) >= HALF[k]]
    sig_e = [k for x in ext for k in NOISE if sig(x, k)]
    # Deckel: Wirkung ×10 ≈ ×100 (Tore und Siegchance), obwohl ×2 → ×10 noch wächst
    cap = ''
    if '×10' in st and '×100' in st and '×2' in st:
        for k in ('goals', 'p1'):
            a2, a10, a100 = f('×2', k), f('×10', k), f('×100', k)
            if abs(a10 - a2) > NOISE[k] and abs(a100 - a10) < NOISE[k]: cap += f'{k} bleibt ab ×10 stehen; '
    if '÷10' in st and '÷100' in st and '0' in st:
        pass
    klass = []
    if errs or hangs or newbad: klass.append('bricht')
    if not sig_fg and not sig_e: klass.append('tot')
    elif not sig_fg: klass.append('schwach')
    else:
        if sig_f: klass.append('heikel')
        g = [abs(d(x, 'p1')) for x in grob] + [abs(d(x, 'goals')) / 0.1 * 2 for x in grob]
        if max(g, default=0) >= 4: klass.append('Hebel')
        else: klass.append('normal')
    if cap: klass.append('gedeckelt')
    rows.append(dict(key=key, n=len(xs), klass=klass, fein_p1=[round(d(x, 'p1'), 1) for x in fein], grob_p1=[round(d(x, 'p1'), 1) for x in grob],
        grob_heim=[round(d(x, 'heim'), 1) for x in grob], grob_goals=[round(d(x, 'goals'), 2) for x in grob],
        absurd=dict(absurd), tool=tool, p1x2=p1x2, p1d2=p1d2, gx2=gx2, max_p1=mp1, max_heim=mh, max_goals=mg, kipp=kipp, cap=cap, errs=errs, hangs=hangs, newbad=dict(newbad),
        sig_fg=sorted(set(sig_fg)), sig_e=sorted(set(sig_e))))
json.dump(rows, open(out + '.json', 'w'), ensure_ascii=False, indent=0)
# Rangliste: größter Ausschlag Favorit +1, dann Tore
rank = sorted(rows, key=lambda r: (-abs(r['max_p1'][0]), -abs(r['max_goals'][0])))
cnt = collections.Counter(k for r in rows for k in r['klass'])
print('Stellschrauben', len(rows), dict(cnt))
fmt = lambda v: '–' if v is None else f'{v:.1f}'
print('\nTOP 30 nach größtem Ausschlag Siegchance Favorit +1 (Basis 68,4 %):')
for r in rank[:30]:
    print(f"{r['key'][:34]:34} max p1 {r['max_p1'][0]:+6.1f} ({r['max_p1'][1]:>8}) heim {r['max_heim'][0]:+6.1f} tore {r['max_goals'][0]:+6.2f} ({r['max_goals'][1]:>8}) ×2 p1 {fmt(r['p1x2'])} grob p1 {r['grob_p1']} {','.join(r['klass'])} {r['kipp'] or ''}")
print('\nTOT:', ' '.join(r['key'] for r in rows if 'tot' in r['klass']))
print('\nBRICHT:', [(r['key'], r['errs'], r['hangs'], r['newbad']) for r in rows if 'bricht' in r['klass']][:20])
print('\nHEIKEL (±10 % über Rauschgrenze):', [(r['key'], r['sig_fg']) for r in rows if 'heikel' in r['klass']])
print('\nDECKEL:', [(r['key'], r['cap']) for r in rows if r['cap']])
