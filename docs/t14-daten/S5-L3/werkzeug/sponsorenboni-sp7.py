import sys; sys.path.insert(0,'/tmp/w')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): exec(open('/tmp/w/sp0.py').read())
for k in('l3','l2'):
  M=lambda r:MM[(k,r['w'],r['i'],r['id'])]; Q=lambda r:QQ[(k,r['w'],r['i'],r['id'])]
  for lv in(1,2,3):
    X=[r for r in ALL[k] if r['i']>0 and r['lv']==lv and not M(r)['open'] and Q(r)['upside'] is not None and Q(r)['goal'] is not None and Q(r)['final'] is not None]
    miss=sum(M(r)['src']['sponsorBonus']-Q(r)['upside'] for r in X)
    for nm,f in (('Planziel unter Endziel',lambda r:Q(r)['goal']<Q(r)['final']),('gleich',lambda r:Q(r)['goal']==Q(r)['final']),('darueber',lambda r:Q(r)['goal']>Q(r)['final'])):
      Y=[r for r in X if f(r)]
      if Y: B=sum(M(r)['src']['sponsorBonus'] for r in Y); U=sum(Q(r)['upside'] for r in Y); print(k,'L',lv,nm,len(Y),'%.0f%%'%(100*len(Y)/len(X)),'geplant/gebucht %.2f'%(U/B),'Anteil am Fehlbetrag %.0f%%'%(100*(B-U)/miss),'Stufen %.1f'%mean([Q(r)['final']-Q(r)['goal'] for r in Y]))
    # nach Erloes insgesamt: planen diese Vereine auch Zuschauer/Playoffs zu niedrig?
    Y=[r for r in X if Q(r)['goal']<Q(r)['final'] and M(r)['plan']]
    if Y: print('     dort: Zuschauer/Playoffs Ist-Plan %% Ums %.1f'%(100*mean([(M(r)['ist']['matchday']-M(r)['plan']['matchday'])/M(r)['revenue'] for r in Y])),'Konto Ist-Plan %.1f'%(100*mean([(M(r)['end']-M(r)['planEnd'])/M(r)['revenue'] for r in Y])),'Spielerbudget ungenutzt %.1f'%(100*mean([(Q(r)['sep']['players']-Q(r)['sep']['signed'])/M(r)['revenue'] for r in Y])))
k='l3'
M=lambda r:MM[(k,r['w'],r['i'],r['id'])]; Q=lambda r:QQ[(k,r['w'],r['i'],r['id'])]
R4={4:(0,2),3:(2,5),2:(5,8),1:(8,11),0:(11,99)}
for lv in(1,2,3):
  X=[r for r in ALL[k] if r['i']>0 and r['lv']==lv and not M(r)['open'] and Q(r)['upside'] is not None]
  Y=[r for r in X if Q(r)['goal']<Q(r)['final']]; d=lambda r:M(r)['src']['sponsorBonus']-Q(r)['upside']
  # Bonus hochgerechnet auf Endziel: Verhaeltnis der mittleren Planwerte gleicher Vereine (Ziel=Endziel)
  E=[r for r in X if Q(r)['goal']==Q(r)['final']]; rel={g:mean([Q(r)['upside']/M(r)['revenue'] for r in E if Q(r)['final']==g] or [0]) for g in range(5)}
  adj=lambda r:Q(r)['upside']*rel[Q(r)['final']]/max(1e-9,rel[Q(r)['goal']]) if rel[Q(r)['goal']] else Q(r)['upside']
  print(lv,'Fehlbetrag je betroffenem Verein T€ %.0f = %.1f%% Umsatz'%(mean([d(r) for r in Y])/1e3,100*mean([d(r)/M(r)['revenue'] for r in Y])),'alle Vereine %.2f%%'%(100*mean([d(r)/M(r)['revenue'] for r in X])),'| Quote mit Endziel gerechnet %.2f'%((sum(adj(r) for r in Y)+sum(Q(r)['upside'] for r in E))/sum(M(r)['src']['sponsorBonus'] for r in X)),'Konto Ende minus Plan T€: betroffen %.0f, uebrige %.0f'%(mean([(M(r)['end']-M(r)['planEnd'])/1e3 for r in Y]),mean([(M(r)['end']-M(r)['planEnd'])/1e3 for r in E])))
