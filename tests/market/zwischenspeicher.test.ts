/** Zwischenspeicher der Marktrunde (K-22): Nach reinen Planänderungen gilt der gemerkte Wert weiter, nach jeder anderen Änderung wird neu gerechnet. */
import { describe, expect, it } from 'vitest';
import { calmOf, planClubs, relegationDanger, strengthRanking, updateClub, updatePlan } from '@ehm/core';
import type { World } from '@ehm/schema';
import { aiSeason, human60 } from '../fixtures.ts';

const values = (w: World) => {
  const ids = w.clubs.filter((c) => c.matchplan).map((c) => c.id);
  return { rank: strengthRanking(w), calm: ids.map((id) => calmOf(w, id)), danger: ids.map((id) => relegationDanger(w, id)) };
};
/** Dieselbe Welt ohne jeden Zwischenspeicher */
const fresh = (w: World) => values(structuredClone(w));

describe('Marktrunde: Zwischenspeicher', () => {
  for (const [name, load] of [['laufende Saison', human60], ['Saisonende', aiSeason]] as const) {
    it(`${name}: gleiche Werte wie frisch gerechnet`, () => {
      let w = planClubs(load(), 1, load().season + 1);
      const ids = w.clubs.filter((c) => c.plan).map((c) => c.id);
      expect(ids.length).toBeGreaterThan(1);
      expect(values(w)).toEqual(fresh(w));
      const rank = strengthRanking(w);
      for (const id of ids) w = updatePlan(w, id, (pl) => ({ ...pl, spare: pl.spare + 1 }));
      expect(strengthRanking(w)).toBe(rank);
      expect(values(w)).toEqual(fresh(w));

      // Andere Änderungen am Verein, am Kader und am Datum
      w = updateClub(w, ids[0], (c) => ({ ...c, boardConfidence: 0, mood: { ...c.mood, fans: 0 } }));
      expect(values(w)).toEqual(fresh(w));
      const best = strengthRanking(w)[0];
      w = updatePlan(w, ids[1], (pl) => ({ ...pl, spare: 0 }));
      w = { ...w, players: w.players.filter((p) => p.contract?.clubId !== best) };
      expect(strengthRanking(w)[0]).not.toBe(best);
      expect(values(w)).toEqual(fresh(w));
      w = { ...w, date: `${w.season + 1}-02-10` };
      expect(values(w)).toEqual(fresh(w));
    });
  }
});
