# Vergleich von Finanz-Diagnosen (scripts/finanz-diagnose.ts): python3 scripts/finanz-vergleich.py <ordner1> <ordner2> … (je Ordner diag-<welt>.json)
import json,glob,statistics as st,sys
from collections import defaultdict
def load(d):
    R=[];EV=[]
    for f in glob.glob(d+'/*.json'):
        x=json.load(open(f))
        for r in x['rows']: r['seed']=x['seed']; R.append(r)
        for e in x['events']: e['seed']=x['seed']; EV.append(e)
    return [r for r in R if 'actRes' in r and r['actInc']>0],EV,[r for r in R if 'actRes' in r]
M=lambda xs: st.mean(xs) if xs else float('nan')
for name in sys.argv[1:]:
    R,EV,ALL=load(name)
    idx={(r['seed'],r['id'],r['season']):r for r in ALL}
    print(f"\n##### {name}: {len(R)} Vereinsjahre, Welten {sorted(set(r['seed'] for r in R))}")
    for lv in (1,2,3):
        L=[r for r in R if r['lv']==lv]; s0=min(r['season'] for r in L)
        for a,b in [(0,4),(4,8),(8,12)]:
            W=[r for r in L if s0+a<=r['season']<s0+b]
            print(f"  L{lv} S{a+1}-{b}: Ergebnis {100*sum(r['actRes'] for r in W)/sum(r['actInc'] for r in W):5.1f}%  Verlust {100*M([r['actRes']<0 for r in W]):3.0f}%  Konto<0 {100*M([r['balEnd']<0 for r in W]):3.0f}%  Kontostand Median {100*st.median([r['balEnd']/max(1,r['revenuePrev']) for r in W]):5.1f}%  Personal/Umsatz {100*sum(r['pay0'] for r in W)/sum(r['actInc'] for r in W):4.1f}%  Rahmen ausg. {100*sum(r['pay0'] for r in W)/max(1,sum(r['frame'] for r in W)):4.0f}%")
    L3=[r for r in R if r['lv']==3]
    neg=[r for r in L3 if r['balEnd']<0]
    rec=sum(1 for r in neg if (n:=idx.get((r['seed'],r['id'],r['season']+1))) and n['lv']==3 and n['balEnd']>=0)
    stay=sum(1 for r in neg if (n:=idx.get((r['seed'],r['id'],r['season']+1))) and n['lv']==3 and n['balEnd']<0)
    print(f"  L3 Minus-Jahre {len(neg)}: Folgejahr erholt {rec}, bleibt im Minus {stay}  → Erholungsquote {100*rec/max(1,rec+stay):.0f}%")
    from collections import Counter
    c=Counter(e['text'].split(':')[0] for e in EV)
    nw=len(set(r['seed'] for r in R)); ns=len(set(r['season'] for r in R))
    print(f"  Ereignisse {dict(c)} → Insolvenzen je Welt und 10 Saisons {10*c.get('Insolvenz',0)/nw/ns:.1f}, Zwangsabstiege {10*c.get('Zwangsabstieg',0)/nw/ns:.1f}")
    for t in ['tradition','patron','development','promoted']:
        g=[r for r in L3 if r['profile']==t]
        print(f"   L3 {t:12} Ergebnis {100*sum(r['actRes'] for r in g)/sum(r['actInc'] for r in g):5.1f}%  Konto<0 {100*M([r['balEnd']<0 for r in g]):3.0f}%")
    pl=[r for r in L3]; print(f"  L3 Playoff-Einnahmen Plan {M([r['plan'].get('playoffs',0) for r in pl])/1e3:.0f} / Ist {M([r['actual'].get('playoffs',0) for r in pl])/1e3:.0f} T€")
