import { describe, expect, it } from 'vitest';
import type { World } from '@ehm/schema';
import { offseasonDay } from '@ehm/data';
import { CONFIG, bonusCost, costElsewhere, emptySlots, forSuccess, lineupGain, maxBid, signedFor, standardTerms, strengthRanking, successBonusValue, successRoom } from '@ehm/core';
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

describe('K-22 Prämie für den Erfolg (L62)', () => {
  const w = startWorld(2026), ranked = strengthRanking(w), club = w.clubs.find((c) => c.id === ranked[0])!;
  const p = w.players.find((x) => x.contract?.clubId === club.id && !x.youth)!, terms = { ...standardTerms(w, p, club, 1), salary: 100_000 };
  it('ein Zehntel des Gehalts gegen eine Prämie, die dem Spieler gleich viel wert ist; sie kostet den Verein im Schnitt etwas mehr', () => {
    const t = forSuccess(w, club.id, terms)!;
    expect(t.salary).toBe(90_000);
    expect(t.bonus.title).toBeGreaterThan(10_000);
    expect(Math.abs(successBonusValue(w, club.id, t.bonus) - 10_000)).toBeLessThan(500);
    expect(bonusCost(w, club.id, t.bonus)).toBeGreaterThan(10_000);
    expect(bonusCost(w, club.id, t.bonus)).toBeLessThan(15_000);
  });
  it('der Titel bringt mehr als das verlorene Finale, und der Plan zählt die Prämie am Platz des Spielers mit', () => {
    const room = successRoom(w, club, 'title');
    expect(room.title).toBeGreaterThan(0);
    const t = forSuccess(w, club.id, terms)!;
    const x = { ...w, players: w.players.map((y) => (y.id === p.id ? { ...y, contract: { ...y.contract!, salary: t.salary, bonus: t.bonus, untilSeason: w.season } } : y)) };
    expect(signedFor(x, club.id, w.season).find((y) => y.p.id === p.id)!.salary).toBe(90_000 + bonusCost(w, club.id, t.bonus));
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
    // Final- und Meisterprämien (L62): nur bei Vereinen, die um den Titel mitspielen, und nur, was der Erfolg auch einbringt
    const swapped = fresh.filter((p) => p.nextContract!.bonus.final || p.nextContract!.bonus.title);
    for (const c of w.clubs.filter((x) => x.matchplan && x.controller.type === 'ai')) {
      const mine = swapped.filter((p) => p.nextContract!.clubId === c.id);
      if (!mine.length) continue;
      expect(['title', 'semifinal'], c.name).toContain(c.plan!.goal);
      const due = mine.reduce((t, p) => t + (p.nextContract!.bonus.final ?? 0) + (p.nextContract!.bonus.title ?? 0), 0);
      expect(due, c.name).toBeLessThanOrEqual(1.15 * successRoom(w, c, c.plan!.goal).title);
    }
    for (const p of fresh) expect(p.nextContract!.salary).toBeLessThanOrEqual(w.clubs.find((c) => c.id === p.nextContract!.clubId)!.plan!.players * top * 1.1);
  });
});
