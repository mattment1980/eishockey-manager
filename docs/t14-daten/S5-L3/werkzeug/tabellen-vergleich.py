import re
for f in('markt','geld'):
  t=open(f'/tmp/v/{f}.md').read(); i=t.index('\n## S5-L2'); j=t.index('\n## S5-L3')
  def rows(x):
    d={};sec=''
    for l in x.split('\n'):
      if l.startswith('### '): sec=l[4:]
      if l.startswith('|') and not l.startswith('|---'):
        c=[y.strip() for y in l.strip('|').split('|')]; d.setdefault((sec,c[0]),c[1:])
    return d
  a,b=rows(t[i:j]),rows(t[j:]); print('=====',f); s=''
  for k in b:
    if a.get(k)==b[k]: continue
    if k[0]!=s: s=k[0]; print('--',s[:90])
    sh=lambda r:' / '.join(x[:26] for x in r) if r else '-'
    print(k[1][:80],'|',sh(a.get(k)),' ⇒ ',sh(b[k]))
