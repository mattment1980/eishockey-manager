/**
 * T-14 S3 (Form, nach E3.35): Wie stark hebt ein besserer Zustand die Noten gegen die Erwartung (Formnote E3.19), und wohin läuft die Form?
 *   pnpm tsx scripts/t14/form-spirale.ts [spiele je Fall] [startwert] [--spiegel] [--formen 50,60,70]
 *   ohne --spiegel: Liga-1-Paarungen einer Startwelt, Mannschaft A = Heim; mit --spiegel: mittlere Liga-1-Mannschaft gegen ihr Spiegelbild,
 *   Heimrecht abwechselnd (wie das Spiel-Labor). Feldspieler B neutral (Moral 60, Fitness 72, Form 50), Torhüter beider neutral.
 * Ausgabe je Fall: Tagesstärke A − B (Anzeigepunkte), Siege, Tordifferenz, Δ (Mittelnote − Note) der Feldspieler A, Formgewinn je Spiel,
 * und für Rücklauf/Faktor-Paare das Gleichgewicht der Form (mit Rückkopplung, aus den Formstufen) und die Streuung der Einzelform.
 */
import type { Player } from '@ehm/schema';
import { CONFIG, compOf, dayStrength, fitnessDemand, gradeExpect, gradeValues, levelOfClub, matchInputFor, simulateMatch, teamStrength, withFitness } from '@ehm/core';
import type { MatchInput, TeamInput } from '@ehm/core';
import { generateWorld, LAB } from '@ehm/data';
import { mirrorTeam } from '@ehm/sim';

const args = process.argv.slice(2);
const flag = (k: string) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
const spiegel = args.includes('--spiegel'); if (spiegel) args.splice(args.indexOf('--spiegel'), 1);
const forms = (flag('--formen') ?? '50').split(',').map(Number);
const LIGA = Number(flag('--liga') ?? 1), FIT = Number(flag('--fit') ?? 72);
const extra = flag('--varianten');
const N = Number(args[0] ?? 1500), SEED = Number(args[1] ?? 2026);
const undo = LAB.applyParams(Object.assign({ 'GRADES.REL.ON': true }, ...(extra ? extra.split(',').map((v) => LAB.VARIANTEN[v].params) : [])));
const { COND, GRADES } = CONFIG as unknown as { COND: Record<string, number>; GRADES: { REL: { BASE: number } } };

const w = generateWorld(SEED);
const l1 = w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === LIGA);
const fixtures = l1.flatMap((c) => compOf(w, c.id)!.fixtures.filter((f) => f.home === c.id && f.stage === 'regular').slice(0, 1));
const inputs = fixtures.map((f) => matchInputFor(w, f));
// Spiegel: mittlere Mannschaft nach Nennstärke
const byIdW = new Map(w.players.map((p) => [p.id, p]));
const mid = [...inputs].sort((a, b) => teamStrength(a.home.plan, byIdW) - teamStrength(b.home.plan, byIdW))[Math.floor(inputs.length / 2)];

type St = { morale: number; fitness: number; form: number };
const NEUTRAL: St = { morale: 60, fitness: FIT, form: 50 };
const setState = (p: Player, s: St) => (p.position === 'G'
  ? { ...p, condition: withFitness({ ...p.condition, morale: 60, form: 50 }, FIT) }
  : { ...p, condition: withFitness({ ...p.condition, morale: s.morale, form: s.form }, s.fitness) });
const team = (t: TeamInput, s: St): TeamInput => ({ ...t, players: t.players.map((p) => setState(p, s)) });
const dressedOf = (t: TeamInput) => { const by = new Map(t.players.map((p) => [p.id, p])); return [...t.plan.forwardLines.flat(), ...t.plan.defensePairs.flat()].map((id) => by.get(id)!).filter(Boolean); };
const demandOf = (i: MatchInput) => { const xs = [...dressedOf(i.home), ...dressedOf(i.away)]; return fitnessDemand(xs.reduce((t, p) => t + p.skater.skating, 0) / xs.length / 10); };
let curDemand = 0;
const dayStr = (t: TeamInput) => dayStrength(t.plan, new Map(t.players.map((p) => [p.id, p])), curDemand) / 10;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const sd = (xs: number[]) => { const m = mean(xs); return Math.sqrt(mean(xs.map((x) => (x - m) ** 2))); };
const steadyK = (p: Player) => { const st = COND.STEADY_MAX - p.hidden.consistency / COND.STEADY_DIV; return COND.STEADY_PERF_BASE + st * (1 - COND.STEADY_PERF_BASE); };

