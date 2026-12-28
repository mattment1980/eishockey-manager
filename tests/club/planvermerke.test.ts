/** K-22: Was ein Verein sich am Plan merkt, überlebt den Saisonwechsel und den endgültigen Plan im August (Test-Check, Prüfbericht 5) */
import { describe, expect, it } from 'vitest';
import type { World } from '@ehm/schema';
import { offseasonDay } from '@ehm/data';
import { summer } from '../fixtures.ts';

/** Vermerke mit auffälligen Werten an jedem Plan */
const marked = (w: World): World => ({ ...w, clubs: w.clubs.map((c) => (!c.plan ? c : { ...c,
  plan: { ...c.plan, announced: 'semifinal' as const, staffCut: 777, youthCut: 888 }, lead: { ...c.lead!, asked: [{ p: 'x', cost: 1 }], askedPaid: 99 } })) });
const clubs = (w: World) => w.clubs.filter((c) => c.matchplan);

describe('K-22 Vermerke am Plan', () => {
  it('1. August: Planziel, gestrichenes Personal und Kürzung im Nachwuchs bleiben; die Anträge der alten Saison sind weg', () => {
    const w = offseasonDay(marked(summer('0731')));
    expect(w.date).toBe(`${w.season}-08-01`);
    expect(clubs(w)).toHaveLength(14);
    for (const c of clubs(w)) {
      expect(c.plan, c.name).toMatchObject({ season: w.season, announced: 'semifinal', staffCut: 777 });
      // Wer am 1. August selbst kürzt, schreibt seinen eigenen Betrag
      expect(c.plan!.youthCut, c.name).toBeGreaterThan(0);
      expect([c.lead!.asked ?? [], c.lead!.askedPaid ?? 0], c.name).toEqual([[], 0]);
    }
    expect(clubs(w).filter((c) => c.plan!.youthCut === 888).length).toBeGreaterThan(7);
  });

  it('15. August: Der endgültige Plan behält alle drei Vermerke', () => {
    const w = offseasonDay(marked(summer('0814')));
    for (const c of clubs(w)) expect(c.plan, c.name).toMatchObject({ phase: 3, announced: 'semifinal', staffCut: 777, youthCut: 888 });
  });
});
