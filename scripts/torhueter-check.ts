/**
 * Torhüter-Prüfung (O-08, Matthias 07.12.2026): Fangquote (Save Pct) nach Torhüterstärke je Liga über ganze Hauptrunden.
 * Maßstab echte Liga: Spitze 92,5–93,0 %, schwacher Stammtorhüter 90–90,5 %.
 *
 *   pnpm tsx scripts/torhueter-check.ts [welten=4] [start=2026] [min. Schüsse=400]
 *
 * Gezählt werden Torhüter mit mindestens so vielen Schüssen in der Hauptrunde (Stammtorhüter, Teilzeit-Stammkräfte).
 * Die Fangquote einer Saison streut schon durch Zufall (bei 800 Schüssen etwa ±1 Punkt), deshalb zeigt das Skript
 * neben Spitze/Schluss auch den Schnitt je Stärke-Drittel – das trennt Können von Glück.
 */
import { generateWorld } from '@ehm/data';
import { levelOfClub, overall, playDays, toDisplay1 } from '@ehm/core';
import type { World } from '@ehm/schema';

const [welten = 4, start = 2026, minSa = 400] = process.argv.slice(2).map(Number);
type Row = { lv: number; str: number; sa: number; ga: number };
const rows: Row[] = [];

for (let i = 0; i < welten; i++) {
  const t0 = Date.now();
  let w: World = generateWorld(start + i);
  // eine Hauptrunde aller Ligen (Nachsaison ausgenommen: nur `regular`)
  w = playDays(w, 400, (x) => x.competitions.every((c) => c.fixtures.every((fx) => fx.stage !== 'regular' || fx.result)));
  const byId = new Map(w.players.map((p) => [p.id, p]));
  for (const comp of w.competitions) {
    for (const [id, s] of Object.entries(comp.stats.regular)) {
      const p = byId.get(id);
      if (!p || p.position !== 'G' || s.sa < minSa) continue;
      rows.push({ lv: levelOfClub(w, s.clubId), str: overall(p), sa: s.sa, ga: s.ga });
    }
  }
  console.log(`Welt ${start + i}: ${Math.round((Date.now() - t0) / 1000)} s`);
}

const pct = (sa: number, ga: number) => (sa > 0 ? (100 * (sa - ga)) / sa : NaN);
const f = (x: number, d = 1) => x.toFixed(d).replace('.', ',');
for (const lv of [1, 2, 3]) {
  const r = rows.filter((x) => x.lv === lv).sort((a, b) => b.str - a.str);
  if (!r.length) continue;
  const sum = (xs: Row[]) => pct(xs.reduce((t, x) => t + x.sa, 0), xs.reduce((t, x) => t + x.ga, 0));
  const third = Math.max(1, Math.floor(r.length / 3));
  const top = r.slice(0, third), mid = r.slice(third, r.length - third), low = r.slice(r.length - third);
  const sv = r.map((x) => pct(x.sa, x.ga)).sort((a, b) => b - a);
  const q = (k: number) => sv[Math.min(sv.length - 1, Math.floor(k * sv.length))];
  const strR = (xs: Row[]) => `${f(toDisplay1(xs[xs.length - 1].str))}–${f(toDisplay1(xs[0].str))}`;
  // Steigung: Fangquote je Stärkepunkt (Anzeige 1–20), gewichtet nach Schüssen
  const n = r.reduce((t, x) => t + x.sa, 0);
  const mx = r.reduce((t, x) => t + x.sa * toDisplay1(x.str), 0) / n, my = r.reduce((t, x) => t + x.sa * pct(x.sa, x.ga), 0) / n;
  const cov = r.reduce((t, x) => t + x.sa * (toDisplay1(x.str) - mx) * (pct(x.sa, x.ga) - my), 0) / n;
  const vx = r.reduce((t, x) => t + x.sa * (toDisplay1(x.str) - mx) ** 2, 0) / n;
  console.log(`\nLiga ${lv}: ${r.length} Torhüter (≥ ${minSa} Schüsse), Ligaschnitt ${f(sum(r), 2)} %`);
  console.log(`  Stärke-Drittel   oben (${strR(top)}) ${f(sum(top), 2)} %  ·  Mitte (${strR(mid)}) ${f(sum(mid), 2)} %  ·  unten (${strR(low)}) ${f(sum(low), 2)} %`);
  console.log(`  Einzelsaisons    beste ${f(sv[0], 2)} %  ·  90. Perzentil ${f(q(0.1), 2)} %  ·  Median ${f(q(0.5), 2)} %  ·  10. Perzentil ${f(q(0.9), 2)} %  ·  schlechteste ${f(sv[sv.length - 1], 2)} %`);
  console.log(`  je Stärkepunkt  ${f(cov / Math.max(1e-9, vx), 2)} Punkte Fangquote  (Stärke Ø ${f(mx)})`);
}
