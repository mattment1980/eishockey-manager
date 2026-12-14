"""B21-Prototyp: Tabelle aus <ordner>/b21.jsonl und basis-zusammenfassung.json.
   python3 scripts/t12/auswertung-b21.py t12-ergebnisse/b21 [b21.jsonl]
Abnahme = Siegchance des Abwehr-Teams; Favorit +1 = Logit der Stärkekurve; Werte der Profile = Siegchance mit Profil
minus ohne Profil, beide gepaart gegen die Basis (Punkte)."""
import json, sys, os

d = sys.argv[1]
rows = [json.loads(l) for l in open(os.path.join(d, sys.argv[2] if len(sys.argv) > 2 else 'b21.jsonl')) if l.strip()]
basis = json.load(open(os.path.join(d, 'basis-zusammenfassung.json')))
by = {}
for r in rows:
    by.setdefault(r['key'], {})[r['id'].split('|')[1]] = r


def f(x, n=1):
    return '–' if x is None else f'{x:.{n}f}'.replace('.', ',')


print('| Einstellung | Abwehr-Team gewinnt | Favorit +1 | Tore | 10+-Spiele | Schüsse | Trefferquote | Wert Abwehr-Profil | Wert Torschuss |')
print('|---|---|---|---|---|---|---|---|---|')
for key, v in by.items():
    k = v.get('Kurve')
    src = k if k else {'val': basis['val'], 'logit': basis['logit'], 'diff': None}
    val = src['val']
    ab = v.get('Gleichgewicht')
    base_pw = k['diff']['pWin']['m'] if k and k.get('diff') else 0.0
    wert = lambda x: (v[x]['diff']['pWin']['m'] - base_pw) if x in v and v[x].get('diff') else None
    quote = 100 * val['goals'] / val['shots'] if val.get('shots') else None
    print(f"| {key} | {f(100 * ab['val']['pWin']) + ' %' if ab else '–'} | {f(src['logit']['p1'])} % | {f(val['goals'], 2)} | {f(100 * val['ge10'])} % "
          f"| {f(val['shots'])} | {f(quote)} % | {f(wert('Abwehr'))} | {f(wert('Torschuss'))} |")
