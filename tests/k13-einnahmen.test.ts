// K-13 Einnahmen und Exploit-Prüfungen (Entscheidung Matthias 08.12.2026: Exploit-Prüfungen als feste Tests)
import { describe, expect, it } from 'vitest';
import { learnPlanUplift, expectedFrameNext, revenueOf, DEBT, CONFIG, corpTrustCost, BACKER, fanBaseChange, fanBaseline, FAN_POTENTIAL, ST, marketingFanbase, expectedHomeGame, priceDemandFactor, seatsOf } from '@ehm/core';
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

describe('K-13 1b Preise und Kundschaft', () => {
  const w = aiSeason();
  // Preise setzt der Manager (die KI plant zu den Startpreisen ihrer Strategie, K-13 1f)
  const c = { ...w.clubs[0], controller: { ...w.clubs[0].controller, type: 'human' as const } };
  const withPrices = (k: number) => ({ ...c, stadium: { ...c.stadium, prices: { standing: c.stadium.prices!.standing * k, seated: c.stadium.prices!.seated * k, business: c.stadium.prices!.business * k } } });

  it('B-03: Ticketpreis 500 € lohnt sich nicht (keine Untergrenze der Nachfrage)', () => {
    const normal = expectedHomeGame(w, c).tickets;
    const crazy = expectedHomeGame(w, { ...c, stadium: { ...c.stadium, prices: { standing: 500, seated: 500, business: 500 } } }).tickets;
    expect(crazy).toBeLessThan(normal * 0.2);
  });

  it('Schmerzgrenze: bis +10 % normal, über +20 % laufen die Fans weg', () => {
    expect(priceDemandFactor(20, 22, 1)).toBeGreaterThan(0.88);
    expect(priceDemandFactor(20, 26, 1)).toBeLessThan(0.55);
    expect(priceDemandFactor(20, 30, 1)).toBeLessThan(0.15);
    // Erlös: +30 % bringt weniger als der übliche Preis (Halle nicht voll)
    expect(26 * priceDemandFactor(20, 26, 1)).toBeLessThan(20 * priceDemandFactor(20, 20, 1));
    expect(withPrices(1).id).toBe(c.id);
  });

  it('B-06: mehr Business-Plätze erzeugen keine Business-Nachfrage aus dem Nichts', () => {
    const s = seatsOf(c);
    const before = expectedHomeGame(w, c).fans;
    const more = { ...c, arena: { ...c.arena, seats: { standing: s.standing - 300, seated: s.seated, business: s.business + 300 } } };
    expect(expectedHomeGame(w, more).fans).toBeLessThanOrEqual(before);
  });
});

describe('K-13 1c Geldgeber (Manager-Exploits)', () => {
  const w = aiSeason();
  const c = w.clubs[0];
  it('B-08: Konzernzuschuss kostet 15 Vertrauen, doppelt bei Wiederholung in der Folgesaison', () => {
    expect(corpTrustCost(w, { ...c, backer: { ...c.backer, corp: null as never } })).toBe(BACKER.CORP_TRUST_COST);
    expect(corpTrustCost(w, { ...c, backer: { ...c.backer, corp: w.season - 1 } })).toBe(BACKER.CORP_TRUST_COST * BACKER.CORP_REPEAT);
  });
});