function run(st: St) {
  const gd: number[] = [], win: number[] = [], rel: number[] = [], unit: number[] = [], ds: number[] = [];
  for (let i = 0; i < N; i++) {
    let input: MatchInput, aSide: 0 | 1;
    if (spiegel) {
      const A = team(mid.home, st), B = team(mirrorTeam(mid.home), NEUTRAL);
      aSide = i % 2 === 0 ? 0 : 1;
      input = { ...mid, seed: `${SEED}:fsp:${i}`, home: aSide === 0 ? A : B, away: aSide === 0 ? B : A, homeEdge: mid.homeEdge };
    } else {
      const base = inputs[i % inputs.length];
      aSide = 0;
      input = { ...base, seed: `${SEED}:fs:${i}`, home: team(base.home, st), away: team(base.away, NEUTRAL) };
    }
    curDemand = demandOf(input);
    if (i < inputs.length) ds.push(dayStr(aSide === 0 ? input.home : input.away) - dayStr(aSide === 0 ? input.away : input.home));
    const res = simulateMatch(input);
    const byId = new Map<string, Player>([...input.home.players, ...input.away.players].map((p) => [p.id, p]));
    const plans = [input.home.plan, input.away.plan] as [typeof input.home.plan, typeof input.away.plan];
    const g = gradeValues(res, plans, (id) => byId.get(id)?.position, gradeExpect(plans, byId));
    gd.push(res.score[aSide] - res.score[1 - aSide]); win.push(res.score[aSide] > res.score[1 - aSide] ? 1 : 0);
    for (const s of res.playerStats) {
      if (s.team !== aSide || g[s.playerId] === undefined) continue;
      const p = byId.get(s.playerId)!;
      if (p.position === 'G') continue;
      const r = GRADES.REL.BASE - g[s.playerId];
      rel.push(r); unit.push(r * steadyK(p));
    }
  }
  return { ds: mean(ds), gd: mean(gd), win: mean(win), rel: mean(rel), unit: mean(unit), unitSd: sd(unit) };
}

const CASES: Record<string, Omit<St, 'form'>> = { neutral: NEUTRAL, moral_top: { morale: 85, fitness: FIT }, moral_fitness_top: { morale: 85, fitness: FIT + 6 } };
const res: Record<string, Record<number, ReturnType<typeof run>>> = {};
for (const [k, c] of Object.entries(CASES)) for (const f of k === 'neutral' ? [50] : forms) (res[k] ??= {})[f] = run({ ...c, form: f });
undo();

const n0 = res.neutral[50];
const pp = (x: number) => (x >= 0 ? '+' : '') + x.toFixed(3);
console.log(`Liga ${LIGA}, Fitness neutral ${FIT}, Varianten ${extra ?? '–'}, Anspruch des Spiels ${curDemand.toFixed(2)} · Welt ${SEED}, ${spiegel ? `Spiegel (${mid.home.name}, Heimrecht abwechselnd)` : `${inputs.length} Paarungen Liga 1, A = Heim`}, ${N} Spiele je Fall; Formnote an`);
console.log('Fall / Form A        | Tagesstärke A−B | Siege A | Tordiff A | Note über Erwartung (Δ) | Formgewinn je Spiel ÷ Faktor (Δ)');
for (const [k, byF] of Object.entries(res)) for (const [f, o] of Object.entries(byF)) {
  console.log(`${(k + ' / ' + f).padEnd(20)} | ${pp(o.ds)} | ${(o.win * 100).toFixed(1)} % (${((o.win - n0.win) * 100 >= 0 ? '+' : '') + ((o.win - n0.win) * 100).toFixed(1)} Pp) | ${pp(o.gd)} | ${o.rel.toFixed(3)} (${pp(o.rel - n0.rel)}) | ${o.unit.toFixed(3)} (${pp(o.unit - n0.unit)})`);
}
// Gleichgewicht mit Rückkopplung: Δ(f) = a + b·(f − 50) aus den Formstufen; f* = 50 + K·Δ(f*)/r → f* − 50 = K·a / (r − K·b)
const ar = (r: number) => r * (2 - r);
const VARIANTS: [string, number, number][] = [
  ['heute', COND.FORM_REVERT, COND.FORM_GRADE_K],
  ['A (gleiche Streuung)', 0.04, COND.FORM_GRADE_K * Math.sqrt(ar(0.04) / ar(COND.FORM_REVERT))],
  ['F (Faktor bleibt)', 0.04, COND.FORM_GRADE_K],
];
console.log('\nVariante                | Rücklauf | Faktor | Streuung Einzelform (≈, nur Notenschwankung) | Gleichgewicht Form: Moral top | Moral + Fitness top');
for (const [name, r, K] of VARIANTS) {
  const sdForm = K * n0.unitSd / Math.sqrt(ar(r));
  const eq = (k: string) => {
    const byF = res[k];
    const fs = Object.keys(byF).map(Number).sort((a, b) => a - b);
    const d = (f: number) => byF[f].unit - n0.unit;
    const b = fs.length > 1 ? (d(fs[fs.length - 1]) - d(fs[0])) / (fs[fs.length - 1] - fs[0]) : 0;
    const a50 = d(fs[0]) - b * (fs[0] - 50);
    const den = r - K * b;
    return den > 0 ? (50 + (K * a50) / den).toFixed(1) : 'läuft weg';
  };
  console.log(`${name.padEnd(23)} | ${r} | ${K.toFixed(2)} | ${sdForm.toFixed(1)} | ${eq('moral_top')} | ${eq('moral_fitness_top')}`);
}
