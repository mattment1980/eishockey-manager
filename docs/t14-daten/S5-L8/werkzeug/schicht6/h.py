from lade import *
# Fanbasis: Vereine, die durchgehend in einer Liga blieben; Zuwachs je Saison nach Ausschöpfung/ Ausverkauft
for l in(1,2,3):
  d=[(r['i'],r['next']['c']['fans']-r['c']['fans'],r) for r in R if r['c'] and r['lv']==l and r['next'] and r['next']['c'] and r['next']['lv']==l]
  print(l,'Zuwachs/Saison 1-3',round(st.mean(x[1] for x in d if x[0]<=2),2),'4-7',round(st.mean(x[1] for x in d if 3<=x[0]<=6),2),'8-11',round(st.mean(x[1] for x in d if x[0]>=7),2),
   '| Aufsteiger-Effekt: bleibt',len(d))
  hi=[x[1] for x in d if x[2]['c']['fill']>=.95]; lo=[x[1] for x in d if x[2]['c']['fill']<.8]; print('  voll',round(st.mean(hi),2),len(hi),'halbleer',round(st.mean(lo),2) if lo else None,len(lo))
al=[round(st.mean(r['c']['fans'] for r in R if r['i']==i and r['c'] and r['lv']<=3),1) for i in range(12)]; print('alle 54 Vereine',al)
