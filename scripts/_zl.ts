import { Narrator, simulateMatch, type MatchEvent } from '@ehm/core';
import { allLeagueTeams } from '../packages/sim/src/match/teams.ts';
const lg = allLeagueTeams(2026).find((l) => l.level === 1)!;
const [h, a] = lg.teams;
const r = simulateMatch({ home: h.input, away: a.input, seed: 'demo1', phase: 'regular', format: lg.format, keepEvents: true, homeEdge: h.homeEdge });
const players: Record<string, any> = {};
for (const t of [h, a]) for (const p of t.input.players) players[p.id] = { first: p.firstName, last: p.lastName, pos: p.position, age: 25, captain: false, homegrown: false, gp: 0, goals: 0, points: 0, traits: p.traits.filter((x) => x.strength >= 50).map((x) => x.id) };
const team = (t: any) => ({ name: t.name, short: t.input.shortName, city: t.name.split(' ')[0], nick: 'die ' + t.name.split(' ').slice(1).join(' '), arena: 'Arena', place: null, streak: 0, coach: 'Trainer' });
const nar = new Narrator(r, { seed: 'demo1', teams: [team(h), team(a)], players, derby: false, stage: 'regular', tableSize: 14 });
console.log('Ergebnis', r.score, r.decidedIn, 'Szenen', r.scenes?.length);
for (const e of r.events.filter((x: MatchEvent) => x.type === 'goal' || x.type === 'penalty').slice(0, 5)) {
  console.log(`--- ${e.type} ${e.period}. ${e.clock}s`);
  for (const b of nar.slowMo(e) ?? []) console.log(`  [${b.kind}] ${b.text}`);
}
console.log('--- Ticker');
for (const l of nar.ticker().slice(0, 45)) console.log(l.period, l.clock, l.type, l.text);
