/**
 * T-10 Fehlersuche (Mess-Code): Welt bis Saison N rechnen und sichern bzw. ab gesichertem Stand Tag für Tag weiterrechnen und vor jedem Tag
 * prüfen, ob alle Spieler der Aufstellungen im Kader des Einsatzvereins stehen.
 *   npx tsx scripts/t10-fehlersuche.ts sichern <seed> <saisons> <datei>
 *   npx tsx scripts/t10-fehlersuche.ts tage <datei>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import type { World } from '@ehm/schema';
import { LAB } from '@ehm/data';
import { squadOf, clubOf, playDay } from '@ehm/core';

const [mode, a, b, c] = process.argv.slice(2);

function lineupGaps(w: World): string[] {
  const out: string[] = [];
  for (const club of w.clubs) {
    const mp = club.matchplan;
    if (!mp) continue;
    const ids = new Set(squadOf(w, club.id).map((p) => p.id));
    for (const id of [...mp.goalies, ...mp.forwardLines.flat(), ...mp.defensePairs.flat()]) {
      if (ids.has(id)) continue;
      const p = w.players.find((x) => x.id === id);
      out.push(`${w.date} ${club.name}: ${id} ${p ? `${p.position} Vertrag ${p.contract?.clubId ?? '-'} Leihe ${p.loan?.clubId ?? '-'} seit ${p.loan?.since ?? '-'} loanedTo ${p.loanedTo?.clubId ?? '-'} verletzt ${p.injury ? 'ja' : 'nein'}` : 'Spieler fehlt in der Welt'}`);
    }
  }
  return out;
}

if (mode === 'sichern') {
  LAB.simulateLab(Number(a), Number(b), (_r, done, sec) => console.log(`Saison ${done} (${sec} s)`), {
    snapshotAfter: [Number(b)], onSnapshot: (w) => writeFileSync(c, JSON.stringify(w)),
  });
} else if (mode === 'tage') {
  let w = JSON.parse(readFileSync(a, 'utf8')) as World;
  for (let i = 0; i < 400; i++) {
    const gaps = lineupGaps(w);
    if (gaps.length) { console.log('Lücke vor dem Tag:'); gaps.forEach((g) => console.log(' ', g)); }
    let r;
    try { r = playDay(w, {}); } catch (e) { console.log(`Abbruch am ${w.date}: ${(e as Error).message}`); writeFileSync(a.replace('.json', '-abbruch.json'), JSON.stringify(w)); break; }
    if (!Object.keys(r.results).length) { console.log('Saisonende', w.date); break; }
    w = r.world;
  }
  void clubOf;
}
if (mode === 'weiter') {
  const start = JSON.parse(readFileSync(a, 'utf8')) as World;
  LAB.simulateLab(start.seed, Number(b), (_r, done, sec) => console.log(`Saison ${done} (${sec} s)`), { start, snapshotAfter: [Number(b)], onSnapshot: (w) => c && writeFileSync(c, JSON.stringify(w)) });
}
