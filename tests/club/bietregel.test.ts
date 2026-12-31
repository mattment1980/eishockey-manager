/** O-151, L85: Höchstgebot aus Spielraum und Plan B. Sollwerte aus der Regel von Hand gerechnet */
import { describe, expect, it } from 'vitest';
import type { World } from '@ehm/schema';
import { CONFIG, bidLimit, bidRoom, financialPower, levelOfClub, marketPrice, overall, surcharge } from '@ehm/core';
import { startWorld } from '../fixtures.ts';

const w = startWorld(2026), s = w.season, L1 = w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === 1), club = L1[0];
const p = w.players.filter((x) => x.contract && !x.youth && x.contract.clubId !== club.id && x.nationalities[0] === 'DE' && Math.abs(overall(x) / 10 - 12) < 0.3 && x.birthDate < `${s - 25}`)[0];
const price = marketPrice(w, p);
/** Welt, in der jeder Verein das Budget `of` hat und `club` das `k`-Fache */
const rich = (k: number, of = 5_000_000): World => ({ ...w, clubs: w.clubs.map((c) => (c.plan ? { ...c, plan: { ...c.plan, players: c.id === club.id ? k * of : of } } : c)) });
const ask = (x: World, o: Partial<Parameters<typeof bidLimit>[4]> = {}) => bidLimit(x, club.id, s, p, { fee: 0, bidder: 1, worth: 120, room: 0, others: [{ worth: 120, cost: 1_000, wanted: false }], always: [], ...o });

describe('Höchstgebot: Spielraum, dann Plan B (L85)', () => {
  it('ein gleich guter, billigerer Ersatz ist frei: normal mitbieten bis Marktpreis plus Aufpreis, nicht weiter', () => {
    const limit = ask(rich(1)), extra = surcharge(rich(1), p, bidRoom(w, club.id, p, 1));
    expect(extra).toBeGreaterThan(0);
    expect(limit).toBeGreaterThan(price);
    expect(limit).toBeLessThan(2 * price);
  });
  it('nie unter dem Marktpreis, auch nicht durch die Ausbildungsentschädigung; sie zehrt sonst am Aufpreis', () => {
    const free = ask(rich(1));
    expect(ask(rich(1), { fee: 1_000 })).toBeCloseTo(free - 1_000, 5);
    expect(ask(rich(1), { fee: 10_000_000 })).toBe(price);
    expect(ask(rich(0.01))).toBeGreaterThanOrEqual(price);
  });
  it('Plan B: darüber nur so weit, bis der nächstbeste Kandidat samt Vorsprung das bessere Geschäft ist', () => {
    // 20 interne Punkte schwächer, 300.000 € teuer; ein Punkt ist in Liga 1 VALUE_EURO × Gehaltsniveau wert
    const point = CONFIG.AI_MONEY.VALUE_EURO * w.leagues.find((l) => l.id === club.leagueId)!.payFactor!, k = financialPower(rich(1), club.id, s, overall(p) / 10);
    expect(ask(rich(1), { others: [{ worth: 100, cost: 3 * price, wanted: false }] })).toBeCloseTo(3 * price + 20 * point * k, 0);
    // ein stärkerer zählt nur mit seinem Preis, nicht mit negativem Vorsprung
    expect(ask(rich(1), { others: [{ worth: 160, cost: 3 * price, wanted: false }] })).toBeCloseTo(3 * price, 0);
  });
  it('Kandidaten mit fremdem Gebot zählen nur, wenn es keine anderen gibt; was immer geht, zählt immer', () => {
    const cheap = { worth: 120, cost: 1_000, wanted: true }, dear = { worth: 120, cost: 3 * price, wanted: false };
    expect(ask(rich(1), { others: [cheap, dear] })).toBeCloseTo(3 * price, 0);
    expect(ask(rich(1), { others: [cheap] })).toBeLessThan(2 * price);
    expect(ask(rich(1), { others: [dear], always: [{ worth: 120, cost: 1_000 }] })).toBeLessThan(2 * price);
  });
  it('Finanzkraft: stufenlos am Ligaschnitt; der hitzige Bieter hat mehr Spielraum als der nüchterne', () => {
    const n = L1.length, power = (k: number) => financialPower(rich(k), club.id, s, 12);
    // Vergleich = Schnitt der Liga mit dem eigenen Budget darin
    expect(power(1)).toBeCloseTo(1, 5);
    expect(power(2)).toBeCloseTo(2 / ((n - 1 + 2) / n), 5);
    // unter dem Schnitt ist der mittlere Verein mit solchen Spielern der Maßstab (höher als der Schnitt)
    expect(power(0.5)).toBeCloseTo(0.5, 5);
    expect(ask(rich(2)) - price).toBeGreaterThan(1.5 * (ask(rich(1)) - price));
    expect(ask(rich(1), { bidder: 2 })).toBeGreaterThan(ask(rich(1), { bidder: 0 }));
  });
  it('wenig Finanzkraft kürzt das normale Mitbieten nicht, viel erweitert es; Plan B rechnet mit der echten (L87)', () => {
    expect(financialPower(rich(0.5), club.id, s, overall(p) / 10)).toBeLessThan(0.6);
    expect(ask(rich(0.5))).toBeCloseTo(ask(rich(1)), 5);
    expect(ask(rich(2))).toBeGreaterThan(ask(rich(1)));
    const planB = { others: [{ worth: 100, cost: 3 * price, wanted: false }] };
    expect((ask(rich(0.5), planB) - 3 * price) / (ask(rich(1), planB) - 3 * price)).toBeCloseTo(financialPower(rich(0.5), club.id, s, overall(p) / 10), 5);
    CONFIG.POWER_BONUS.ON = false;
    try { expect(ask(rich(0.5))).toBeLessThan(ask(rich(1))); } finally { CONFIG.POWER_BONUS.ON = true; }
  });
  it('den eigenen Spieler kennt der Verein genau: kleinerer Spielraum', () => {
    const own = { ...p, contract: { ...p.contract!, clubId: club.id } };
    expect(bidRoom(w, club.id, p, 1) / bidRoom(w, club.id, own, 1)).toBeCloseTo(Math.SQRT2, 5);
  });
});
