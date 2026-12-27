/** T-14 Schicht 5: Staff am Ligawechsel, Absage der Spitzentrainer, Vorstand ohne Mäzen, Anträge und bar bezahlte Bauten im Geldplan */
import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { seasonTransition } from '@ehm/data';
import { boardCharacter, clubOf, coachRefuses, hireStaff, levelOfClub, moneyPlan, releaseStaff, settleRequests } from '@ehm/core';
import { startWorld } from './fixtures.ts';

const base = startWorld(2026);
const put = (w: World, id: string, f: (c: Club) => Club): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? f(c) : c)) });
const playing = base.clubs.filter((c) => c.matchplan && c.controller.type === 'ai');

describe('Schicht 5: Staff', () => {
  it('Wer in die Regionalliga absteigt, nimmt seinen Staff mit (O-93)', () => {
    const last = (id: string) => base.clubs.filter((c) => c.matchplan && c.leagueId === id).at(-1)!.id;
    const before: World = { ...base, date: `${base.season + 1}-07-31`, competitions: base.competitions.map((c) =>
      (base.leagues.find((l) => l.id === c.leagueId)!.level === 3 ? { ...c, finished: true, down: [last(c.leagueId)] } : c)) };
    const after = seasonTransition(before), gone = before.clubs.filter((c) => c.matchplan && !clubOf(after, c.id)?.matchplan).map((c) => c.id);
    expect(gone.length).toBeGreaterThan(0);
    const ids = new Set(before.staff.filter((s) => s.contract && gone.includes(s.contract.clubId)).map((s) => s.id));
    expect(ids.size).toBeGreaterThan(0);
    expect(after.staff.filter((s) => ids.has(s.id))).toEqual([]);
    expect(new Set(after.staff.map((s) => s.id)).size).toBe(after.staff.length);
  });

  it('Ein Spitzentrainer sagt einem Drittligisten ab und kommt in die erste Liga (O-91)', () => {
    const best = { ...base.staff.find((s) => s.role === 'headCoach')!, id: 'star', contract: null };
    best.ratings = { ...best.ratings, tactics: 150, motivation: 150, discipline: 150, development: 150 };
    const offer = (level: number) => {
      const c = playing.find((x) => levelOfClub(base, x.id) === level)!, old = base.staff.find((s) => s.role === 'headCoach' && s.contract?.clubId === c.id)!;
      const w = put(releaseStaff({ ...base, staff: [...base.staff, best] }, old.id), c.id, (x) => ({ ...x, finances: { ...x.finances, balance: 5e6 } }));
      return { refuses: coachRefuses(w, c.id, best), error: hireStaff(w, c.id, 'star').error };
    };
    expect(offer(3)).toMatchObject({ refuses: true, error: expect.stringContaining('sagt ab') });
    expect(offer(1)).toEqual({ refuses: false, error: undefined });
  });
});

describe('Schicht 5: Geld', () => {
  it('Nach dem Ausstieg des Mäzens wägt der Vorstand ab (A-122)', () => {
    const c = base.clubs.find((x) => x.profile === 'patron')!;
    expect(boardCharacter(c).risk).toBe('bold');
    expect(boardCharacter({ ...c, backer: { ...c.backer, gone: true } }).risk).toBe('mid');
  });

  it('Ein Antrag für einen Spieler, der nicht kommt, gibt das Geld wieder frei (O-108)', () => {
    const c = playing[0], mine = base.players.find((p) => p.contract?.clubId === c.id)!, other = base.players.find((p) => p.contract && p.contract.clubId !== c.id)!;
    const w = put(base, c.id, (x) => ({ ...x, lead: { ...x.lead!, requests: 300, approved: 300, planEnd: 1000, asked: [{ p: mine.id, cost: 100 }, { p: other.id, cost: 200 }] } }));
    expect(clubOf(settleRequests(w, c.id), c.id)!.lead).toMatchObject({ requests: 100, approved: 100, planEnd: 1200, asked: [{ p: mine.id, cost: 100 }] });
  });

  it('Bar bezahlte Bauten vom Mai fehlen im August im Budget (O-110)', () => {
    const c = clubOf(base, playing[0].id)!, up = c.lead!.upper, at = (balance: number, built: number) => moneyPlan(base, c, 'prePlayoffs', { balance, open: 0, next: false, built }).money;
    const sum = (m: ReturnType<typeof at>) => m.withdrawal - m.otherCosts;
    // gleich viel Geld vor dem Bau: Wer 300.000 verbaut hat, plant mit 300.000 weniger
    expect(sum(at(up + 1e6, 0)) - sum(at(up + 7e5, 3e5))).toBeCloseTo(3e5, -1);
  });
});
