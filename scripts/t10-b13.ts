/**
 * T-10 / B-13 Ursachenanalyse (Mess-Code): ab einem gesicherten Spielstand Tag für Tag weiterrechnen und zu jedem Monatswechsel
 * je Verein die Größen der Stufenprüfung festhalten (Hochrechnung, Bezug Stufe 1, schlechter Fall, Boden, Kreditlinie, Konto).
 *   npx tsx scripts/t10-b13.ts <spielstand.json> [tage=330] > ausgabe.csv
 */
import { readFileSync } from 'node:fs';
import type { World } from '@ehm/schema';
import { playDay, revenueOf } from '@ehm/core';
import { advanceOffseason, offseasonPhase } from '../packages/data/src/offseason.ts';
import { seasonOutlook } from '../packages/core/src/budget.ts';
import { creditLineOf } from '../packages/core/src/lead/stress.ts';
import { seasonLeft } from '../packages/core/src/lead/escalation.ts';
import { levelOfClub } from '../packages/core/src/leagues.ts';

let w = JSON.parse(readFileSync(process.argv[2], 'utf8')) as World;
const days = Number(process.argv[3] ?? 330);
console.log('datum,club,lv,stage,balance,expEnd,ref1,lower,path,badEnd,floor,risk,credit,revenue,planEnd');
for (let d = 0; d < days; d++) {
  const m0 = w.date.slice(0, 7);
  const st0 = new Map(w.clubs.map((c) => [c.id, c.lead?.stage]));
  const sea0 = w.season;
  if (offseasonPhase(w) !== null) w = advanceOffseason(w);
  else { const r = playDay(w, {}); w = r.world; if (!Object.keys(r.results).length && offseasonPhase(w) === null && w.date.slice(0, 7) === m0 && w.date.slice(5, 7) !== '08' && w.date.slice(5, 7) !== '09') { /* Saison zu Ende ohne Sommerphase */ } }
  const changed = w.clubs.some((c) => c.lead && c.lead.stage !== st0.get(c.id));
  if (w.date.slice(0, 7) === m0 && !changed && w.season === sea0) continue;
  for (const c of w.clubs) {
    const L = c.lead; if (!c.matchplan || !L) continue;
    const e = seasonOutlook(w, c);
    const bad = e - L.seasonRisk * seasonLeft(w.date);
    console.log([w.date + (offseasonPhase(w) !== null ? '*' : '') + (w.season !== sea0 ? 'N' : ''), c.id, levelOfClub(w, c.id), L.stage, c.finances.balance, e, L.path ?? L.lower, L.lower, L.path ?? '', bad, L.floor, L.seasonRisk, creditLineOf(c), revenueOf(c), L.planEnd].map((x) => typeof x === 'number' ? Math.round(x) : x).join(','));
  }
}
