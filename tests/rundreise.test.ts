/**
 * Tests: Speichern → Laden → Weiterspielen (P-27 V8). Eine Manager-Welt mit allen Ligen läuft einmal durchgehend bis kurz nach dem
 * zweiten Saisonstart; an fünf Punkten (Saisonmitte, Wechselfrist, Exit-Gespräche, Sommer, Saisonstart) wird über
 * `exportWorldJson`/`importWorldJson` gesichert und geladen und bis zum nächsten Punkt weitergespielt – die Welt muss dort inhaltlich
 * gleich dem durchgehenden Lauf sein (Inhalt; die Reihenfolge der Schlüssel ordnet die Schemaprüfung beim Laden neu). So ist jeder Abschnitt einmal geladen gespielt, jede Abweichung fällt am nächsten Punkt auf.
 *
 * Teuer (alle Ligen, gut eine Saison, mehrere Minuten): läuft nur mit `EHM_RUNDREISE=1`, das `pnpm check:full` setzt. Eine Welt mit einer
 * Liga taugt nicht – das Laden ergänzt dort das ganze Ligensystem (`ensureLeagueSystem`, für alte Spielstände gewollt).
 * Eigene Simulation statt `fixtures.ts`, weil der Test einen besonderen Ablauf braucht.
 */
import { describe, it, expect } from 'vitest';
import type { World } from '@ehm/schema';
import { OFFSEASON_PHASES, humanComp, offseasonPhase, playDays } from '@ehm/core';
import { ensureAcademy, exportWorldJson, generateWorld, importWorldJson, offseasonDay } from '@ehm/data';

const phaseId = (w: World) => (offseasonPhase(w) === null ? 'saison' : OFFSEASON_PHASES[w.offseason!.phase]?.id);
/** Ein Schritt des Spiels: Spieltag in der Saison, Tag in der Sommerpause */
const step = (w: World): World => (offseasonPhase(w) !== null ? offseasonDay(w) : playDays(w, 1));
/** Inhalt ohne Reihenfolge der Schlüssel (das Laden gibt Objekte in Schema-Reihenfolge zurück) */
const canon = (json: string): string => {
  const sort = (o: unknown): unknown => (Array.isArray(o) ? o.map(sort) : o && typeof o === 'object'
    ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, sort((o as Record<string, unknown>)[k])])) : o);
  return JSON.stringify(sort(JSON.parse(json)));
};
const load = (json: string): World => {
  const r = importWorldJson(json);
  if (!r.ok) throw new Error(r.errors.join('; '));
  return r.world;
};

describe.skipIf(!process.env.EHM_RUNDREISE)('Speichern → Laden → Weiterspielen (P-27 V8)', () => {
  it('an fünf Punkten gesichert und geladen, bis zum nächsten Punkt gleich dem durchgehenden Lauf', () => {
    let w = generateWorld(2027);
    const me = w.clubs.find((c) => c.leagueId === 'de-2')!.id;
    w = ensureAcademy({ ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) });
    const start = w.season;
    const comp = humanComp(w)!;
    const regular = comp.fixtures.filter((f) => f.stage === 'regular').map((f) => f.date).sort();
    const mid = regular[Math.floor(regular.length / 2)];
    const deadline = comp.transferDeadline;

    // durchgehender Lauf: Punkte als JSON sichern, Schritte je Abschnitt zählen
    const marks: { name: string; json: string; at: number }[] = [];
    const want: { name: string; hit: (prev: World, next: World) => boolean }[] = [
      { name: 'Saisonmitte', hit: (_, n) => n.season === start && n.date >= mid },
      // vor der Frist sichern: der nächste Schritt überschreitet sie
      { name: 'Wechselfrist', hit: (p, n) => p.date < deadline && n.date >= deadline },
      { name: 'Exit-Gespräche', hit: (_, n) => phaseId(n) === 'talks' },
      { name: 'Sommer', hit: (_, n) => phaseId(n) === 'summer' },
      { name: 'Saisonstart', hit: (_, n) => n.season === start + 1 && offseasonPhase(n) === null },
    ];
    let n = 0;
    let end = Infinity;
    for (; n < end && n < 400; n++) {
      const next = step(w);
      const k = marks.length;
      if (k < want.length && want[k].hit(w, next)) {
        // Wechselfrist: der Stand vor dem Schritt; sonst der Stand nach dem Schritt
        const before = want[k].name === 'Wechselfrist';
        marks.push({ name: want[k].name, json: exportWorldJson(before ? w : next), at: before ? n : n + 1 });
        if (marks.length === want.length) end = n + 1 + 5; // nach dem Saisonstart noch fünf Schritte
      }
      w = next;
    }
    expect(marks.map((m) => m.name)).toEqual(want.map((x) => x.name));
    marks.push({ name: 'Ende', json: exportWorldJson(w), at: n });

    for (let k = 0; k < marks.length - 1; k++) {
      const from = marks[k], to = marks[k + 1];
      // Laden allein ändert nichts
      expect(canon(exportWorldJson(load(from.json))) === canon(from.json), `Laden bei ${from.name}`).toBe(true);
      let x = load(from.json);
      for (let i = from.at; i < to.at; i++) x = step(x);
      expect(canon(exportWorldJson(x)) === canon(to.json), `geladen bei ${from.name}, weitergespielt bis ${to.name}`).toBe(true);
    }
  }, 30 * 60_000);
});
