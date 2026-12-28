import json,statistics as st,collections,math
D=[json.load(open(f'/tmp/th/l{y}.json')) for y in(26,27,28,29)]
V=['basis','stil','stilTW10','stilTW3']
for l in '123':
    print('Liga',l)
    base=[d['basis'][l]['goals']/d['basis'][l]['n'] for d in D]
    for v in V:
        X=[d[v][l] for d in D]; n=sum(x['n'] for x in X); g=sum(x['goals'] for x in X)/n
        c50=[];c40=[];c20=[];best=[];pt=[]
        for x in X:
            per=52/(2*(13 if l=='3' else 14)-2)/2 if l=='3' else 1
            seas=collections.defaultdict(list)
            for k,p in x['pts'].items(): seas[k.split(':')[0]].append(p)
            for s in seas.values():
                q=[((a+b)*per,a*per) for a,b,_ in s]; f=14/x['teams']
                c50.append(sum(p>=50 for p,_ in q)*f); c40.append(sum(p>=40 for p,_ in q)*f); c20.append(sum(t>=20 for _,t in q)*f); best.append(max(p for p,_ in q)); pt.append(st.mean(sorted((p for p,_ in q),reverse=True)[:10]))
        diff=[x['goals']/x['n']-b for x,b in zip(X,base)]
        print(f"  {v:9} n={n} Tore {g:.2f} ({st.mean(diff):+.2f}, Welten {' '.join(f'{z:+.2f}' for z in diff)}) 10+ {100*sum(x['big'] for x in X)/n:.1f}% PP/Team {sum(x['pp'] for x in X)/n/2:.2f} Schüsse {sum(x['sh'] for x in X)/n/2:.1f} 50+ {st.mean(c50):.1f} 40+ {st.mean(c40):.1f} 20T {st.mean(c20):.1f} Top10 {st.mean(pt):.1f} Bester {st.mean(best):.0f}")
print('Stile: Tore für/gegen, Siegquote (Liga 1+2+3), Basis -> stil; Siegquote bei gleichen Vereinen')
A=collections.defaultdict(lambda:collections.defaultdict(lambda:[0]*4))
for d in D:
    for v in('basis','stil'):
        for l in '123':
            for c in d[v][l]['clubs'].values():
                a=A[c['key']][v]; a[0]+=c['n'];a[1]+=c['w'];a[2]+=c['f'];a[3]+=c['a']
for k,x in A.items(): print('  ',k.ljust(34),*(f"{v}: {a[2]/a[0]:.2f}:{a[3]/a[0]:.2f} Siege {100*a[1]/a[0]:.1f}% n={a[0]}" for v,a in x.items()))
