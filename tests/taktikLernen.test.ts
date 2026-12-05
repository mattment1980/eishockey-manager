/**
 * K-06 Taktik-Lernen mit Kapazität (Matthias 05.12.2026):
 * - von „neu“ (35) auf 65: etwa 4 Wochen mit gutem Trainer und intensivem Taktiktraining, 8–10 Wochen mit schwachem Trainer und wenig Taktik
 * - normales Trainerteam hält je Lern-Gruppe 2 Einstellungen über 65, eine dritte nicht
 */
import { describe, expect, it } from 'vitest';
import { DEFAULT_TACTICS, type Club, type Matchplan } from '@ehm/schema';
import { decayFamiliarity, drillFamiliarity, trainFamiliarity, TACTIC_LEARN, FAM_DEFAULT } from '@ehm/core';

const plan = { tactics: { ...DEFAULT_TACTICS, entry: 'dump' }, rules: [] } as unknown as Matchplan;
const rate = (tactics: number, fox = false) => TACTIC_LEARN.BASE + tactics * TACTIC_LEARN.PER_TACTICS + (fox ? TACTIC_LEARN.FOX : 0);
const FAM = 0.55; // TRAIN.FAM: Anteil eines Spiels je Taktik-Einheit

/** Wochen bis `key` 65 erreicht bzw. Stand nach `weeks` Wochen; 2 Spiele je Woche, Taktik-Einheiten mit Gewicht `kt` (hart = 1) */
function run(r: number, kt: number, drills: string[], weeks: number, start: Record<string, number> = {}) {
  let club = { familiarity: { ...start }, training: { drills } } as unknown as Club;
  const reached: Record<string, number> = {};
  for (let w = 1; w <= weeks; w++) {
    for (let g = 0; g < 2; g++) club = { ...club, familiarity: trainFamiliarity({} as never, club, plan, r, 0.3) };
    let fam = kt > 0 ? drillFamiliarity(club, plan, drills, r * FAM * kt) : club.familiarity;
    fam = decayFamiliarity(fam);
    club = { ...club, familiarity: fam };
    for (const [k, v] of Object.entries(fam)) if (v >= 65 && !(k in reached)) reached[k] = w;
  }
  return { fam: club.familiarity, reached };
}

describe('Taktik-Lernen (K-06)', () => {
  it('neue Spieltagstaktik: 4–5 Wochen mit gutem Trainer und viel Taktik, 8–10 Wochen mit schwachem Trainer und wenig Taktik', () => {
    const good = run(rate(15), 2, [], 20, { 'entry:dump': FAM_DEFAULT });
    expect(good.reached['entry:dump']).toBeGreaterThanOrEqual(3);
    expect(good.reached['entry:dump']).toBeLessThanOrEqual(5);
    const weak = run(rate(8), 0.4, [], 20, { 'entry:dump': FAM_DEFAULT });
    expect(weak.reached['entry:dump']).toBeGreaterThanOrEqual(7);
    expect(weak.reached['entry:dump']).toBeLessThanOrEqual(11);
  });

  it('normales Trainerteam hält zwei Einstellungen je Gruppe über 65, eine dritte nicht', () => {
    const two = run(rate(12), 1, ['entry:controlled'], 40, { 'entry:controlled': 70 });
    expect(two.fam['entry:controlled']).toBeGreaterThan(65);
    const three = run(rate(12), 1, ['entry:controlled', 'entry:auto'], 52, { 'entry:controlled': 70, 'entry:auto': 70 });
    expect(Math.min(three.fam['entry:controlled'], three.fam['entry:auto'])).toBeLessThanOrEqual(65);
  });
});
