import { describe, expect, it } from 'vitest';
import type { World } from '@ehm/schema';
import { offseasonDay } from '@ehm/data';
import { CONFIG, costElsewhere, emptySlots, lineupGain, maxBid } from '@ehm/core';
import { aiSeason, startWorld } from './fixtures.ts';

describe('K-22 Höchstgebot nach Mehrwert (L47)', () => {
  const w = startWorld(2026), club = w.clubs.find((c) => c.matchplan)!;
  const slots = emptySlots(w, club, 11), slot = slots.find((s) => s.line === 'F1')!, others = slots.filter((s) => s !== slot);
  const rich = { F: 16, D: 16, G: 16 }, none = { F: 1, D: 1, G: 1 }, alt = { q: 11, cost: 80_000 };
  const bid = (q: number, supply = rich, type = 1) => maxBid(w, slot, others, supply, q, alt, type, others.filter((s) => s.line[0] === 'F').map((s) => s.q));
  it('Alternative plus Mehrwert: je stärker der Spieler, desto höher; nicht besser als die Alternative = nur deren Preis', () => {
    expect(bid(11)).toBe(alt.cost);
    expect(bid(10)).toBe(alt.cost);
    expect(bid(12)).toBeGreaterThan(alt.cost);
    expect(bid(13)).toBeGreaterThan(bid(12));
  });
  it('gibt der Markt anderswo nichts Besseres her, begrenzt nur das freie Geld', () => {
    expect(costElsewhere(w, others, none, 0.05)).toBe(Infinity);
    expect(bid(12, none)).toBe(Infinity);
    expect(Number.isFinite(bid(12))).toBe(true);
    // Kein einzelner Platz fängt so viel auf, mehrere zusammen schon (L63)
    expect(Number.isFinite(costElsewhere(w, others, rich, 0.6))).toBe(true);
    expect(costElsewhere(w, others, rich, 0.6)).toBeGreaterThan(costElsewhere(w, others, rich, 0.3));
  });
  it('fehlt der Neue, rücken die eigenen Spieler auf: Die Lücke wiegt wie in der letzten Reihe (L63)', () => {
    const mates = others.filter((s) => s.line[0] === 'F').map((s) => s.q);
    const share = 0.06, naive = share * (13 - 8);
    // Ersatz mit Stärke 8 statt 13: viel weniger Verlust, als stünde er selbst in der ersten Reihe
    expect(lineupGain('F', mates, 13, 8)).toBeLessThan(0.85 * naive);
    expect(lineupGain('F', mates, 13, 8)).toBeGreaterThan(0);
    // Der einzige gute Torhüter bleibt unersetzlich, ein starker zweiter nimmt ihm den Wert
    expect(lineupGain('G', [8], 13, 8)).toBeGreaterThan(4 * lineupGain('G', [12], 13, 8));
  });
  it('Bietertyp = Anteil am Mehrwert', () => {
    const over = [0, 1, 2].map((t) => bid(13, rich, t) - alt.cost);
    expect(over[0] / over[1]).toBeCloseTo(CONFIG.SLOT_PLAN.BID_SHARE[0], 5);
    expect(over[2] / over[1]).toBeCloseTo(CONFIG.SLOT_PLAN.BID_SHARE[2], 5);
  });
});

describe('K-22 Gebote im Sommer (L47, L13)', () => {
  it('kein Einzelvertrag über der Obergrenze, kein Verein bindet mehr Mehrjahresgeld als dauerhaft da ist', () => {
    let w: World = aiSeason();
    const s = w.season, top = Math.max(...CONFIG.SQUAD.MAX_CONTRACT);
    const start = new Set(w.players.filter((p) => p.nextContract).map((p) => p.id));
    while (w.date < `${s + 1}-07-30`) w = offseasonDay(w);
    const fresh = w.players.filter((p) => p.nextContract && !start.has(p.id));
    expect(fresh.length).toBeGreaterThan(5);
    for (const p of fresh) expect(p.nextContract!.salary).toBeLessThanOrEqual(w.clubs.find((c) => c.id === p.nextContract!.clubId)!.plan!.players * top * 1.1);
  });
});
