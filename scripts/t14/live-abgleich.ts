/**
 * T-14 E-C2: Abgleich der Live-Ansicht (`apps/web/src/live.ts`, zählt aus den Ereignissen) gegen die Teamstatistik der Engine
 * (`record.ts`). Maßgeblich ist die Engine; das Skript meldet, wo die Anzeige anders zählt (→ A-66). Nur Labor.
 * Aufruf: pnpm tsx scripts/t14/live-abgleich.ts [spiele=200] [--welt 2026]
 */
import { matchInputFor, simulateMatch, type MatchResult } from '@ehm/core';

type TeamStats = MatchResult['teamStats'][0];
import { generateWorld } from '../../packages/data/src/generator.ts';
import { computeLive, type LiveTeam } from '../../apps/web/src/live.ts';

const args = process.argv.slice(2);
const n = Number(args.find((a) => /^\d+$/.test(a)) ?? 200);
const wi = args.indexOf('--welt');
const world = generateWorld(wi >= 0 ? Number(args[wi + 1]) : 2026);
const fixtures = world.competitions.flatMap((c) => c.fixtures).filter((f) => f.stage === 'regular').slice(0, n);

// Paare: Name, Engine-Wert, Live-Wert
const PAIRS: [string, (s: TeamStats) => number, (l: LiveTeam) => number][] = [
  ['Tore', (s) => s.goals, (l) => l.goals], ['Schüsse aufs Tor', (s) => s.shotsOnGoal, (l) => l.sog],
  ['Schussversuche', (s) => s.shotAttempts, (l) => l.attempts], ['Geblockt (eigene)', (s) => s.shotsBlocked, (l) => l.blocked],
  ['Daneben', (s) => s.shotsMissed, (l) => l.missed], ['Überzahl', (s) => s.powerPlays, (l) => l.pp], ['PP-Tore', (s) => s.powerPlayGoals, (l) => l.ppg],
  ['Strafminuten', (s) => s.pim, (l) => l.pim], ['Bullys gewonnen', (s) => s.faceoffsWon, (l) => l.faceoffs], ['Checks', (s) => s.hits, (l) => l.hits],
  ['Breakouts', (s) => s.breakouts, (l) => l.breakouts], ['Breakouts sauber', (s) => s.breakoutsClean, (l) => l.breakoutsClean],
  ['Kontrollierte Eintritte', (s) => s.entriesControlled, (l) => l.entryCtl], ['… erfolgreich', (s) => s.entriesControlledSuccess, (l) => l.entryCtlOk],
  ['Dump-ins', (s) => s.dumpIns, (l) => l.dumps], ['… zurückerobert', (s) => s.dumpInsRecovered, (l) => l.dumpsOk],
  ['Puckverluste', (s) => s.giveaways, (l) => l.giveaways], ['Puckgewinne', (s) => s.takeaways, (l) => l.takeaways],
];
const sum = PAIRS.map(() => ({ e: 0, l: 0, diff: 0 }));
let teams = 0;
for (const f of fixtures) {
  const res = simulateMatch({ ...matchInputFor(world, f), keepEvents: true });
  const live = computeLive(res.events, Infinity);
  for (const side of [0, 1] as const) {
    teams++;
    PAIRS.forEach(([, e, l], i) => { const a = e(res.teamStats[side]), b = l(live.teams[side]); sum[i].e += a; sum[i].l += b; if (a !== b) sum[i].diff++; });
  }
}
console.log(`Abgleich live.ts gegen record.ts: ${fixtures.length} Spiele, ${teams} Team-Spiele`);
console.log('Kennzahl | Engine je Team | Live je Team | Team-Spiele mit Abweichung');
PAIRS.forEach(([name], i) => console.log(`${name} | ${(sum[i].e / teams).toFixed(2)} | ${(sum[i].l / teams).toFixed(2)} | ${((100 * sum[i].diff) / teams).toFixed(0)} %`));
