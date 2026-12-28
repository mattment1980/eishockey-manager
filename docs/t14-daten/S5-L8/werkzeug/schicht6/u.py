from lade import *
import gzip
H={}
for w in W:
  d=json.load(gzip.open(f's5-l8/detail/Basis-welt-{w}.json.gz'))
  for i,s in enumerate(d['saisons']):
    ph={(x[0],x[3]):x[2] for x in s['spiel']}
    h=defaultdict(lambda:defaultdict(list))
    for g in s['heimspiel']:
      k='r' if ph.get((g[1],g[0]))=='regular' else 'p'; h[g[0]][k].append(g)
    for c,v in h.items(): H[(w,c,i)]=v
def show(lv,f):
  U=[r for r in R if r['lv']==lv and r['prev'] and r['prev']['lv']==lv+1 and r['m'] and r['m']['plan'] and r['prev']['m']]
  A=[];
  for r in U:
    k=(r['w'],r['id'],r['i']);p=(r['w'],r['id'],r['i']-1); a,b=H[p],H[k]
    z=lambda v,j:st.mean(g[j] for g in v['r']); 
    sa,sb=r['prev']['m']['src'],r['m']['src']; tk=lambda s:sum(s[x] for x in('standing','seated','business','seasonStanding','seasonSeated','seasonBusiness','ticketsRest'))
    A.append(dict(z0=z(a,3),z1=z(b,3),w0=z(a,3)+z(a,5),w1=z(b,3)+z(b,5),pl0=z(a,4),pl1=z(b,4),t0=tk(sa),t1=tk(sb),po0=sa['playoffs'],po1=sb['playoffs'],c0=sa['catering'],c1=sb['catering'],n0=len(a['p']),n1=len(b['p']),nr0=len(a['r']),nr1=len(b['r']),fb0=r['prev']['c']['fans'],fb1=r['c']['fans'],early0=st.mean(g[3] for g in a['r'][-8:]),e1=st.mean(g[3] for g in b['r'][:6]),l1=st.mean(g[3] for g in b['r'][-6:]),id=r['id'],w=r['w'],i=r['i']))
  m=lambda k:st.mean(x[k] for x in A)
  print('Aufstieg nach Liga',lv,len(A),{k:round(m(k)) for k in A[0] if k not in('id','w')})
  print(' weniger Zuschauer als Vorjahr:',sum(x['z1']<x['z0'] for x in A),'weniger Tickets',sum(x['t1']<x['t0'] for x in A))
  print([ {k:round(v) if isinstance(v,(int,float)) else v for k,v in x.items()} for x in A if x['id']=='c-ros' and x['w']==2027])
show(1,0); show(2,0)
