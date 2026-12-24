/**
 * T-14 Schicht 5, A40 (E10): Wie viel Leistung bringt ein Geheimtipp der Berater je € gegen den Markt? Nur Manager-Vereine bekommen Anrufe, deshalb nicht im
 * Welt-Lauf. Rechnet mit den Regeln aus `AGENTS` und den Basispreisen eines Weltstands, ohne Simulation. Annahme: Wer nichts weiß, nimmt jeden Tipp.
 *   npx tsx scripts/t14/geheimtipps.ts [Spielstand.json …]   (ohne Angabe: Startwelten 2026, 2027, 2028)
 */
import { readFileSync } from 'node:fs';
import type { World } from '@ehm/schema';
import { AGENTS, leagueMean, levelOfClub, priceAt } from '@ehm/core';
import { generateWorld } from '@ehm/data';

const files = process.argv.slice(2);
const worlds: World[] = files.length ? files.map((f) => JSON.parse(readFileSync(f, 'utf8')) as World) : [2026, 2027, 2028].map((s) => generateWorld(s));
const TIERS = ['gem', 'solid', 'flop'] as const, STEPS = 20;
console.log('Marktwert je bezahltem Euro (1,00 = so gut wie der Markt), Stürmer aus dem Ausland, Mittel über alle Vereine');
console.log('Liga | alle Tipps blind | nur Schnäppchen | nur solide | nur Flops');
for (const lv of [1, 2, 3]) {
  const by = Object.fromEntries(TIERS.map((t) => [t, { worth: 0, paid: 0 }]));
  for (const w of worlds) for (const c of w.clubs) {
    if (!c.matchplan || levelOfClub(w, c.id) !== lv) continue;
    const mid = leagueMean(w, c.id);
    for (const t of TIERS) for (let i = 0; i < STEPS; i++) {
      const [a, b] = AGENTS.GEM_QUALITY[t], price = priceAt(w.market.salaryPrices, (mid + a + ((b - a) * (i + 0.5)) / STEPS) / 10, 'F:a:b')!;
      by[t].worth += price * AGENTS.GEM_TIER[t]; by[t].paid += price * AGENTS.GEM_ASK[t] * AGENTS.GEM_TIER[t];
    }
  }
  const f = (ts: readonly (typeof TIERS)[number][]) => (ts.reduce((s, t) => s + by[t].worth, 0) / ts.reduce((s, t) => s + by[t].paid, 0)).toFixed(2).replace('.', ',');
  console.log(`${lv} | ${f(TIERS)} | ${f(['gem'])} | ${f(['solid'])} | ${f(['flop'])}`);
}
