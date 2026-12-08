// K-13 Einnahmen und Exploit-Prüfungen (Entscheidung Matthias 08.12.2026: Exploit-Prüfungen als feste Tests)
import { describe, expect, it } from 'vitest';
import { fanBaseChange, fanBaseline, FAN_POTENTIAL, ST, marketingFanbase } from '@ehm/core';
import { AKTIONEN_SPEC } from '../packages/core/src/content/events/aktionen.ts';
import { aiSeason } from './fixtures.ts';

describe('K-13 1a Fanpotenzial', () => {
  const w = aiSeason();

  it('B-04: Spieltagsaktionen buchen keine Fanbasis direkt (nur über die Saisonbilanz)', () => {
    expect(JSON.stringify(AKTIONEN_SPEC)).not.toContain('"fanBase"');
  });

  it('Grundniveau: Großstadt niedriger als Kleinstadt (Konkurrenz), Liga-1-Historie höher als Liga 3', () => {
    const c = w.clubs[0];
    const at = (cityClass: 'A' | 'E') => fanBaseline(w, { ...c, location: { ...c.location, cityClass } }).base;
    expect(at('A')).toBeLessThan(at('E'));
    expect(FAN_POTENTIAL.HISTORY[1]).toBeGreaterThan(FAN_POTENTIAL.HISTORY[3]);
    const fp = fanBaseline(w, c);
    expect(fp.potential - fp.base).toBe(FAN_POTENTIAL.HEADROOM);
  });

  it('Rückstellung: über dem Potenzial schrumpft die Fanbasis, Hebel wirken dort nicht mehr', () => {
    for (const c of w.clubs.slice(0, 20)) {
      const fp = fanBaseline(w, c);
      const high = { ...c, fanBase: Math.min(100, fp.potential + 5) };
      const r = fanBaseChange(w, high);
      if (!r.parts) continue;
      const mk = r.parts.find(([k]) => k === 'Marketing')![1];
      expect(mk).toBeLessThanOrEqual(Math.max(0, Math.min(0, marketingFanbase(w, high))));
      expect(r.drift!).toBeLessThan(0);
      expect(Math.abs(r.delta)).toBeLessThanOrEqual(ST.FANBASE_MAX);
    }
  });

  it('Unter dem Grundniveau zieht es nach oben', () => {
    const c = w.clubs.find((x) => fanBaseChange(w, x).parts)!;
    const fp = fanBaseline(w, c);
    expect(fanBaseChange(w, { ...c, fanBase: Math.max(1, fp.base - 15) }).drift!).toBeGreaterThan(0);
  });
});
