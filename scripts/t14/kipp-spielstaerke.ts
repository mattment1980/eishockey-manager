/**
 * T-14 S3 Punkt 5: Wie viel schlechter spielt ein gekippter Verein? Je Team-Spiel beim Anpfiff: Ruhe, Tagesstärke minus Nennstärke der
 * Aufstellung (Stärkepunkte, die der Zustand bringt oder kostet), davon Moral, Form und Fitness einzeln (Tagesstärke mit dem Wert auf „normal“
 * gegen den echten Wert), Mannschaftsschnitte und Sieg gegen die Erwartung aus der Nennstärke. Gruppen: Kipp-Phase (Ruhe < −40, ≥ 6 Wochen), die
 * 8 Wochen davor, Mittelfeld (|Ruhe| ≤ 15), Euphorie (> +40, ≥ 6 Wochen); dazu nach Ruhe-Stufen. Nur lesen, Spiel unverändert.
 *   pnpm tsx scripts/t14/kipp-spielstaerke.ts <startwert> <saisons> [variante…]
 */
import type { Player } from '@ehm/schema';
import { CONFIG, calmOf, clubOf, dayStrength, fitnessOf, leagueDemand, levelOfClub, mondayOf, playerIndex, simulateMatch, teamStrength, toDisplay1 } from '@ehm/core';
import { LAB } from '@ehm/data';

const [seedS, seasonsS, ...variants] = process.argv.slice(2);
const seed = Number(seedS ?? 11), seasons = Number(seasonsS ?? 4);
const undo = LAB.applyParams(Object.assign({}, ...variants.map((v) => LAB.VARIANTEN[v].params)));
const REF = (CONFIG as unknown as { STATE: { REF_MORALE: { normal: number }; REF_FITNESS: { normal: number }; REF_FORM?: { normal: number } } }).STATE;

type G = { id: string; season: number; lv: number; week: string; calm: number; gap: number; dMor: number; dForm: number; dFit: number; mor: number; form: number; fit: number; nom: number; res: number };
const games: G[] = [];
let first = -1;
/** Erwartete Siegchance aus dem Abstand der Nennstärke: +1 Punkt ≈ 64 %, Heimvorteil ≈ 55,5 % bei gleicher Stärke (Welt-Lauf) */
const expect = (d: number) => 1 / (1 + Math.exp(-(0.575 * d)));
const HOME = 0.385;

LAB.simulateLab(seed, seasons, (_r, d, sec) => console.error(`Saison ${d} fertig (${sec.toFixed(0)} s)`), {
  t10: false,
  play: (input, ctx) => {
    const w = ctx.world;
    if (first < 0) first = w.season;
    const res = simulateMatch(input);
    if (w.season === first) return res;
    const byId = playerIndex(w);
    const rows = [input.home.clubId, input.away.clubId].map((id): Omit<G, 'res'> | null => {
      const c = clubOf(w, id);
      if (!c?.matchplan) return null;
      const plan = c.matchplan, dem = leagueDemand(w, id);
      const ids = new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies]);
      const skaters = [...plan.forwardLines.flat(), ...plan.defensePairs.flat()].map((x) => byId.get(x)).filter((p): p is Player => !!p);
      if (!skaters.length) return null;
      const nom = toDisplay1(teamStrength(plan, byId)), day = toDisplay1(dayStrength(plan, byId, dem));
      const withCond = (f: (c0: Player['condition']) => Player['condition']) => {
        const m = new Map(byId);
        for (const x of ids) { const p = byId.get(x); if (p) m.set(x, { ...p, condition: f(p.condition) }); }
        return day - toDisplay1(dayStrength(plan, m, dem));
      };
      const avg = (g: (p: Player) => number) => skaters.reduce((t, p) => t + g(p), 0) / skaters.length;
      return { id, season: w.season, lv: levelOfClub(w, id), week: mondayOf(w.date), calm: calmOf(w, id), gap: day - nom, nom,
        dMor: withCond((x) => ({ ...x, morale: REF.REF_MORALE.normal })), dForm: withCond((x) => ({ ...x, form: 50 })),
        dFit: avg((p) => fitnessOf(p.condition)) - REF.REF_FITNESS.normal, mor: avg((p) => p.condition.morale), form: avg((p) => p.condition.form), fit: avg((p) => fitnessOf(p.condition)) };
    });
    const [h, a] = rows;
    if (h && a) {
      const pH = expect(h.nom - a.nom + HOME), won = res.score[0] > res.score[1] ? 1 : 0;
      games.push({ ...h, res: won - pH }, { ...a, res: 1 - won - (1 - pH) });
    }
    return res;
  },
});
undo();

