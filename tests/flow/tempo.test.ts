/** Tests: Tempo-Umbau des Tagesablaufs (Simulationsumgebung, Lieferung 2) – die schnellen Wege liefern dasselbe wie die alten */
import { describe, it, expect } from 'vitest';
import { ageOn, compOf, fixturesOfClub, mergeTable, playerIndex, staffOfClub, staffLevel } from '@ehm/core';
import { aiSeason } from '../fixtures.ts';

describe('Tempo-Umbau: gleiche Ergebnisse', () => {
  it('ageOn rechnet aus dem Text dasselbe wie über das Datum', () => {
    const viaDate = (birth: string, date: string) => {
      const b = new Date(`${birth}T12:00:00`), d = new Date(`${date}T12:00:00`);
      let age = d.getFullYear() - b.getFullYear();
      if (d.getMonth() < b.getMonth() || (d.getMonth() === b.getMonth() && d.getDate() < b.getDate())) age--;
      return age;
    };
    const births = ['1990-01-01', '1995-02-28', '1996-02-29', '2000-07-31', '2004-12-31', '2008-08-01'];
    const dates = ['2026-08-01', '2027-01-01', '2027-02-28', '2027-03-01', '2027-07-31', '2028-02-29', '2028-12-31'];
    for (const b of births) for (const d of dates) expect(ageOn(b, d), `${b} am ${d}`).toBe(viaDate(b, d));
    expect(ageOn('2000-05-17', '2026-05-16')).toBe(25);
    expect(ageOn('2000-05-17', '2026-05-17')).toBe(26);
  });

  it('mergeTable: Werte ersetzt, Neues hinten angehängt, Reihenfolge wie beim direkten Zuweisen', () => {
    const base = { 'a|b': 50, 'c|d': 60, 'e|f': 70 };
    const direct: Record<string, number> = { ...base };
    const delta = new Map<string, number>();
    for (const [k, v] of [['c|d', 61.5], ['x|y', 50.2], ['a|b', 49], ['x|y', 50.4], ['m|n', 55]] as [string, number][]) { direct[k] = v; delta.set(k, v); }
    const merged = mergeTable(base, delta);
    expect(JSON.stringify(merged)).toBe(JSON.stringify(direct));
    expect(base).toEqual({ 'a|b': 50, 'c|d': 60, 'e|f': 70 });
    expect(JSON.stringify(mergeTable(base, new Map()))).toBe(JSON.stringify(base));
  });

  it('fixturesOfClub, playerIndex und staffOfClub liefern dasselbe wie das Durchsuchen der Listen', () => {
    const w = aiSeason();
    for (const c of w.clubs.slice(0, 12)) {
      const slow = (compOf(w, c.id)?.fixtures ?? []).filter((f) => f.home === c.id || f.away === c.id);
      expect(fixturesOfClub(w, c.id).map((f) => f.id)).toEqual(slow.map((f) => f.id));
      expect(staffOfClub(w, c.id).map((s) => s.id)).toEqual(w.staff.filter((s) => s.contract?.clubId === c.id).map((s) => s.id));
      expect(staffLevel(w, c.id, 'headCoach')).toBeGreaterThanOrEqual(0);
    }
    const idx = playerIndex(w);
    expect(idx.size).toBe(w.players.length);
    for (const p of w.players.slice(0, 50)) expect(idx.get(p.id)).toBe(p);
    expect(fixturesOfClub(w, 'gibt-es-nicht')).toEqual([]);
    // neue Liste → neuer Zwischenspeicher
    const w2 = { ...w, players: w.players.slice(1) };
    expect(playerIndex(w2).has(w.players[0].id)).toBe(false);
  });
});
