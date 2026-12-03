/**
 * Gemeinsame Testwelten einmal vorrechnen (aufgerufen von tests/globalSetup.ts, zwei Prozesse parallel).
 *   ai     → tests/.fixtures/ai-season.json      (Startwert 2026, eine Liga, nur KI, komplette Saison)
 *   human  → tests/.fixtures/human-60.json        (Startwert 2027, eine Liga, Manager = Verein 1, 60 Spieltage;
 *                                                  erstes Heimspiel des Managers als Business-Spieltag „sponsorenabend“)
 *            tests/.fixtures/human-season.json    (dieselbe Welt bis Saisonende)
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { generateWorld, ensureAcademy } from '@ehm/data';
import { playDays, humanComp } from '@ehm/core';

const dir = new URL('../tests/.fixtures/', import.meta.url);
mkdirSync(dir, { recursive: true });
const save = (name: string, w: unknown) => writeFileSync(new URL(name, dir), JSON.stringify(w));

if (process.argv[2] === 'ai') {
  save('ai-season.json', playDays(generateWorld(2026, { singleLeague: true }), 1000));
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
