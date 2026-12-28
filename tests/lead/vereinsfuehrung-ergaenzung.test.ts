/** Tests T-11: Lücken aus der Teststrategie T-10 – P-09 E25, E28, E37/E45b, E45a, E45d */
import { describe, it, expect } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { expectedFrameNext, expectedIncome, youngOption, seasonReview, closeMonth, structuralRisk, CONFIG } from '@ehm/core';
import { world } from '../helpers.ts';

const ai = world.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && c.lead)!;
const put = (w: World, c: Club): World => ({ ...w, clubs: w.clubs.map((x) => (x.id === c.id ? c : x)) });

describe('T-11: P-09 ohne Test', () => {
  it('E25: Rahmen nur aus Sicherem – ab Saisonziel Viertelfinale eine Playoff-Runde, weitere Playoff-Einnahmen nicht', () => {
    const top = { ...ai, seasonGoal: 'title' as const }, low = { ...ai, seasonGoal: 'survival' as const };
    const bal = ai.lead!.lower;
    const fTop = expectedFrameNext(world, top, bal), fLow = expectedFrameNext(world, low, bal);
    const incTop = expectedIncome(world, top, 'title');
    // der Titelanwärter plant mehr Rahmen, aber nicht die ganzen erwarteten Playoff-Einnahmen
    expect(fTop).toBeGreaterThan(fLow);
    expect((fTop - fLow) * (1 + CONFIG.COSTS.SOCIAL)).toBeLessThan(incTop.playoffs + incTop.sponsorUpside + 1);
  });

  it('E28: Eiszeit für Junge nach dem Zeithorizont – „Zukunft“ gibt Vorsprung, „jetzt“ keinen, Manager-Vereine nie', () => {
    const fut = { ...ai, lead: { ...ai.lead!, guide: { ...ai.lead!.guide, horizon: 2 } } };
    const now = { ...ai, lead: { ...ai.lead!, guide: { ...ai.lead!.guide, horizon: 0 } } };
    expect(youngOption(world, fut)?.bonus ?? 0).toBeGreaterThan(0);
    expect(youngOption(world, now)).toBeUndefined();
    expect(youngOption(world, { ...fut, controller: { ...fut.controller, type: 'human' } } as Club)).toBeUndefined();
  });

  it('E37/E45b: Finanznote am Plan der Vereinsführung – Einhalten ist das Beste, Übererfüllung bringt nichts extra', () => {
    const at = (balance: number) => {
      const c = { ...ai, finances: { ...ai.finances, balance }, lead: { ...ai.lead!, season: world.season } };
      return seasonReview(put(world, c), c.id).grades.finance;
    };
    const plan = ai.lead!.planEnd;
    expect(at(plan + 5_000_000)).toBe(at(plan));
    expect(at(plan - 5_000_000)).toBeLessThan(at(plan));
  });

  it('E45a: auslaufender Sponsor zählt im Strukturrisiko nur abzüglich des vorsichtig angesetzten Ersatzes', () => {
    const deal = ai.sponsors.deals[0];
    expect(deal, 'Startwelt ohne Sponsorvertrag').toBeDefined();
    const keep = { ...ai, sponsors: { ...ai.sponsors, deals: ai.sponsors.deals.map((d) => ({ ...d, untilSeason: world.season + 5 })) } };
    const ends = { ...keep, sponsors: { ...keep.sponsors, deals: keep.sponsors.deals.map((d, i) => (i === 0 ? { ...d, untilSeason: world.season } : d)) } };
    const diff = structuralRisk(world, ends, 'quarterfinal') - structuralRisk(world, keep, 'quarterfinal');
    expect(diff).toBeCloseTo(deal.base * (1 - CONFIG.LEAD.SPONSOR_REPLACE_BAD), -2);
  });

  it('E45d: ab Eskalationsstufe 2 keine monatlichen Vertrauensabzüge für Minus und Kreditlinie (der Eintritt kostet einmal)', () => {
    const month = world.date.slice(0, 7);
    const deep = (stage: number) => ({ ...ai, boardConfidence: 60, seasonGoal: null, finances: { ...ai.finances, balance: -ai.finances.salaryBudget * 3 }, lead: { ...ai.lead!, stage } });
    const conf = (stage: number) => closeMonth(put(world, deep(stage) as Club), month, () => null).clubs.find((c) => c.id === ai.id)!.boardConfidence;
    expect(conf(2)).toBeGreaterThan(conf(1));
  });
});
