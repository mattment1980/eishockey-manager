/**
 * T-14 Schicht 8: Anzeige-Gewichte aus der Wirkungskarte (Matthias 19.12.2026: Grundstärke = einfache Formel aus der Karte).
 * Gewicht je Wert und Position = Anteil an der Wirkung der Position in Prozent ÷ 10 (aus `docs/t14-daten/wirkungskarte-cw.json`,
 * Center und Flügel getrennt). Gibt den Vorschlag für `OVERALL_W` aus und vergleicht die Gesamtstärke vorher/nachher (Startwelten).
 *   KARTE_CW=1 pnpm tsx scripts/wirkungskarte.ts 3000 1 && pnpm tsx scripts/t14-gewichte.ts
 */
import { readFileSync } from 'node:fs';
import { CONFIG, overall } from '@ehm/core';
import { generateWorld } from '@ehm/data';

const K = JSON.parse(readFileSync('docs/t14-daten/wirkungskarte-cw.json', 'utf8')).wirkung as Record<'C' | 'W' | 'D' | 'G', Record<string, number>>;
const W: Record<string, Record<string, number>> = {};
for (const g of ['C', 'W', 'D', 'G'] as const) {
  const tot = Object.values(K[g]).reduce((a, x) => a + Math.max(0, x), 0);
  W[g] = Object.fromEntries(Object.entries(K[g]).filter(([, x]) => x > 0).map(([k, x]) => [k, Math.round((x / tot) * 1000) / 100]));
}
console.log(JSON.stringify(W));
const old = JSON.parse(JSON.stringify(CONFIG.OVERALL_W));
const worlds = [2026, 2027].map((s) => generateWorld(s));
const grp = (p: string) => (p === 'G' ? 'G' : p === 'C' ? 'C' : p === 'LD' || p === 'RD' ? 'D' : 'W');
const avg = () => {
  const a: Record<string, [number, number]> = {};
  for (const w of worlds) for (const p of w.players) { if (!p.contract) continue; const g = grp(p.position); a[g] ??= [0, 0]; a[g][0] += overall(p); a[g][1]++; }
  return Object.fromEntries(Object.entries(a).map(([g, [s, n]]) => [g, s / n / 10]));
};
const before = avg();
const CW = CONFIG.OVERALL_W as Record<string, Record<string, number>>;
for (const g of ['C', 'W', 'D', 'G']) { for (const k of Object.keys(CW[g])) delete CW[g][k]; Object.assign(CW[g], W[g]); }
const after = avg();
for (const g of ['C', 'W', 'D', 'G']) console.log(`${g}: Ø Gesamtstärke ${before[g].toFixed(2)} → ${after[g].toFixed(2)}`);
// Rangfolge: wie stark ändert sich die Reihenfolge der Spieler je Position? (Spearman)
for (const g of ['C', 'W', 'D', 'G']) {
  const ps = worlds[0].players.filter((p) => p.contract && grp(p.position) === g);
  for (const k of Object.keys(CW[g])) delete CW[g][k]; Object.assign(CW[g], old[g]);
  const o = ps.map((p) => overall(p));
  for (const k of Object.keys(CW[g])) delete CW[g][k]; Object.assign(CW[g], W[g]);
  const n = ps.map((p) => overall(p));
  const rank = (v: number[]) => { const idx = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]); const r = new Array(v.length); idx.forEach(([, i], j) => (r[i] = j)); return r; };
  const ro = rank(o), rn = rank(n), m = ps.length;
  const d2 = ro.reduce((s, x, i) => s + (x - rn[i]) ** 2, 0);
  const moved = o.map((x, i) => Math.abs(n[i] - x) / 10).sort((a, b) => b - a);
  console.log(`${g}: Rangfolge Spearman ${(1 - (6 * d2) / (m * (m * m - 1))).toFixed(3)} · größte Verschiebung ${moved[0].toFixed(1)} · 90 % bis ${moved[Math.floor(m * 0.1)].toFixed(1)} Stärkepunkte (n ${m})`);
}
