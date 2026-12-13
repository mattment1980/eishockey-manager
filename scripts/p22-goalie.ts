/**
 * Zustand der Stammtorhüter je Liga nach N Spieltagen (P-22 T-7): mittlere Fitness, Form, Moral und Verschiebung der Tagesform
 * (`goalieShift`). Ziel nach T-7: mittlere Form je Liga ≈ 50 (47–53).
 *
 *   pnpm tsx scripts/p22-goalie.ts [--welten 2026,2027] [--tag 39]
 */
import { goalieShift } from '@ehm/core';
import { allLeagueTeams } from '@ehm/sim';

const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const seeds = arg('--welten', '2026,2027').split(',').map(Number);
const day = Number(arg('--tag', '39'));

const rows: Record<number, { fit: number; form: number; mor: number; shift: number; neg: number; n: number }> = {};
for (const seed of seeds) {
  for (const lg of allLeagueTeams(seed, day)) {
    const r = (rows[lg.level] ??= { fit: 0, form: 0, mor: 0, shift: 0, neg: 0, n: 0 });
    for (const t of lg.teams) {
      const g = t.input.players.find((p) => p.id === t.input.plan.goalies[0]);
      if (!g) continue;
      const c = g.condition, s = goalieShift({ fitness: c.fitness, form: c.form, morale: c.morale });
      r.fit += c.fitness; r.form += c.form; r.mor += c.morale; r.shift += s; r.neg += s < 0 ? 1 : 0; r.n++;
    }
  }
}
const f = (x: number, d = 1) => x.toFixed(d).replace('.', ',');
console.log(`Stammtorhüter nach ${day} Spieltagen, Welten ${seeds.join(', ')}`);
console.log('| Liga | Fitness | Form | Moral | Verschiebung Ø | davon negativ |');
console.log('|---|---|---|---|---|---|');
for (const [lv, r] of Object.entries(rows)) console.log(`| ${lv} | ${f(r.fit / r.n)} | ${f(r.form / r.n)} | ${f(r.mor / r.n)} | ${f(r.shift / r.n, 3)} | ${r.neg} von ${r.n} |`);
