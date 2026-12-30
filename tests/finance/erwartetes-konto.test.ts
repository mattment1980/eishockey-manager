/** Planung der Vereinsführung (T-14 Schicht 6): erwarteter Kontostand, Medizin im Etat, Startkapital neuer Vereine */
import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { CONFIG, beginSeasonFinances, bookRevenue, closeMonth, clubOf, expectedMedical, liquidityForecast, newcomerLead, moneyPlan, plannedEnd, revenueOf, reviewStages, seasonOutlook, seasonReserve, sellSeasonTickets, seasonReview, stageOf } from '@ehm/core';
import { startWorld, summer } from '../fixtures.ts';

const w: World = startWorld(2026);
const ai = w.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && c.lead?.stage === 0 && c.plan)!;
const put = (c: Club, x: World = w): World => ({ ...x, clubs: x.clubs.map((y) => (y.id === c.id ? c : y)) });
const withReserve = (inSeason: number, requests: number, planEnd: number): Club => ({
  ...ai, plan: { ...ai.plan!, season: w.season, money: { ...ai.plan!.money, inSeason } },
  lead: { ...ai.lead!, season: w.season, planEnd, requests, lower: 500_000, floor: 0, seasonRisk: 0, path: null, stage: 0 },
});

describe('Punktprämien der Auf- und Absteiger (O-104)', () => {
  it('ohne eigenen Spielplan zählen so viele Spiele wie bei einem Verein der neuen Liga', () => {
    const moved = w.clubs.find((c) => c.matchplan && c.leagueId !== ai.leagueId)!, there = put({ ...moved, leagueId: ai.leagueId }), c = clubOf(there, moved.id)!;
    const at = (perPoint: number): World => ({ ...there, players: there.players.map((p) => (p.contract?.clubId === c.id ? { ...p, contract: { ...p.contract, bonus: { ...p.contract.bonus, perPoint } } } : p)) });
    const bonuses = (x: World) => moneyPlan(x, c, 'survival', { balance: 0, open: 0, next: false }).money.bonuses;
    expect(bonuses(at(100))).toBeGreaterThan(bonuses(at(0)));
  });
});

describe('erwarteter Kontostand (O-139)', () => {
  it('passt zum Finanzplan: Anfangsstand plus Aufbau und Tilgung minus Einmalgeld', () => {
    const off = w.clubs.filter((c) => c.matchplan && c.lead && c.plan?.season === c.lead.season).map((c) => {
      const m = c.plan!.money, booked = c.finances.ledger.flatMap((l) => Object.values(l.items)).reduce((t, v) => t + v, 0);
      return (plannedEnd(c) - (c.finances.balance - booked + m.build + m.carry - m.withdrawal)) / revenueOf(c);
    }).sort((a, b) => a - b);
    expect(off.length).toBeGreaterThan(40);
    expect(Math.abs(off[off.length >> 1])).toBeLessThan(0.006);
  });

  it('Rücklage zählt nicht als Geld am Saisonende; was aus ihr bezahlt ist, wird nicht zweimal abgezogen', () => {
    expect(seasonReserve(withReserve(80_000, 0, 600_000))).toBe(80_000);
    expect(plannedEnd(withReserve(80_000, 0, 600_000))).toBe(520_000);
    expect(plannedEnd(withReserve(80_000, 50_000, 550_000))).toBe(520_000);
    expect(plannedEnd(withReserve(80_000, 100_000, 500_000))).toBe(500_000);
  });

  it('Aufbaujahr: ohne Rücklage gerechnet, unabhängig von Anträgen', () => {
    const at = (reserve: number, requests: number) => { const c = withReserve(reserve, requests, 520_000 - requests), x = { ...c, finances: { ...c.finances, balance: 1e6 } }; return stageOf(put(x), x, 1e6); };
    expect(at(0, 0)).toBe(0);
    const much = 20_000 + Math.ceil(CONFIG.LEAD.HYSTERESIS * revenueOf(ai)) + 1_000;
    expect(at(much, 0)).toBe(1);
    expect(at(much, 50_000)).toBe(1);
  });
});