describe('K-13 1e Planung', () => {
  const w = aiSeason();
  it('Ticketplanung lernt aus der Vorsaison: Faktor = tatsächlicher ÷ rechnerischer Erlös (Monatsbuch inkl. Dauerkarten)', () => {
    const c = w.clubs.find((x) => x.stadium.games.some((g) => !g.playoffs) && x.finances.ledger.length)!;
    const season = c.finances.ledger.reduce((t, m) => t + Math.max(0, m.items.tickets ?? 0), 0);
    // nicht selbstbezüglich: gleicher Faktor unabhängig vom alten Wert (1f: planDemand = Summe der rechnerischen Erlöse aller Heimspiele)
    const a = learnPlanUplift({ ...c, stadium: { ...c.stadium, planUplift: 1, planDemand: season / 1.2 } });
    const b = learnPlanUplift({ ...c, stadium: { ...c.stadium, planUplift: 1.7, planDemand: season / 1.2 } });
    expect(a.stadium.planUplift).toBeCloseTo(1.2, 2);
    expect(b.stadium.planUplift).toBeCloseTo(1.2, 2);
    const none = learnPlanUplift({ ...c, stadium: { ...c.stadium, planUplift: 1.1, planDemand: 0 } });
    expect(none.stadium.planUplift).toBe(1.1);
  });
});

describe('K-13 1f Rettungsschirm', () => {
  const w = aiSeason();
  it('Lernfaktor: Vergleichswert sammelt sich je Heimspiel zu den Preisen des Spieltags – kein Ausreißer durch Preisänderungen', () => {
    const clubs = w.clubs.filter((x) => x.stadium.games.some((g) => !g.playoffs) && x.finances.ledger.length);
    expect(clubs.length).toBeGreaterThan(10);
    for (const c of clubs) {
      expect(c.stadium.planDemand).toBeGreaterThan(0);
      const f = learnPlanUplift(c).stadium.planUplift!;
      expect(f).toBeGreaterThan(0.5);
      expect(f).toBeLessThan(2);
    }
  });
  it('KI plant zu den Startpreisen: Preise vom Saisonende hinter der Schmerzgrenze verzerren Planung und Sanierungsziel nicht', () => {
    const c = w.clubs.find((x) => x.matchplan && x.controller.type === 'ai')!;
    const p = c.stadium.prices!;
    const high = { ...c, stadium: { ...c.stadium, prices: { standing: p.standing * 1.4, seated: p.seated * 1.4, business: p.business * 1.4 } } };
    // gilt für die alte Preislogik (Monatsanpassung, Rücksprung zum Startpreis); mit P-09 E26 gelten die Preise der Saison (Schalter P09.B1)
    const was = CONFIG.P09.B1;
    CONFIG.P09.B1 = false;
    try { expect(expectedHomeGame(w, high).rawTickets).toBeCloseTo(expectedHomeGame(w, c).rawTickets, 0); } finally { CONFIG.P09.B1 = was; }
  });
  it('O-26: Vorverträge im erwarteten Rahmen – Minus zum Saisonende senkt den Rahmen der nächsten Saison (Tilgung)', () => {
    const c = w.clubs.find((x) => x.matchplan && x.controller.type === 'ai')!;
    const plus = expectedFrameNext(w, c, revenueOf(c) * 0.3);
    const minus = expectedFrameNext(w, c, -revenueOf(c) * 0.3);
    expect(minus).toBeLessThan(plus);
    expect(plus - minus).toBeGreaterThan(revenueOf(c) * 0.3 * DEBT.CARRY_SHARE / (1 + CONFIG.COSTS.SOCIAL) * 0.9);
  });
  it('Treuer Kern: weit unter dem Grundniveau kostet ein Rückschlag keine Fans mehr', () => {
    const c = w.clubs.find((x) => x.stadium.games.some((g) => !g.playoffs) && x.matchplan)!;
    const base = fanBaseline(w, c).base;
    const near = fanBaseChange(w, { ...c, fanBase: base, mood: { ...c.mood, fans: 0 } });
    const deep = fanBaseChange(w, { ...c, fanBase: Math.max(1, base - FAN_POTENTIAL.CORE_DEPTH), mood: { ...c.mood, fans: 0 } });
    expect(near.parts!.find(([k]) => k === 'Fanstimmung')![1]).toBeLessThan(0);
    for (const [, v] of deep.parts!) expect(v).toBeGreaterThanOrEqual(0);
    expect(deep.delta).toBeGreaterThan(0);
  });
});
