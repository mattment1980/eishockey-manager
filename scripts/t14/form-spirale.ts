/**
 * T-14 S3 (Form, Schritt nach E3.35): Wie stark hebt ein besserer Zustand die Noten gegen die Erwartung (Formnote E3.19)?
 * Liga-1-Paarungen einer Startwelt; Mannschaft A (Heim) mit gesetztem Zustand, B neutral; alle Feldspieler Form 50, Torhüter neutral.
 *   pnpm tsx scripts/t14/form-spirale.ts [spiele je Fall] [startwert]
 * Ausgabe je Fall: Tordifferenz A, Ø (Mittelnote − Note) der Feldspieler A, daraus Formgewinn je Spiel und Gleichgewicht der Form.
 */
import type { Player } from '@ehm/schema';
import { CONFIG, compOf, gradeExpect, gradeValues, levelOfClub, matchInputFor, simulateMatch } from '@ehm/core';
import { withFresh } from '../../packages/core/src/base/playerState.ts';
import type { MatchInput, TeamInput } from '@ehm/core';
import { generateWorld, LAB } from '@ehm/data';

const N = Number(process.argv[2] ?? 1500), SEED = Number(process.argv[3] ?? 2026);
const undo = LAB.applyParams({ 'GRADES.REL.ON': true });
const w = generateWorld(SEED);
const fixtures = w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === 1).flatMap((c) => compOf(w, c.id)!.fixtures.filter((f) => f.home === c.id && f.stage === 'regular').slice(0, 1));
const inputs = fixtures.map((f) => matchInputFor(w, f));
const { COND, GRADES } = CONFIG as unknown as { COND: Record<string, number>; GRADES: { REL: { BASE: number } } };

const setState = (p: Player, s: { morale: number; fitness: number; form: number }) => (p.position === 'G'
  ? { ...p, condition: withFresh({ ...p.condition, morale: 60, form: 50 }, 72) }
  : { ...p, condition: withFresh({ ...p.condition, morale: s.morale, form: s.form }, s.fitness) });
const team = (t: TeamInput, s: { morale: number; fitness: number; form: number }): TeamInput => ({ ...t, players: t.players.map((p) => setState(p, s)) });
const NEUTRAL = { morale: 60, fitness: 72, form: 50 };
const CASES: Record<string, { morale: number; fitness: number; form: number }> = {
  neutral: NEUTRAL,
  moral_top: { morale: 85, fitness: 72, form: 50 },
  moral_fitness_top: { morale: 85, fitness: 82, form: 50 },
  moral_75: { morale: 75, fitness: 74, form: 50 },
};
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const steadyK = (p: Player) => { const st = COND.STEADY_MAX - p.hidden.consistency / COND.STEADY_DIV; return COND.STEADY_PERF_BASE + st * (1 - COND.STEADY_PERF_BASE); };

const out: Record<string, { gd: number; win: number; rel: number; perf: number }> = {};
for (const [key, st] of Object.entries(CASES)) {
  const gd: number[] = [], win: number[] = [], rel: number[] = [], perf: number[] = [];
  for (let i = 0; i < N; i++) {
    const base = inputs[i % inputs.length];
    const input: MatchInput = { ...base, seed: `${SEED}:fs:${i}`, home: team(base.home, st), away: team(base.away, NEUTRAL) };
    const res = simulateMatch(input);
    const byId = new Map<string, Player>([...input.home.players, ...input.away.players].map((p) => [p.id, p]));
    const plans = [input.home.plan, input.away.plan] as [typeof input.home.plan, typeof input.away.plan];
    const ex = gradeExpect(plans, byId);
    const g = gradeValues(res, plans, (id) => byId.get(id)?.position, ex);
    gd.push(res.score[0] - res.score[1]); win.push(res.score[0] > res.score[1] ? 1 : 0);
    for (const s of res.playerStats) {
      if (s.team !== 0 || g[s.playerId] === undefined) continue;
      const p = byId.get(s.playerId)!;
      if (p.position === 'G') continue;
      const r = GRADES.REL.BASE - g[s.playerId];
      rel.push(r); perf.push(r * COND.FORM_GRADE_K * steadyK(p));
    }
  }
  out[key] = { gd: mean(gd), win: mean(win), rel: mean(rel), perf: mean(perf) };
}
undo();
const n0 = out.neutral;
console.log(`Welt ${SEED}, ${fixtures.length} Paarungen Liga 1, ${N} Spiele je Fall; Rücklauf FORM_REVERT ${COND.FORM_REVERT}, Faktor ${COND.FORM_GRADE_K}`);
console.log('Fall               | Tordiff A | Siege A | Note besser als erwartet (Δ zu neutral) | Formgewinn/Spiel (Δ) | Gleichgewicht Form');
for (const [k, o] of Object.entries(out)) {
  const dp = o.perf - n0.perf;
  console.log(`${k.padEnd(18)} | ${o.gd.toFixed(2)} | ${(o.win * 100).toFixed(1)} % | ${o.rel.toFixed(3)} (${(o.rel - n0.rel >= 0 ? '+' : '') + (o.rel - n0.rel).toFixed(3)}) | ${o.perf.toFixed(3)} (${(dp >= 0 ? '+' : '') + dp.toFixed(3)}) | ${(50 + dp / COND.FORM_REVERT).toFixed(1)}`);
}

