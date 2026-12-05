/** K-08 Prototyp: echte Kader aus dem Weltgenerator als JSON (Ligen 1–3, Saisonstart) */
import { writeFileSync } from 'node:fs';
import { allLeagueTeams } from '../../packages/sim/src/match/teams.ts';

const seeds = (process.argv[2] ?? '2026,2027,2028,2029').split(',').map(Number);
const out: unknown[] = [];
for (const seed of seeds) {
  for (const lg of allLeagueTeams(seed)) {
    for (const t of lg.teams) {
      const ids = new Set([...t.input.plan.forwardLines.flat(), ...t.input.plan.defensePairs.flat(), ...t.input.plan.goalies.slice(0, 1)]);
      const players = t.input.players.filter((p) => ids.has(p.id)).map((p) => ({
        id: p.id, pos: p.position, shoots: p.shoots, skater: p.skater, goalie: p.goalie ?? null,
      }));
      out.push({
        seed, level: lg.level, club: t.name, strength: t.strength, homeEdge: t.homeEdge,
        tactics: t.input.plan.tactics, familiarity: t.input.familiarity ?? {}, lines: t.input.plan.forwardLines, pairs: t.input.plan.defensePairs, goalie: t.input.plan.goalies[0], fShares: t.input.plan.forwardShares, dShares: t.input.plan.defenseShares, players,
      });
    }
  }
}
writeFileSync(new URL('./kader.json', import.meta.url), JSON.stringify(out));
console.log(out.length, 'Mannschaften');
