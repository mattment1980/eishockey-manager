import { generateWorld } from '@ehm/data';
import { playDay, planCheck, levelOfClub, youngRuleFor, belowYouthLicence, fillStrength, toDisplay1, teamStrength, ruleStrength, clubOf } from '@ehm/core';
let w = generateWorld(Number(process.argv[2] ?? 2026));
const stat = (w: any) => { for (const lv of [1,2]) { const cs = w.clubs.filter((c:any)=>c.matchplan && levelOfClub(w,c.id)===lv); const ch = cs.map((c:any)=>planCheck(w,c.id)!); console.log('Liga',lv,'fehlend je Verein',ch.map((x:any)=>x.missing).join(''),'U23',ch.map((x:any)=>x.u23).join(','),'unter Schwelle',cs.filter((c:any)=>belowYouthLicence(w,c)).length,'Platzhalter',cs.slice(0,4).map((c:any)=>(fillStrength(w,c).skater/10).toFixed(1)).join(' '), 'Stärke', cs.slice(0,3).map((c:any)=>toDisplay1(teamStrength(c.matchplan,new Map(w.players.map((p:any)=>[p.id,p]))))+'/'+toDisplay1(ruleStrength(w,c.id,c.matchplan))).join(' ')); } };
stat(w);
const kinds = { contract:0, up:0, temp:0, empty:0 }, three = {1:0,2:0} as any, games={1:0,2:0} as any;
for (let i=0;i<Number(process.argv[3] ?? 60);i++){
  const before = w;
  const r = playDay(w,{}); if(!Object.keys(r.results).length) break;
  for (const fid of Object.keys(r.results)) { const f = before.competitions.flatMap((c)=>c.fixtures).find((x)=>x.id===fid)!; for (const id of [f.home,f.away]) { const lv = levelOfClub(before,id); if (lv>2) continue; const y = youngRuleFor(before,id,f); games[lv]++; if (y.threeLines) three[lv]++; for (const k of Object.keys(kinds) as (keyof typeof kinds)[]) kinds[k]+=y.kinds[k]; } }
  w = r.world;
}
stat(w); console.log(kinds, three, games);
