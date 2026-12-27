import sys; sys.path.insert(0,'/tmp/w')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): exec(open('/tmp/w/v.py').read())
k='l3'
r=[q for q in QQ if q[0]=='l3'][400]; q=QQ[r]; print(q['upside'],MM[r]['src']['sponsorBonus'] if r in MM else None, CC[r].get('top6'), list(CC[r].keys()))
def tab(k):
  A=[r for r in ALL[k] if r['i']>0]
  M=lambda r:MM[(k,r['w'],r['i'],r['id'])]; Q=lambda r:QQ[(k,r['w'],r['i'],r['id'])]
  for lv in(1,2,3):
    X=[r for r in A if r['lv']==lv and Q(r)['upside'] is not None and not M(r)['open']]
    P=sum(Q(r)['upside'] for r in X); B=sum(M(r)['src']['sponsorBonus'] for r in X)
    print(k,'L',lv,len(X),'geplant/gebucht %.2f'%(P/B),'je Verein T€ %.0f / %.0f'%(P/len(X)/1000,B/len(X)/1000),'%% Umsatz %.1f'%(100*mean([M(r)['src']['sponsorBonus']/M(r)['revenue'] for r in X])))
    for g in range(5):
      Y=[r for r in X if Q(r)['final']==g]
      if Y: print('    Ziel',g,len(Y),'gepl %.0f gebucht %.0f'%(mean([Q(r)['upside'] for r in Y])/1000,mean([M(r)['src']['sponsorBonus'] for r in Y])/1000),'Quote %.2f'%(sum(Q(r)['upside'] for r in Y)/max(1,sum(M(r)['src']['sponsorBonus'] for r in Y))))
tab('l3'); tab('l2')
