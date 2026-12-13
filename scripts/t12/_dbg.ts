import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { simulateMatch } from '@ehm/core';
import { checkBooks } from './lib.ts';
const lgs=JSON.parse(gunzipSync(readFileSync('t12-ergebnisse/mannschaften/2026-39.json.gz')).toString());
const L=lgs[0]; let shown=0;
for (let g=0; g<200 && shown<3; g++){
  const input:any={home:L.teams[g%L.teams.length].input, away:L.teams[(g+3)%L.teams.length].input, seed:'dbg'+g, phase:'regular', format:L.format, keepEvents:true, homeEdge:0.04};
  if (input.home.clubId===input.away.clubId) continue;
  const r=simulateMatch(input); const bad=checkBooks(r,input); if(!bad.length) continue; shown++;
  console.log('==',g,r.score,r.decidedIn,'EN',r.emptyNetGoals, bad);
  for (const i of [0,1]) { const pos=new Map(input[i?'away':'home'].players.map((p:any)=>[p.id,p.position]));
    const gk=r.playerStats.filter(p=>p.team===i && pos.get(p.playerId)==='G');
    console.log(' side',i,'SOG',r.teamStats[i].shotsOnGoal,'goals',r.teamStats[i].goals,'gk',gk.map(p=>({toi:p.toi,sa:p.shotsAgainst,sv:p.saves,ga:p.goalsAgainst})));
    const odd=r.playerStats.filter(p=>p.team===i && p.goals>p.shotsOnGoal); if(odd.length) console.log('  goals>shots',odd.map(p=>[pos.get(p.playerId),p.goals,p.shotsOnGoal]));
    const shotsEv=r.events.filter(e=>e.team===i&&(e.type==='shot'||e.type==='goal')); console.log('  ev shot/goal',shotsEv.length, 'lastT', r.events.at(-1)?.t);
  }
}
