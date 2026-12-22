/**
 * T-14 Schicht 4 (E4.14, E4.15): Startwelten je Variante, nur erzeugt, keine Saison. Verhältnis Etat und Gehaltsrahmen (höchster ÷ niedrigster),
 * Abstand des schwächsten Vereins zum Schnitt seiner Staffel, Spanne der Kaderstärke.
 *   npx tsx scripts/t14/startwelt.ts <Welten> [Variante …]     Startwerte ab 2026
 */
import { LAB, generateWorld } from '@ehm/data';
import { teamStrength, toDisplay1 } from '@ehm/core';

const [n, ...keys] = process.argv.slice(2);
const mean = (xs: number[]) => xs.reduce((t, x) => t + x, 0) / xs.length;
for (const key of ['heute', ...keys]) {
  const undo = key === 'heute' ? () => {} : LAB.applyParams(LAB.VARIANTEN[key].params);
  const R: Record<string, { bud: number[]; fr: number[]; gap: number[]; span: number[]; avg: number[]; low: Map<string, number> }> = {};
  for (let s = 0; s < Number(n); s++) {
    const w = generateWorld(2026 + s);
    const byId = new Map(w.players.map((p) => [p.id, p]));
    const str = (id: string) => toDisplay1(teamStrength(w.clubs.find((c) => c.id === id)!.matchplan!, byId));
    for (const l of w.leagues.filter((x) => x.playable)) {
      const cs = w.clubs.filter((c) => c.leagueId === l.id);
      const r = (R[l.id] ??= { bud: [], fr: [], gap: [], span: [], avg: [], low: new Map() });
      const q = (f: (c: (typeof cs)[number]) => number) => Math.max(...cs.map(f)) / Math.min(...cs.map(f));
      const v = cs.map((c) => str(c.id)), m = mean(v), lo = Math.min(...v);
      r.bud.push(q((c) => c.finances.budget)); r.fr.push(q((c) => c.finances.salaryBudget)); r.gap.push(m - lo); r.span.push(Math.max(...v) - lo); r.avg.push(m);
      const who = cs[v.indexOf(lo)].shortName; r.low.set(who, (r.low.get(who) ?? 0) + 1);
    }
  }
  console.log(`\n${key}`);
  for (const [id, r] of Object.entries(R)) console.log(`  ${id.padEnd(6)} Etat ${mean(r.bud).toFixed(2)} · Rahmen ${mean(r.fr).toFixed(2)} (max ${Math.max(...r.fr).toFixed(2)}) · Schwächster ${mean(r.gap).toFixed(2)} (max ${Math.max(...r.gap).toFixed(2)}) unter dem Schnitt ${mean(r.avg).toFixed(2)} · Spanne ${mean(r.span).toFixed(2)} · ${[...r.low].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, c]) => `${k} ${c}`).join(', ')}`);
  undo();
}
