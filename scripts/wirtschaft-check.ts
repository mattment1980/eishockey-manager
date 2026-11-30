/**
 * Wirtschaft über mehrere Saisons (Balancing Einnahmen/Ausgaben, Schulden-Folgen):
 *   npx tsx scripts/wirtschaft-check.ts [Saisons=6] [Startwert=2026]
 * Je Saison und Liga: Ergebnis Ø (T€ und % der Einnahmen), Anteil Personal und Verwaltung an den Ausgaben, Ø Etat,
 * Vereine im Minus; dazu Sanierungsfälle, Zwangsabstiege und Insolvenzen der folgenden Sommerpause.
 * Ziele (docs/wirtschaft.md): Ergebnis 0 bis +2 %, Personal 55–65 %, wenige Sanierungsfälle.
 */
import { generateWorld, advanceOffseason, offseasonPhase } from '@ehm/data';
import { playDays, levelOfClub } from '@ehm/core';

const N = Number(process.argv[2] ?? 6);
let w = generateWorld(Number(process.argv[3] ?? 2026));
for (let s = 0; s < N; s++) {
  w = playDays(w, 1000);
  const out: string[] = [];
  for (const lv of [1, 2, 3]) {
    const cs = w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv);
    let inc = 0, exp = 0, pers = 0, adm = 0, bud = 0, neg = 0;
    for (const c of cs) {
      for (const m of c.finances.ledger) for (const [k, v] of Object.entries(m.items)) {
        if (v > 0) inc += v; else exp += -v;
        if (['salaries', 'perks', 'staff', 'bonus'].includes(k)) pers -= v;
        if (k === 'admin') adm -= v;
      }
      bud += c.finances.budget;
      if (c.finances.balance < 0) neg++;
    }
    out.push(`L${lv} Erg ${((inc - exp) / cs.length / 1e3).toFixed(0)}k (${(((inc - exp) / inc) * 100).toFixed(1)} %) Pers ${((pers / exp) * 100).toFixed(0)} % Verw ${((adm / exp) * 100).toFixed(0)} % Etat ${(bud / cs.length / 1e6).toFixed(2)} M Minus ${neg}/${cs.length}`);
  }
  console.log(`Saison ${s + 1}: ${out.join(' | ')}`);
  let restr = 0;
  const before = new Set(w.market.news);
  while (offseasonPhase(w) !== null) {
    w = advanceOffseason(w);
    restr = Math.max(restr, w.clubs.filter((c) => c.finances.restructuring).length);
  }
  const hits = w.market.news.filter((x) => !before.has(x) && (x.text.startsWith('Zwangsabstieg') || x.text.startsWith('Insolvenz'))).map((x) => x.text.split(' hat')[0]);
  console.log(`  Sommer: Sanierungsfälle ${restr}${hits.length ? ` · ${hits.join(' · ')}` : ' · keine Zwangsabstiege/Insolvenzen'}`);
}
