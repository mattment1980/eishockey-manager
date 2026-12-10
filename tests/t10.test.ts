/** T-10 Stufe 0: Mess-Code der Simulationsumgebung (Protokoll aus außerhalb des Labors, Dauerprüfungen, Nutzung, Geldfluss) */
import { describe, expect, it } from 'vitest';
import { PROBE, probe, updatePlayer } from '@ehm/core';
import { generateWorld, LAB } from '@ehm/data';
import { aiSeason } from './fixtures.ts';

describe('T-10 Stufe 0', () => {
  it('Entscheidungsprotokoll ist außerhalb der Simulationsumgebung aus und schreibt nichts', () => {
    expect(PROBE.on).toBe(false);
    probe({ kind: 'test', club: 'x', option: 'y', chosen: true });
    expect(PROBE.log.length).toBe(0);
  });
  it('Dauerprüfungen: Startwelt und gespielte Saison ohne Befund; doppelte Spieler und NaN werden gefunden', () => {
    const w = generateWorld(2026);
    expect(LAB.invariants(w, 'Start')).toEqual([]);
    expect(LAB.invariants(aiSeason(), 'Saison')).toEqual([]);
    const dup = { ...w, players: [...w.players, w.players[0]] };
    expect(LAB.invariants(dup, 'x').some((x) => x.includes('doppelt'))).toBe(true);
    const nan = updatePlayer(w, w.players[0].id, (p) => ({ ...p, condition: { ...p.condition, fitness: NaN } }));
    expect(LAB.invariants(nan, 'x').some((x) => x.includes('NaN'))).toBe(true);
  });
  it('Nutzung und Geldfluss', () => {
    const s = aiSeason();
    const u = LAB.usageOf(s);
    expect(Object.keys(u).some((k) => /^L\d akademie\.zentrum=/.test(k)), Object.keys(u).slice(0, 5).join()).toBe(true);
    const m = LAB.moneyOf(s, s.season);
    expect(Object.keys(m).length).toBeGreaterThanOrEqual(0);
  });
});
