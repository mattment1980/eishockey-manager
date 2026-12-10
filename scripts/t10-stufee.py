"""
Teststrategie T-10, Stufe E (Mess-Code): Entscheidungen der KI gegen das Ergebnis, aus vorhandenen Läufen, ohne neue Rechnung.
  python3 scripts/t10-stufee.py <lauf> [<lauf mit Standbild nach 8 Saisons>]
Liest sim-ergebnisse/<lauf>/t10.json, ergebnis.json und (für E1) den Spielstand nach der letzten Saison unter stand/.
Schreibt sim-ergebnisse/<lauf>/stufe-e.md.
  E1 erwartet gegen eingetreten: Übernahmen (Wertansatz gegen Einsätze der Folgejahre), Kooperation (Zusage gegen Einsätze beim Partner),
     Akademie-Ausbau (Ertrag danach)
  E2 nie / immer gewählt (aus t10.md, hier nur Einbahnstraßen je Art)
  E3 Ablehnungsgründe je Art
  E4 Extremfälle: Sanierung, Polster > 30 %, Serienmeister
  E5 Gleichschritt: Anteil der Vereine einer Liga, die im selben Jahr dasselbe tun
"""
import json, sys, os, glob, statistics as st
from collections import defaultdict, Counter

run = sys.argv[1]
stand_run = sys.argv[2] if len(sys.argv) > 2 else run
D = os.path.join('sim-ergebnisse', run)
t10 = json.load(open(os.path.join(D, 't10.json')))
erg = json.load(open(os.path.join(D, 'ergebnis.json')))
raw = t10['raw']
runs = erg['basis']['laeufe']
out = [f'# T-10 Stufe E: Entscheidungen der KI gegen das Ergebnis ({run})', '']

def pct(x): return f'{round(100 * x)} %'
def f1(x): return f'{x:.1f}'.replace('.', ',')

# ── E1 ──
out += ['## E1 Erwartet gegen eingetreten', '']
worlds = {}
for f in glob.glob(os.path.join('sim-ergebnisse', stand_run, 'stand', 'basis-welt-*-s*.json')):
    seed = int(os.path.basename(f).split('-')[2]); n = int(f.rsplit('-s', 1)[1].split('.')[0])
    if seed not in worlds or n > worlds[seed][0]: worlds[seed] = (n, f)
players = {}
last_season = {}
for seed, (n, f) in worlds.items():
    w = json.load(open(f))
    last_season[seed] = w['season']
    for p in w['players']: players[(seed, p['id'])] = p

def games(seed, pid, seasons, club=None):
    p = players.get((seed, pid))
    if not p: return None
    gp = 0
    for c in p.get('career') or []:
        if c['season'] in seasons and c.get('regular'):
            if club is None or c['regular']['clubId'] == club: gp += c['regular']['gp']
    return gp

