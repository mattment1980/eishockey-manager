from lade import *
import gzip
pct=lambda a,b:round(100*a/b,1) if b else None
G={}  # detail geld
F=defaultdict(list)
for w in W:
  d=json.load(gzip.open(f's5-l8/detail/Basis-welt-{w}.json.gz'))
  for i,s in enumerate(d['saisons']):
    for c,g in s['geld'].items(): G[(w,c,i)]=g
  del d
print(json.dumps(G[(2026,'c-kas',3)])[:2500])
json.dump({f'{a}|{b}|{c}':v for (a,b,c),v in G.items()},open('geld.json','w'))
