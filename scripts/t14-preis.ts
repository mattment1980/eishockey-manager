/**
 * T-14 Schicht 8 (M8c, K8.5): Wirkung je 100.000 € Gehalt je Spielertyp – nur Labor.
 * Wirkung je Anzeigepunkt eines Spielers = sein Anteil an der Mannschaftsstärke (Torhüter TEAM_GOALIE_SHARE × Einsatzanteil des Starters,
 * Feldspieler (1 − TEAM_GOALIE_SHARE) × Anteil der Gruppe ÷ Zahl der Aufgestellten). Preis = Marktgehalt (`marketSalary`) im Stärkeband.
 *   pnpm tsx scripts/t14-preis.ts [Spieltage=0]
 */
import { CONFIG, marketSalary, overall, playDays, toDisplay } from '@ehm/core';
import type { Player, World } from '@ehm/schema';
import { generateWorld } from '@ehm/data';

const DAYS = Number(process.argv[2] ?? 0);
const START_G = 0.8; // Einsatzanteil des Stammtorhüters (Annahme, nur Labor)
const fam = (p: Player) => (p.position === 'G' ? 'G' : p.position === 'LD' || p.position === 'RD' ? 'D' : 'F');
const eff = { F: (1 - CONFIG.TEAM_GOALIE_SHARE) * (1 - CONFIG.TEAM_DEF_SHARE) / 12, D: (1 - CONFIG.TEAM_GOALIE_SHARE) * CONFIG.TEAM_DEF_SHARE / 6, G: CONFIG.TEAM_GOALIE_SHARE * START_G } as Record<string, number>;
const worlds: World[] = [2026, 2027].map((s) => (DAYS ? playDays(generateWorld(s), DAYS) : generateWorld(s)));
const rows: Record<string, Record<number, number[]>> = { F: {}, D: {}, G: {} };
for (const w of worlds) for (const p of w.players) {
  if (!p.contract) continue;
  const q = toDisplay(overall(p));
  (rows[fam(p)][q] ??= []).push(marketSalary(w, p));
}
const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
console.log(`Spieltage ${DAYS} · Wirkung je Anzeigepunkt (Anteil Mannschaftsstärke): F ${eff.F.toFixed(4)} D ${eff.D.toFixed(4)} G ${eff.G.toFixed(4)}`);
console.log('Stärke | Gehalt F / D / G (Median, T€) | Wirkung je 100.000 € relativ zu F');
for (let q = 7; q <= 16; q++) {
  const s = ['F', 'D', 'G'].map((f) => (rows[f][q]?.length >= 3 ? med(rows[f][q]) : NaN));
  // Gehalt für +1 Stärkepunkt: Steigung der Gehaltskurve je Familie (q → q+1)
  const n = ['F', 'D', 'G'].map((f) => rows[f][q]?.length ?? 0);
  const v = ['F', 'D', 'G'].map((f, i) => eff[f] / s[i]);
  console.log(`${q} | ${s.map((x) => (Number.isNaN(x) ? '–' : (x / 1000).toFixed(0))).join(' / ')} (n ${n.join('/')}) | ${v.map((x) => (Number.isNaN(x) ? '–' : (x / v[0]).toFixed(2))).join(' / ')}`);
}