if worlds:
    keep = [r for r in raw if r['kind'] == 'keep' and r['seed'] in worlds and r['season'] + 3 < last_season[r['seed']]]
    rows = []
    for r in keep:
        yrs = range(r['season'] + 1, r['season'] + 4)
        g_club = games(r['seed'], r['ref'], yrs, r['club']); g_all = games(r['seed'], r['ref'], yrs)
        rows.append((r, g_club, g_all))
    ch = [x for x in rows if x[0]['chosen']]; no = [x for x in rows if not x[0]['chosen']]
    out += ['### Übernahmen aus dem Jahrgang (Spiele in den drei Folgesaisons)', '',
            f'{len(ch)} übernommen, {len(no)} abgelehnt (Entscheidungen bis drei Saisons vor dem Standbild).', '',
            '| Gruppe | Anzahl | noch in der Welt | Spiele je Saison beim Verein | Spiele je Saison irgendwo | ohne Profi-Einsatz |', '|---|---|---|---|---|---|']
    def grp(name, xs):
        alive = [x for x in xs if x[2] is not None]
        if not xs: return
        out.append(f'| {name} | {len(xs)} | {pct(len(alive) / len(xs))} | {f1(st.mean([x[1] for x in alive]) / 3) if alive else "–"} | {f1(st.mean([x[2] for x in alive]) / 3) if alive else "–"} | {pct(sum(1 for x in alive if x[2] == 0) / max(1, len(alive)))} |')
    if ch:
        vals = sorted(x[0].get('value', 0) for x in ch)
        q = [vals[int(len(vals) * k / 4)] for k in (1, 2, 3)]
        for i, (lo, hi) in enumerate([(-1e18, q[0]), (q[0], q[1]), (q[1], q[2]), (q[2], 1e18)]):
            grp(f'übernommen, Wertansatz Viertel {i + 1}', [x for x in ch if lo <= x[0].get('value', 0) < hi])
    for reason in sorted({x[0].get('reason') or '' for x in no}):
        grp(f'abgelehnt: {reason or "ohne Grund"}', [x for x in no if (x[0].get('reason') or '') == reason])
    out.append('')

    # Förderlizenz: Rückrufe (Zusage gegen Wirklichkeit); die Saisonstatistik führt einen Spieler nur bei einem Verein (mehr Spiele)
    loans = [r for r in raw if r['kind'] == 'loan' and r['chosen']]
    recalls = [r for r in raw if r['kind'] == 'recall' and r['chosen']]
    att_home = 0; n_att = 0
    for r in loans:
        p = players.get((r['seed'], r['ref']))
        if not p: continue
        e = [c for c in p.get('career') or [] if c['season'] == r['season'] and c.get('regular')]
        if e: n_att += 1; att_home += e[0]['regular']['clubId'] == r['club']
    months = Counter(r['option'] for r in recalls)
    out += ['### Förderlizenz: Abgaben und Rückrufe', '',
            f'- Abgaben {len(loans)}, Rückrufe {len(recalls)} ({pct(len(recalls) / max(1, len(loans)))}); Rückrufe nach Monat: ' + ', '.join(f'{m}: {n}' for m, n in sorted(months.items())) + '.',
            f'- Saison dem Stammverein zugerechnet (dort mehr Spiele als beim Partner): {att_home} von {n_att} ({pct(att_home / max(1, n_att))}).', '']
else:
    out += ['(kein Standbild – E1 übersprungen)', '']

# Akademie: Ertrag (Wert zum Zeitpunkt der Entscheidung) drei Jahre nach Ausbau gegen ohne Ausbau
ac = defaultdict(dict)
for r in raw:
    if r['kind'] == 'academy': ac[(r['seed'], r['club'])][r['season']] = r
diffs = {'ausbau': [], 'gleich': [], 'abbau': []}
for key, by in ac.items():
    for s, r in by.items():
        if s + 3 in by: diffs[r['option']].append(by[s + 3].get('value', 0) - r.get('value', 0))
out += ['### Akademie: Veränderung des Ertrags drei Jahre nach der Entscheidung', '', '| Entscheidung | Fälle | Ertrag danach minus vorher (Mittel, T€) |', '|---|---|---|']
for k, xs in diffs.items():
    if xs: out.append(f'| {k} | {len(xs)} | {round(st.mean(xs) / 1000)} |')
out.append('')

# ── E2/E3 ──
dec = t10['decisions']
by_kind = defaultdict(Counter)
for k, n in dec.items():
    kind, option, chosen, reason = k.split('|', 3)
    by_kind[kind][(chosen, reason if chosen == 'nein' else '')] += n
out += ['## E2/E3 Wahl und Ablehnungsgründe je Art (je Welt und Saison)', '', '| Art | gewählt | abgelehnt | häufigste Gründe |', '|---|---|---|---|']
for kind, c in sorted(by_kind.items()):
    yes = sum(n for (ch, _), n in c.items() if ch == 'ja'); no = sum(n for (ch, _), n in c.items() if ch == 'nein')
    top = ', '.join(f'{r or "–"} {round(n)}' for (ch, r), n in c.most_common() if ch == 'nein')
    out.append(f'| {kind} | {round(yes, 1)} | {round(no, 1)} | {top[:200]} |')
out.append('')

# ── E4 ──
out += ['## E4 Extremfälle', '']
champs = defaultdict(list); fat = []; restr = []
for l in runs:
    seed = l['seed']
    for s in l['data']:
        for c in s['clubs']:
            if c.get('champion'): champs[(seed, c['lv'])].append(c['id'])
            if c.get('income') and c['balance'] / c['income'] > 0.3: fat.append((seed, s['season'], c['id'], c['lv'], c['balance'] / c['income']))
            if c.get('restructuring'): restr.append((seed, s['season'], c['id'], c['lv']))
