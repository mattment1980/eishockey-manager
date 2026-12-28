/** Tagesschritt (Z-1/T-20): Die Sprunglänge darf das Ergebnis nie verändern. */
import { describe, it, expect } from 'vitest';
import type { World } from '@ehm/schema';
import { advanceDay, advanceDays, playDay, prepareMatchday, addDays, mondayOf, humanClub, offseasonPhase, CONFIG, matchInputFor, nextFixtureOf, simulateMatch, compOf } from '@ehm/core';
import { human60, humanSeason, startWorld } from '../fixtures.ts';
import { offseasonDay, advanceOffseason, milestoneDate } from '@ehm/data';
import { OFFSEASON_PHASES } from '@ehm/core';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

/** Speichern und Laden zwischen zwei Klicks nachstellen */
const roundtrip = (w: World): World => JSON.parse(JSON.stringify(w));

describe('Tagesschritt', () => {
  langsam('30 Tage am Stück = 30 einzelne Tage (mit Speichern dazwischen)', () => {
    const start = human60();
    const jump = advanceDays(start, 30);
    let single = start;
    for (let i = 0; i < 30; i++) single = roundtrip(advanceDay(single).world);
    expect(single.date).toBe(jump.date);
    expect(JSON.stringify(single) === JSON.stringify(jump)).toBe(true);
  });

  langsam('Die Welt davor bleibt unverändert (keine versteckten Änderungen am Eingang)', () => {
    const start = human60();
    const before = JSON.stringify(start);
    advanceDays(start, 45);
    expect(JSON.stringify(start) === before).toBe(true);
  });

  langsam('Live-Spiel = gebuchtes Spiel: core rechnet selbst und kommt zum selben Ergebnis wie die Oberfläche (A-58)', () => {
    // Hauptrunde am Saisonstart: dort hat der Manager sicher Spiele (am Tag 60 kann er schon aus den Playoffs sein)
    const s = startWorld(2027, { singleLeague: true });
    const me = s.clubs[0].id;
    let w: World = { ...s, clubs: s.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) };
    for (let k = 0; k < 20; k++) {
      const ready = prepareMatchday(w);
      const comp = compOf(ready, me);
      const f = comp ? nextFixtureOf(comp, me) : null;
      const today = f && f.date === ready.prepared;
      const live = today ? simulateMatch({ ...matchInputFor(ready, f), keepEvents: true }) : null;
      const r = playDay(w);
      if (live && f) {
        const booked = r.results[f.id];
        expect(booked.score).toEqual(live.score);
        expect(booked.teamStats).toEqual(live.teamStats);
        return;
      }
      w = r.world;
    }
    throw new Error('kein Spiel des Managers in 20 Tagen');
  });

  it('Vorbereiten bis zum Anpfiff (Aufstellungs-Rückfrage) ändert den Spieltag nicht', () => {
    const start = human60();
    const direct = playDay(start).world;
    const viaPrepare = playDay(roundtrip(prepareMatchday(start))).world;
    expect(JSON.stringify(viaPrepare) === JSON.stringify(direct)).toBe(true);
  });

  langsam('Datum läuft Tag für Tag, Training einmal je Woche am ersten Tag', () => {
    let w = human60();
    const club = humanClub(w)!;
    const d0 = w.date;
    w = advanceDay(w).world;
    expect(w.date).toBe(addDays(d0, 1));
    // spätestens nach 7 Tagen ist die laufende Woche trainiert
    w = advanceDays(w, 7);
    const week = w.clubs.find((c) => c.id === club.id)!.training.week;
    expect(week?.start).toBe(mondayOf(w.date));
  });

  it('Termin mit Tag läuft erst an seinem Tag', () => {
    let w = human60();
    const club = humanClub(w)!;
    // nächster Montag, Termin am Donnerstag dieser Woche
    while (mondayOf(addDays(w.date, 1)) !== addDays(w.date, 1)) w = advanceDay(w).world;
    const monday = addDays(w.date, 1);
    const thursday = addDays(monday, 3);
    const tid = CONFIG.P12.ON ? 'teamabendP12' : 'teamabend';
    w = { ...w, clubs: w.clubs.map((c) => (c.id === club.id ? { ...c, events: { ...c.events, plan: [{ id: tid, day: thursday }] } } : c)) };
    const done = (x: World) => x.clubs.find((c) => c.id === club.id)!.events.done.some((d) => d.id === tid && d.date === thursday);
    w = advanceDays(w, 3); // Mo–Mi
    expect(done(w)).toBe(false);
    expect(w.clubs.find((c) => c.id === club.id)!.events.plan.length).toBe(1);
    w = advanceDay(w).world; // Do
    expect(done(w)).toBe(true);
  });

  langsam('Sommerpause (Z-2): Tag für Tag = Phase am Stück, Termine nach Ankern', () => {
    const start = humanSeason();
    expect(offseasonPhase(start)).toBe(0);
    // Saisonbilanz: Dienstag nach der Ligagala (Samstag nach dem letzten Finale)
    const review = milestoneDate(start, 1)!;
    expect(new Date(`${review}T12:00:00Z`).getUTCDay()).toBe(2);
    expect(review > start.date).toBe(true);
    // nie vor dem letzten Spiel einer Liga, auch wenn die Nachsaison bis Ende Mai läuft (E4.17)
    const late = { ...start, competitions: start.competitions.map((c) => { const last = c.fixtures.filter((f) => f.result).at(-1)!; return { ...c, fixtures: c.fixtures.map((f) => (f === last ? { ...f, date: `${start.season + 1}-05-28` } : f)) }; }) };
    expect(milestoneDate(late, 1)! > `${start.season + 1}-05-28`).toBe(true);
    expect(milestoneDate(late, 2)! > milestoneDate(late, 1)!).toBe(true);
    expect(milestoneDate(late, 3)! < milestoneDate(late, 4)!).toBe(true);
    // Kaderplanung frühestens am Tag nach der Saisonbilanz
    expect(milestoneDate(start, 2)! > review).toBe(true);
    const phase = advanceOffseason(start);
    let days = start;
    for (let i = 0; i < 200 && offseasonPhase(days) === 0; i++) days = roundtrip(offseasonDay(days));
    expect(OFFSEASON_PHASES[offseasonPhase(phase)!].id).toBe('review');
    expect(days.date).toBe(review);
    expect(JSON.stringify(days) === JSON.stringify(phase)).toBe(true);
  });
});
