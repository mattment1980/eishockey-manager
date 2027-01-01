import { describe, expect, it } from 'vitest';
import { CONFIG, bonusCost, forSuccess, signedFor, standardTerms, strengthRanking, successBonusValue, successRoom } from '@ehm/core';
import { aiSeason, startWorld, summer } from '../fixtures.ts';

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
    const w = summer('0730'), top = Math.max(...CONFIG.SQUAD.MAX_CONTRACT);
    const start = new Set(aiSeason().players.filter((p) => p.nextContract).map((p) => p.id));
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