serial = []
for (seed, lv), ids in champs.items():
    for cid, n in Counter(ids).items():
        if n >= 3: serial.append((seed, lv, cid, n, len(ids)))
fat_clubs = Counter((x[0], x[2], x[3]) for x in fat)
out += [f'- **Polster über 30 % vom Umsatz:** {len(fat)} Vereins-Saisons, {len(fat_clubs)} Vereine; nach Liga: {dict(Counter(x[3] for x in fat))}. Dauerhaft (≥ 4 Saisons): {sum(1 for n in fat_clubs.values() if n >= 4)} Vereine.',
        f'- **Sanierungsfälle (Vereins-Saisons):** {len(restr)}; nach Liga: {dict(Counter(x[3] for x in restr))}.',
        f'- **Serienmeister (≥ 3 Titel in {erg["saisons"]} Saisons):** ' + ('; '.join(f'Welt {s} Liga {lv}: {cid} {n} von {t}' for s, lv, cid, n, t in serial) or 'keiner') + '.', '']
# Verlauf der Eskalationsstufen bei den Polster-Vereinen
stage = defaultdict(list)
for r in raw:
    if r['kind'] == 'stage': stage[(r['seed'], r['club'])].append((r['season'], r['option']))
fatv = [k for k, n in fat_clubs.items() if n >= 4]
if fatv:
    out.append('Dauer-Polster-Vereine, Eskalationsstufen im Verlauf: ' + '; '.join(f'{cid} (L{lv}): ' + (' '.join(f'{s % 100}:{o}' for s, o in sorted(stage[(seed, cid)])) or 'nie') for seed, cid, lv in fatv[:8]))
    out.append('')

# ── E5 ──
out += ['## E5 Gleichschritt (Anteil der Vereine einer Liga, die im selben Jahr dasselbe tun; Höchstwert über Welten und Saisons)', '']
clubs_per = defaultdict(set)
for l in runs:
    for s in l['data']:
        for c in s['clubs']: clubs_per[(l['seed'], s['season'], c['lv'])].add(c['id'])
acts = defaultdict(set)
for r in raw:
    if not r['chosen'] or r.get('lv') not in (1, 2, 3): continue
    if r['kind'] == 'academy': key = f'Akademie {r["option"]}'
    elif r['kind'] == 'venue': key = 'Hallenbau'
    elif r['kind'] == 'stage': key = 'Eskalation hoch' if r['option'][0] < r['option'][-1] else 'Eskalation runter'
    elif r['kind'] == 'coop': key = 'Kooperation geschlossen'
    else: continue
    acts[(key, r['seed'], r['season'], r['lv'])].add(r['club'])
mx = defaultdict(lambda: (0, None))
for (key, seed, s, lv), ids in acts.items():
    n = len(clubs_per.get((seed, s, lv), ())) or 1
    share = len(ids) / n
    if share > mx[(key, lv)][0]: mx[(key, lv)] = (share, f'Welt {seed} Saison {s}')
out += ['| Handlung | Liga | höchster Anteil | wann |', '|---|---|---|---|']
for (key, lv), (share, when) in sorted(mx.items()):
    out.append(f'| {key} | {lv} | {pct(share)} | {when} |')
out.append('')

ups = defaultdict(set); downs = defaultdict(set)
for r in raw:
    if r['kind'] == 'stage' and r.get('lv') in (1, 2, 3):
        (ups if r['option'][0] < r['option'][-1] else downs)[(r['seed'], r['season'], r['lv'])].add(r['club'])
flip = Counter(); total = Counter()
for k, ids in ups.items():
    flip[k[2]] += len(ids & downs.get(k, set())); total[k[2]] += len(clubs_per.get(k, ()))
out += ['', 'Eskalation hoch und wieder runter in derselben Saison (Vereins-Saisons): ' + ', '.join(f'Liga {lv} {flip[lv]} von {total[lv]}' for lv in (1, 2, 3)), '']

open(os.path.join(D, 'stufe-e.md'), 'w').write('\n'.join(out))
print('\n'.join(out))
