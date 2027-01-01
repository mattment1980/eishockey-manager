import sys,math,statistics as S,collections as C;sys.path.insert(0,'/tmp/w')
src=open('/tmp/w/korr.py').read().split("if __name__")[0];exec(src)
exec(open('/tmp/w/macro.py').read().split("if __name__")[0].split("from korr")[0]);
def agg(r,i,lv):
  s=r['data'][i];c=[c for c in s['clubs'] if c['lv']==lv];q={x['id']:x for x in s['squads']['clubs']}
  sep=[q[x['id']]['sep'] for x in c if q.get(x['id'],{}).get('sep')]
  return dict(bud=S.mean(x['players'] for x in sep),rest=sum(x['rest'] for x in sep)/sum(x['players'] for x in sep),str=S.mean(x['strength'] for x in c),n=S.mean(q[x['id']]['squad']['n'] for x in c),imp=S.mean(q[x['id']]['squad']['imp'] for x in c),u23=S.mean(q[x['id']]['squad']['u23'] for x in c),bal=sum(x['balance'] for x in c)/sum(x['revenue'] or 1 for x in c))
def feat(r,i):
  s=r['data'][i];w=s['squads']['world'];D=s['squads']['deals'];a={l:agg(r,i,l) for l in(1,2,3)};b=w['bands'];g=s['market'].get('gone')or{}
  f={'Spieler 9–10 (Bestand)':math.log(b['9–10']),'Spieler 7–8':math.log(b['7–8']),'Spieler 11–12':math.log(b['11–12']),'Spieler ab 13':math.log(b['ab 13'])}
  for l in(1,2,3):
    f[f'Spielerbudget L{l}']=math.log(a[l]['bud']);f[f'Kaderstärke L{l}']=a[l]['str'];f[f'ungenutztes Budget L{l}']=a[l]['rest'];f[f'Kadergröße L{l}']=a[l]['n']
  f['Ausländer im Kader L3']=a[3]['imp'];f['U23 im Kader L3']=a[3]['u23'];f['Konto L3']=a[3]['bal'];f['Konto L2']=a[2]['bal']
  f['Geld je Stärke L3']=f['Spielerbudget L3']-.61*a[3]['str'];f['Geld je Stärke L2']=f['Spielerbudget L2']-.61*a[2]['str']
  i_=w['in'];o=w['out'];f['Zugang Akademie']=i_.get('eigener Nachwuchs',0);f['Zugang Nachschub']=i_.get('Nachschub',0);f['Zugang Ausländer']=i_.get('neue Ausländer',0)+i_.get('Rückkehrer',0);f['Abgang Karriereende']=o.get('Karriereende',0);f['Abgang Ausland']=o.get('Ausland',0)
  return f
def dealf(r,i,q):
  X=[d for d in r['data'][i]['squads']['deals'] if d['ratio'] and not d['auto'] and abs(d['q']-q)<=.5 and not d['imp'] and d['g'] in 'FD' and 23<=d['age']<=30];N=len(X) or 1;g=r['data'][i]['market'].get('gone')or{}
  return {'Abschlüsse im Juli/August':sum(d['date'][5:7] in('07','08') for d in X)/N,'mit 2+ Bietern':sum(d['n']>1 for d in X)/N,'Verlängerungen':sum(d['ext'] for d in X)/N,'Käufer aus höherer Liga (L1/L2)':sum(d['lv']<(3 if q==9 else 2) for d in X)/N,'Abgänge ohne Angebot':g.get(str(q),0)}
def table(names,q,lag=0):
  K=[];Y=[];F=[]
  for n in names:
    for r in RUN[n]:
      for i in range(3,12):
        K.append((n,r['seed'],i));Y.append(100*(price(r,i,q)-price(r,i-1,q)));F.append({**feat(r,i),**dealf(r,i,q)})
  return K,Y,F
def ctr(v,k):
  M=C.defaultdict(list)
  for a,x in zip(k,v):M[a].append(x)
  return [x-S.mean(M[a]) for a,x in zip(k,v)]
if __name__=='__main__':
  for names in(('l3','l2'),('l3','l2','vorher','beides')):
    res={}
    for q in(9,10):
      K,Y,F=table(names,q);kw=[k[:2] for k in K];ky=[(k[0],k[2]) for k in K]
      for f in F[0]:
        x=[a[f] for a in F];res.setdefault(f,[]).extend([corr(ctr(x,kw),ctr(Y,kw)),corr(ctr(ctr(x,kw),ky),ctr(ctr(Y,kw),ky))])
    print('\n##',names,'n=',len(Y),' | r Preisänderung: 9 in Welt, 9 ohne Zeittrend, 10 in Welt, 10 ohne Zeittrend')
    for f,v in sorted(res.items(),key=lambda t:-abs(t[1][0])-abs(t[1][2])):print(f'{f:34}',' '.join('%+.2f'%x for x in v))
  # zwischen Welten/Ständen: Trend S5-12
  print('\n## Trend je Welt S5–S12 gegen Preisdrift, 20 Weltläufe (r), und gemittelt innerhalb der Stände')
  T=[];
  for n,R in RUN.items():
    for r in R:
      F=[{**feat(r,i)} for i in range(4,12)];T.append((n,{k:slope([f[k] for f in F]) for k in F[0]},{k:S.mean(f[k] for f in F) for k in F[0]},[100*slope([price(r,i,q) for i in range(4,12)]) for q in(9,10)]))
  kn=[t[0] for t in T]
  for f in T[0][1]:
    o=[]
    for j in(0,1):
      y=[t[3][j] for t in T];x=[t[1][f] for t in T];o+=[corr(x,y),corr(ctr(x,kn),ctr(y,kn))]
    if max(abs(o[0]),abs(o[2]))>.3:print(f'{f:30}',' '.join('%+.2f'%v for v in o))
