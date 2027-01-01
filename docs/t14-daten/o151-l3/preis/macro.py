import sys,math,statistics as S;sys.path.insert(0,'/tmp/w')
from korr import RUN,price,corr,bands,slope,P
def agg(r,i,lv):
  s=r['data'][i];c=[c for c in s['clubs'] if c['lv']==lv];q={x['id']:x for x in s['squads']['clubs']}
  sep=[q[x['id']]['sep'] for x in c if q.get(x['id'],{}).get('sep')]
  return dict(pay=S.mean(x['payroll'] for x in c),bud=S.mean(x['players'] for x in sep) if sep else None,rest=sum(x['rest'] for x in sep)/sum(x['players'] for x in sep) if sep else None,signed=S.mean(x['signed'] for x in sep) if sep else None,str=S.mean(x['strength'] for x in c),n=S.mean(q[x['id']]['squad']['n'] for x in c),rev=S.mean(x['revenue'] or 0 for x in c))
if __name__=='__main__':
  for n,R in RUN.items():
    print('##',n)
    for lv in(2,3):
      A=[[agg(r,i,lv) for i in range(12)] for r in R]
      f=lambda k:[S.mean(a[i][k] for a in A) if all(a[i][k] is not None for a in A) else None for i in range(4,12)]
      print('  L',lv,'Budget',[round(x/1e3) for x in f('bud')],'Gehälter',[round(x/1e3) for x in f('pay')],'Stärke',[round(x,2) for x in f('str')],'Rest%',[round(100*x,1) for x in f('rest')])
  # makro: Preisdrift 9 = Budgetwachstum L3 - b*Stärkezuwachs
  X=[];Y9=[];Y10=[];N=[]
  for n,R in RUN.items():
    for r in R:
      a={lv:[agg(r,i,lv) for i in range(4,12)] for lv in(1,2,3)};sl=lambda lv,k,l=True:slope([math.log(x[k]) if l else x[k] for x in a[lv]])
      N.append((n,r['seed']));X.append([100*sl(3,'signed'),100*sl(3,'str',False),100*sl(2,'signed'),100*sl(2,'str',False),100*sl(3,'bud'),100*sl(2,'bud'),100*slope([math.log(bands(r,i,'9–10')) for i in range(4,12)]),S.mean(x['rest'] for x in a[3])*100,S.mean(x['rest'] for x in a[2])*100])
      Y9.append(100*slope([price(r,i,9) for i in range(4,12)]));Y10.append(100*slope([price(r,i,10) for i in range(4,12)]))
  nm=['Verpflichtet L3','Stärke L3','Verpfl. L2','Stärke L2','Budget L3','Budget L2','Bestand 9–10','Rest L3','Rest L2']
  for j,k in enumerate(nm):print(f"{k:18} r mit Drift 9 {corr([x[j] for x in X],Y9):+.2f}  Drift 10 {corr([x[j] for x in X],Y10):+.2f}")
  sl=math.log(59000/32000)
  m=[x[0]-sl*x[1] for x in X];m2=[x[2]-sl*x[3] for x in X];print('Geldgleichung L3',corr(m,Y9),corr(m,Y10),'L2',corr(m2,Y9),corr(m2,Y10))
  for k,a,b,y,z in zip(N,m,m2,Y9,Y10):print(k,round(a,1),round(b,1),round(y,1),round(z,1))
