import json,statistics as st
from collections import Counter,defaultdict
W={k:[json.load(open(f'/tmp/{k}/laeufe/basis-{y}.json')) for y in range(2026,2030)] for k in('l2','l3')}
W={k:[d['data'] if isinstance(d,dict) else d for d in v] for k,v in W.items()}
m=lambda x:round(st.mean(x),2) if x else None

for k,DD in W.items():
  print('=====',k)
  # chronisch
  for wi,D in enumerate(DD):
    run=defaultdict(int)
    hist=defaultdict(list)
    for i,s in enumerate(D):
      for c in s['clubs']: hist[c['id']].append((i,c['lv'],round(100*c['balance']/c['revenue'])))
    for cid,h in hist.items():
      best=cur=0
      for i,lv,r in h: cur=cur+1 if r<-8 else 0; best=max(best,cur)
      if best>=3: print('chronisch Welt',wi,cid,best,[(lv,r) for i,lv,r in h])
