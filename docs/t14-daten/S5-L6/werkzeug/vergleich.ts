import { readFileSync, writeFileSync } from 'node:fs';
import { LAB } from '@ehm/data';
import { compare, lines, firstSeasons, against } from '@ehm/sim';
const L=(d:string)=>[2026,2027,2028,2029].map(s=>JSON.parse(readFileSync(`/home/claude/${d}/laeufe/basis-${s}.json`,'utf8')));
const a:any=L('s5l5'),b:any=L('s5l6'); const cut=(rs:any)=>rs.map((r:any)=>({...r,data:r.data.slice(0,12)}));
const b12=cut(b);
const f=(v:number)=>Number.isFinite(v)?v.toFixed(2):'–';
const full=new Map(lines(b).map((l:any)=>[l.label+l.liga,l]));
const out:string[]=[]; const rank:any={'grün':0,'gelb':1,'rot':2};
for(const r of compare(a,b12,[]) as any[]){const l=r.line,x:any=full.get(l.label+l.liga); out.push([l.label,l.liga,l.ziel,f(l.value)+' '+l.ampel,f(r.variant.value)+' '+r.variant.ampel,f(r.diff)+' ['+f(r.lo)+'..'+f(r.hi)+'] '+r.verdict,f(x?.value)+' '+x?.ampel].join(' | '));}
writeFileSync('/tmp/cmp.txt',out.join('\n'));
const ex=(rs:any)=>new Map(LAB.stufe1(rs).ziele.concat(LAB.stageRows(rs)).map((r:any)=>[r[1]+' | '+r[3],r]));
const A=ex(a),B=ex(b12),C=ex(b); const o2:string[]=[];
for(const [k,r] of B as any){const p:any=A.get(k),c:any=C.get(k); o2.push([k,JSON.stringify(r),'ALT',p?.[4]+' '+p?.[6]+' '+p?.[7],'15J',c?.[4]+' '+c?.[6]+' '+c?.[7]].join(' | '));}
writeFileSync('/tmp/ziele.txt',o2.join('\n'));
const cnt=(m:any,i:number)=>{const z:any={};for(const l of m){z[l]=(z[l]??0)+1}return JSON.stringify(z)};
for(const [n,rs] of [['L5',a],['L6-12',b12],['L6-15',b]] as any) console.log(n,cnt(lines(rs).map((l:any)=>l.ampel),0));
console.log('A11/E10 L6:',JSON.stringify(LAB.e10Rows(b12)),'\nL5:',JSON.stringify(LAB.e10Rows(a)));