const by = new Map<string, G[]>();
for (const g of games) { const k = `${g.id}|${g.season}`; (by.get(k) ?? by.set(k, []).get(k)!).push(g); }
const groups: Record<string, G[]> = { kipp: [], davor: [], mitte: [], euphorie: [] };
let phases = 0;
for (const rows of by.values()) {
  const weeks = [...new Set(rows.map((r) => r.week))];
  const calm = weeks.map((w) => rows.find((r) => r.week === w)!.calm); // Ruhe beim ersten Spiel der Woche (wie die Zerlegung)
  const mark = (inside: (v: number) => boolean, name: string) => {
    for (let i = 0; i < weeks.length;) {
      let j = i; while (j < weeks.length && inside(calm[j])) j++;
      if (j - i >= 6) {
        const set = new Set(weeks.slice(i, j)); groups[name].push(...rows.filter((r) => set.has(r.week)));
        if (name === 'kipp') { phases++; const pre = new Set(weeks.slice(Math.max(0, i - 8), i)); groups.davor.push(...rows.filter((r) => pre.has(r.week))); }
      }
      i = Math.max(j, i + 1);
    }
  };
  mark((v) => v < -40, 'kipp'); mark((v) => v > 40, 'euphorie');
  groups.mitte.push(...rows.filter((r) => Math.abs(r.calm) <= 15));
}
const mean = (xs: number[]) => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : NaN);
const s2 = (x: number) => (Number.isNaN(x) ? '–' : (x >= 0 ? '+' : '') + x.toFixed(2));
const line = (label: string, xs: G[]) => console.log(`  ${label.padEnd(26)} n ${String(xs.length).padStart(5)} | Ruhe ${mean(xs.map((x) => x.calm)).toFixed(0)} | Zustand ${s2(mean(xs.map((x) => x.gap)))} Punkte (Moral ${s2(mean(xs.map((x) => x.dMor)))}, Form ${s2(mean(xs.map((x) => x.dForm)))}) | Ø Moral ${mean(xs.map((x) => x.mor)).toFixed(1)}, Form ${mean(xs.map((x) => x.form)).toFixed(1)}, Fitness ${mean(xs.map((x) => x.fit)).toFixed(1)} | Siege gegen Erwartung ${s2(100 * mean(xs.map((x) => x.res)))} Pp`);
console.log(`Welt ${seed}, ${seasons} Saisons, Varianten ${variants.join(', ') || 'Basis'}; ${phases} Kipp-Phasen`);
for (const lv of [0, 1, 2, 3]) {
  console.log(lv ? `Liga ${lv}` : 'Alle Ligen');
  for (const k of Object.keys(groups)) line(k, groups[k].filter((g) => !lv || g.lv === lv));
}
console.log('Nach Ruhe-Stufe (alle Ligen)');
for (const [a, b] of [[-101, -60], [-60, -40], [-40, -20], [-20, 0], [0, 20], [20, 40], [40, 60], [60, 101]]) line(`${a} … ${b}`, games.filter((g) => g.calm >= a && g.calm < b));
// Pflichtmessung Lauf 2 (Matthias 21.12.2026, 23:41): Wie oft und wie lange haben Vereine einen deutlichen Bonus aus Fitness, Moral und Form?
console.log('Bonus-Zustand (Tagesstärke über Nennstärke)');
const TOP = 0.6;
for (const lv of [1, 2, 3]) {
  const xs = games.filter((g) => g.lv === lv), pc = (f: (g: G) => boolean) => ((100 * xs.filter(f).length) / Math.max(1, xs.length)).toFixed(1).padStart(4);
  let clubs = 0, n = 0; const runs: number[] = [];
  for (const rows of by.values()) {
    if (rows[0].lv !== lv) continue;
    n++;
    if (rows.some((g) => g.gap >= TOP)) clubs++;
    for (let i = 0; i < rows.length;) { let j = i; while (j < rows.length && rows[j].gap >= TOP) j++; if (j > i) runs.push(j - i); i = Math.max(j, i + 1); }
  }
  const top = xs.filter((g) => g.gap >= TOP), m = (f: (g: G) => number) => s2(mean(top.map(f)));
  runs.sort((a, b) => a - b);
  console.log(`  Liga ${lv}: Team-Spieltage ≥ +0,3 ${pc((g) => g.gap >= 0.3)} % · ≥ +0,6 ${pc((g) => g.gap >= 0.6)} % · ≥ +1,0 ${pc((g) => g.gap >= 1)} % · ≤ −0,3 ${pc((g) => g.gap <= -0.3)} % | Vereine je Saison mit ≥ +0,6: ${clubs} von ${n} (${((14 * clubs) / Math.max(1, n)).toFixed(1)} je 14) | Phasen ${runs.length}, Spiele am Stück Median ${runs[runs.length >> 1] ?? '–'}, längste ${runs.at(-1) ?? '–'}, ab 5 Spielen ${runs.filter((x) => x >= 5).length} | Bonus dabei ${m((g) => g.gap)} = Moral ${m((g) => g.dMor)}, Form ${m((g) => g.dForm)}, Fitness und Rest ${m((g) => g.gap - g.dMor - g.dForm)}`);
}
console.log('JSON ' + JSON.stringify(Object.fromEntries(Object.entries(groups).map(([k, xs]) => [k, [1, 2, 3].map((lv) => { const g = xs.filter((x) => x.lv === lv); return [g.length, ...(['calm', 'gap', 'dMor', 'dForm', 'mor', 'form', 'fit', 'res'] as const).map((f) => g.reduce((t, x) => t + x[f], 0))]; })]))));