describe('Medizin im Etat (S3)', () => {
  it('besserer Physio und bessere Räume senken den Ansatz, die Klinik kommt aus den eigenen Büchern', () => {
    const physio = (v: number): World => ({ ...w, staff: w.staff.map((s) => (s.role === 'physio' && s.contract?.clubId === ai.id ? { ...s, ratings: { ...s.ratings, medical: v } } : s)) });
    expect(expectedMedical(physio(180), ai)).toBeLessThan(expectedMedical(physio(40), ai));
    const room = (medical: number): Club => ({ ...ai, venue: { ...ai.venue, facilities: { ...ai.venue.facilities, medical } } });
    expect(expectedMedical(w, room(3))).toBeLessThan(expectedMedical(w, room(0)));
    const h = (clinic: number) => ({ season: 2025, budget: 1, salaryBudget: 1, balance: 0, items: { medical: -clinic }, details: { medical: { clinic: -clinic } } });
    const books = { ...ai, finances: { ...ai.finances, history: [h(0), h(9_000)] } };
    expect(expectedMedical(w, books) - expectedMedical(w, { ...ai, finances: { ...ai.finances, history: [] } })).toBeCloseTo(4_500, 6);
  });
});

describe('Startkapital neuer Vereine (B-59)', () => {
  it('wird gebucht, füllt bis zur Untergrenze und zählt weder als Umsatz noch als Saisonergebnis', () => {
    const c0: Club = { ...ai, finances: { ...ai.finances, balance: 0, history: [], ledger: [] }, lead: newcomerLead(w.season) };
    const next = beginSeasonFinances(put(c0)), c = next.clubs.find((x) => x.id === ai.id)!;
    const booked = c.finances.ledger.reduce((t, m) => t + (m.items.startCapital ?? 0), 0);
    expect(booked).toBeGreaterThan(0);
    expect(c.finances.balance).toBeGreaterThanOrEqual(c.lead!.lower);
    expect(Math.round(c.finances.balance)).toBe(Math.round(c.finances.ledger.flatMap((m) => Object.values(m.items)).reduce((t, v) => t + v, 0)));
    expect(bookRevenue({ tickets: 5, startCapital: 9 })).toBe(5);
    const note = (x: World) => seasonReview(x, ai.id).report.lines.find((l) => l.label === 'Finanzen')!.note;
    const without = { ...c, finances: { ...c.finances, ledger: c.finances.ledger.map((m) => { const { startCapital: _, ...items } = m.items; return { ...m, items }; }) } };
    expect(note(next)).toBe(note(put(without, next)));
  });

  it('wird ein neuer Verein am selben Tag noch einmal geplant, bleibt das Startkapital gebucht und es entsteht keine leere Abschlussbilanz', () => {
    const c0: Club = { ...ai, finances: { ...ai.finances, balance: 0, history: [], ledger: [] }, lead: newcomerLead(w.season) };
    const once = beginSeasonFinances(put(c0)), twice = clubOf(beginSeasonFinances(once), ai.id)!;
    expect(twice.finances.history).toEqual([]);
    expect(twice.finances.ledger.some((m) => (m.items.startCapital ?? 0) > 0)).toBe(true);
  });
});

describe('Sparstufe beim Saisonwechsel (O-131)', () => {
  it('gehört am 1. August zum neuen Finanzplan, nicht zu dem der alten Saison', () => {
    const now = summer('0801'), clubs = now.clubs.filter((c) => c.matchplan && c.lead);
    expect(now.date.slice(5)).toBe('08-01');
    expect(clubs.length).toBeGreaterThan(5);
    for (const c of clubs) { expect(c.lead!.season).toBe(now.season); expect(stageOf(now, c), c.id).toBe(c.lead!.stage); }
  });

  it('eine Krise der alten Saison endet, wenn der neue Plan trägt; mit dem alten Plan wird im August nicht mehr gerechnet', () => {
    const rich: Club = { ...ai, finances: { ...ai.finances, balance: 5e6 }, lead: { ...ai.lead!, season: w.season, planEnd: 5e6, lower: 0, floor: 0, stage: 2 } };
    expect(clubOf(reviewStages(put(rich)), ai.id)!.lead!.stage).toBe(0);
    const old = put({ ...rich, lead: { ...rich.lead!, season: w.season - 1 } });
    expect(clubOf(reviewStages({ ...old, date: `${w.season}-08-01` }), ai.id)!.lead!.stage).toBe(2);
  });
});

