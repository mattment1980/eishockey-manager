/**
 * Gemeinsame Testwelten einmal vorrechnen (aufgerufen von tests/globalSetup.ts, zwei Prozesse parallel).
 *   ai     → tests/.fixtures/ai-season.json      (Startwert 2026, eine Liga, nur KI, komplette Saison)
 *            tests/.fixtures/summer-*.json       (deren Sommerpause, einmal Tag für Tag gespielt: Stände und Tagesprotokoll, siehe tests/fixtures.ts)
 *   human  → tests/.fixtures/human-60.json        (Startwert 2027, eine Liga, Manager = Verein 1, 60 Spieltage;
 *                                                  erstes Heimspiel des Managers als Business-Spieltag „sponsorenabend“)
 *            tests/.fixtures/human-season.json    (dieselbe Welt bis Saisonende)
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import type { World } from '@ehm/schema';
import { generateWorld, ensureAcademy, offseasonDay } from '@ehm/data';
import { playDays, humanComp, offseasonPhase } from '@ehm/core';
import type { SummerDay } from '../tests/fixtures.ts';

const dir = new URL('../tests/.fixtures/', import.meta.url);
mkdirSync(dir, { recursive: true });
const save = (name: string, w: unknown) => writeFileSync(new URL(name, dir), JSON.stringify(w));

/** Die Sommerpause einmal Tag für Tag; Namen der Stände: `SummerState` in tests/fixtures.ts */
function summer(start: World): void {
  const s = start.season, planned = (w: World) => w.clubs.some((c) => c.plan?.season === s + 1 && c.plan.phase === 2), days: SummerDay[] = [];
  let w = start, next = 1;
  while (offseasonPhase(w) !== null) {
    const before = w, state = (name: string, x = w) => save(`summer-${name}.json`, x);
    w = offseasonDay(w);
    if (!planned(before) && planned(w)) { state('beforePlan', before); state('plan'); }
    if (offseasonPhase(w) !== offseasonPhase(before)) { if (next < 3) state(`phase${next}`); next++; }
    if (before.season === s && w.season > s) { state('0731', before); state('0801'); }
    for (const d of ['07-10', '07-30', '08-14']) if (before.date < `${s + 1}-${d}` && w.date >= `${s + 1}-${d}`) state(d.replace('-', ''));
    days.push({
      date: w.date, season: w.season, finals: w.market.finals, decideBy: w.market.decideBy,
      open: w.market.offers.filter((o) => o.status === 'open').map((o) => ({ playerId: o.playerId, clubId: o.clubId })),
      swaps: Object.fromEntries(w.clubs.flatMap((c) => (c.plan?.swaps.length ? [[c.id, c.plan.swaps]] : []))),
    });
  }
  save('summer-end.json', w);
  save('summer-days.json', days);
}

if (process.argv[2] === 'ai') {
  const w = playDays(generateWorld(2026, { singleLeague: true }), 1000);
  save('ai-season.json', w);
  // wie die Tests: vom gespeicherten Stand aus
  summer(JSON.parse(JSON.stringify(w)));
} else {
  let w = generateWorld(2027, { singleLeague: true });
  const me = w.clubs[0].id;
  w = ensureAcademy({ ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) });
  const first = humanComp(w)!.fixtures.find((f) => f.home === me && !f.result)!;
  w = { ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, stadium: { ...c.stadium, actions: { [first.id]: 'sponsorenabend' } } } : c)) };
  w = playDays(w, 60);
  save('human-60.json', w);
  save('human-season.json', playDays(w, 1000));
}
