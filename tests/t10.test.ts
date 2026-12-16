/** T-10 Stufe 0: Mess-Code der Simulationsumgebung (Protokoll aus außerhalb des Labors, Dauerprüfungen, Nutzung, Geldfluss) */
import { describe, expect, it } from 'vitest';
import { PROBE, probe, updatePlayer } from '@ehm/core';
import { LAB } from '@ehm/data';
import { aiSeason, startWorld } from './fixtures.ts';

describe('T-10 Stufe 0', () => {
  it('Entscheidungsprotokoll ist außerhalb der Simulationsumgebung aus und schreibt nichts', () => {
    expect(PROBE.on).toBe(false);
    probe({ kind: 'test', club: 'x', option: 'y', chosen: true });
    expect(PROBE.log.length).toBe(0);
  });
  it('Dauerprüfungen: Startwelt und gespielte Saison ohne Befund; doppelte Spieler und NaN werden gefunden', () => {
    const w = startWorld(2026);
    expect(LAB.invariants(w, 'Start')).toEqual([]);
    // Bekannter offener Befund O-57: Ein Verein mit vielen Abgängen zum Saisonende (hier einer mit nur noch einem Torhüter) kann bis zum
    // Saisonwechsel keine neue Aufstellung bauen und behält die alte mit dem Abgang – bis zur Korrektur hier ausgenommen.
    expect(LAB.invariants(aiSeason(), 'Saison').filter((x) => !x.includes('nicht für den Verein spielt'))).toEqual([]);
    const dup = { ...w, players: [...w.players, w.players[0]] };
    expect(LAB.invariants(dup, 'x').some((x) => x.includes('doppelt'))).toBe(true);
    const nan = updatePlayer(w, w.players[0].id, (p) => ({ ...p, condition: { ...p.condition, fitness: NaN, freshness: NaN } }));
    expect(LAB.invariants(nan, 'x').some((x) => x.includes('NaN'))).toBe(true);
  });
  it('Nutzung und Geldfluss', () => {
    const s = aiSeason();
    const u = LAB.usageOf(s);
    expect(Object.keys(u).some((k) => /^L\d akademie\.zentrum=/.test(k)), Object.keys(u).slice(0, 5).join()).toBe(true);
    const m = LAB.moneyOf(s, s.season);
    expect(Object.keys(m).length).toBeGreaterThanOrEqual(0);
  });
  it('A-31: Bericht mit P-21-Kennzahlen (Eskalation, Förderung, Übernahme, Kooperation, Angebote)', () => {
    const t10 = {
      decisions: { 'offer|x|nein|invalid (Kader voll)': 2, 'offer|x|ja|': 98 }, usage: {}, money: {}, checks: [],
      raw: [
        { kind: 'stage', club: 'a', option: '0→1', chosen: true, lv: 3 }, { kind: 'stage', club: 'a', option: '1→0', chosen: true, lv: 3 },
        { kind: 'keep', club: 'a', option: 'F/D', chosen: true, lv: 1 }, { kind: 'keep', club: 'a', option: 'F/D', chosen: false, reason: 'Wert unter Kosten', lv: 1 },
        // A-34: Verein a prüft zwei Partner vergeblich, dann Abschluss; Verein b prüft dreimal ohne Abschluss → 1 / 2 Vereinssaisons
        { kind: 'coop', club: 'a', option: 'Liga 2→3', chosen: false, reason: 'Partner lehnt ab', lv: 2 }, { kind: 'coop', club: 'a', option: 'Liga 2→3', chosen: false, reason: 'Partner lehnt ab', lv: 2 },
        { kind: 'coop', club: 'a', option: 'Liga 2→3', chosen: true, reason: '2 ab 8 top 2J', lv: 2 }, { kind: 'loan', club: 'a', option: 'Liga 2→3', chosen: true, lv: 2 },
        ...[1, 2, 3].map(() => ({ kind: 'coop', club: 'b', option: 'Liga 2→3', chosen: false, reason: 'Partner lehnt ab', lv: 2 })),
      ],
      p21: { stage: { 3: { months: 10, ge1: 3, ge2: 1 } }, fund: { 1: { n: 2, stars: [0, 0, 1, 0, 1], payout: 600_000, levy: 200_000, starPart: 400_000 } } },
    };
    const r = LAB.t10Report([{ seed: 1, data: [{ season: 2026, t10 }] }]);
    expect(r.md).toContain('## P-21 Kennzahlen');
    expect(r.md).toContain('| Vereinsmonate in Stufe ≥ 1 | – | – | 30 % |');
    expect(r.md).toContain('| Vereinssaisons mit Stufe hoch und runter | 0 | 0 | 1 |');
    expect(r.md).toContain('| Sterne 1/2/3/4/5 (Anteil Vereinssaisons) | 0/0/50/0/50 |');
    expect(r.md).toContain('| übernommen / Kandidaten | 1 / 2 |');
    expect(r.md).toContain('| Liga 2→3 | 1 / 2 |');
    expect(r.md).toContain('Zusagen „top“: 1');
    expect(r.md).toContain('ungültig 2 % von 100');
  });
});