describe('Vertrauen in der Finanzkrise (A-152)', () => {
  const T = CONFIG.LEAD.TRUST_ENTER_STAGE2;
  /** Verein in Stufe `from`; der Boden (schlechter Fall) und die Untergrenze legen fest, welche Stufe herauskommt */
  const to = (c: Club, stage: 0 | 1 | 2): Club => ({ ...c, finances: { ...c.finances, balance: 5e6 }, lead: { ...c.lead!, season: w.season, planEnd: 1e9, seasonRisk: 0, lower: stage ? 1e9 : 0, floor: stage === 2 ? 5e8 : -1e9 } });
  const walk = (path: (0 | 1 | 2)[], start: Club) => path.reduce((c, s) => { const r = clubOf(reviewStages(put(to(c, s))), ai.id)!; expect(r.lead!.stage).toBe(s); return r; }, start);
  const calm: Club = { ...ai, boardConfidence: 50, lead: { ...ai.lead!, stage: 0, crisis: undefined } };
  it('kostet einmal je Krise, auch beim Pendeln zwischen Stufe 1 und 2', () => {
    expect(walk([2], calm).boardConfidence).toBe(50 - T);
    expect(walk([1, 2, 1, 2, 1], calm).boardConfidence).toBe(50 - T);
  });
  it('gibt es ganz ohne Sparstufe zurück; die nächste Krise kostet wieder', () => {
    const over = walk([2, 1, 2, 0], calm);
    expect([over.boardConfidence, over.lead!.crisis]).toEqual([50, undefined]);
    expect(walk([2], over).boardConfidence).toBe(50 - T);
  });
  it('nur Stufe 1 ändert nichts am Vertrauen', () => { expect(walk([1, 0], calm).boardConfidence).toBe(50); });
  it('keine monatlichen Abzüge bis zum Ende der Krise, auch nicht zurück in Stufe 1 oder unter der Kreditlinie (F6)', () => {
    const month = (stage: number, crisis: boolean) => clubOf(closeMonth(put({ ...ai, boardConfidence: 60, finances: { ...ai.finances, balance: -50_000_000 }, lead: { ...ai.lead!, season: w.season, stage, path: null, ...(crisis ? { crisis: true } : { crisis: undefined }) } }), `${w.season}-09`, () => null), ai.id)!.boardConfidence;
    expect(month(1, true)).toBe(month(2, true));
    expect(month(1, false)).toBeLessThan(month(1, true));
  });
  it('die Krise bleibt über die Saisonplanung gemerkt', () => {
    const c = walk([2, 1], calm);
    expect(clubOf(beginSeasonFinances(put(c)), ai.id)!.lead!.crisis).toBe(true);
  });
});

describe('Dauerkarten in der Hochrechnung (B-62)', () => {
  it('der Verkauf verschiebt nur Geld nach vorn: Hochrechnung und Liquiditätsplan ändern sich kaum', () => {
    const sold = sellSeasonTickets(w), clubs = w.clubs.filter((c) => c.matchplan);
    const jump = clubs.map((c) => (seasonOutlook(sold, clubOf(sold, c.id)!) - seasonOutlook(w, c)) / revenueOf(c));
    const paid = clubs.map((c) => clubOf(sold, c.id)!.stadium.seasonTickets.revenue / revenueOf(c));
    const mid = (x: number[]) => [...x].sort((a, b) => a - b)[x.length >> 1];
    expect(mid(paid)).toBeGreaterThan(0.08);
    expect(Math.abs(mid(jump))).toBeLessThan(0.01);
    // Liquiditätsplan: ohne Kenntnis des Verkaufs stünde der Erlös doppelt darin
    const c = clubOf(sold, clubs[0].id)!, end = (x: World) => liquidityForecast(x, c.id).at(-1)!.balance;
    const blind = { ...sold, clubs: sold.clubs.map((x) => (x.id === c.id ? { ...x, stadium: { ...x.stadium, seasonTickets: { ...x.stadium.seasonTickets, season: 0 } } } : x)) };
    expect((end(blind) - end(sold)) / c.stadium.seasonTickets.revenue).toBeCloseTo(1, 1);
  });
});

describe('Liquiditätsplan im laufenden Monat (B-64)', () => {
  it('eine Buchung im laufenden Monat verschiebt den Plan nur um ihren Betrag; ein abgeschlossener Monat wird nicht noch einmal geplant', () => {
    const c = w.clubs.find((x) => x.matchplan)!, m = w.date.slice(0, 7);
    const at = (items: Record<string, number>) => liquidityForecast({ ...w, clubs: w.clubs.map((x) => (x.id === c.id
      ? { ...x, finances: { ...x.finances, balance: 1_000_000, ledger: [...x.finances.ledger.filter((l) => l.month !== m), { month: m, items }] } } : x)) } as typeof w, c.id);
    const empty = at({}), one = at({ office: -50_000 }), closed = at({ salaries: -50_000 });
    expect(one.length).toBe(empty.length);
    // Kontostand gleich, die Buchung steckt schon darin: Das Ende bleibt, der Monat zeigt 50.000 mehr Ausgaben
    expect(one.at(-1)!.balance).toBeCloseTo(empty.at(-1)!.balance, 0);
    expect(one.find((x) => x.month === m)!.expense).toBeCloseTo(empty.find((x) => x.month === m)!.expense - 50_000, 0);
    expect(closed.find((x) => x.month === m)!.expense).toBe(-50_000);
  });
});
