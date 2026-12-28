/** T-14 Schicht 5: Staff am Ligawechsel, Absage der Spitzentrainer, Vorstand ohne Mäzen, Anträge und bar bezahlte Bauten im Geldplan */
import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { LAB, seasonTransition } from '@ehm/data';
import { CONFIG, PROBE, aiCoachSummer, boardCharacter, clubOf, closeMonth, coachCandidates, coachRefuses, coachSkill, askingSalary, creditLine, initialClaims, leadReview, severance, taskMet, hireStaff, levelOfClub, moneyPlan, releaseStaff, settleRequests } from '@ehm/core';
import { startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const base = startWorld(2026);
const put = (w: World, id: string, f: (c: Club) => Club): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? f(c) : c)) });
const playing = base.clubs.filter((c) => c.matchplan && c.controller.type === 'ai');

describe('Schicht 5: Staff', () => {
  langsam('Wer in die Regionalliga absteigt, nimmt seinen Staff mit (O-93)', () => {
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

  it('In der obersten Liga sagt keiner ab, auch nicht mit Können 16 (Startwelt 2027)', () => {
    const w = startWorld(2027), first = w.clubs.filter((x) => x.matchplan && levelOfClub(w, x.id) === 1);
    const top = w.staff.filter((s) => s.role === 'headCoach' && !s.contract && coachSkill(s) >= 16);
    expect(top.length).toBeGreaterThan(0);
    for (const s of top) for (const x of first) expect(coachRefuses(w, x.id, s), x.name).toBe(false);
    expect(coachRefuses(w, w.clubs.find((x) => x.matchplan && levelOfClub(w, x.id) === 2)!.id, top[0])).toBe(true);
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

describe('Schicht 5: Krisen (O-117)', () => {
  const c = playing.find((x) => x.lead && boardCharacter(x).patience <= 6)!, claims = initialClaims(base);
  const review = (stage: number, level: number) => leadReview(base, { ...c, seasonGoal: 'quarterfinal', lead: { ...c.lead!, stage } }, level, 8, claims, 10).lead.task?.id;

  it('Wer spart oder sein Ziel verfehlt hat, soll das nächste Saisonziel erreichen; sonst fordert der Vorstand mehr', () => {
    expect(review(1, 2)).toBe('goal');
    expect(review(0, 1)).toBe('goal');
    expect(review(0, 2)).not.toBe('goal');
    const met = (level: number) => taskMet(base, { ...c, seasonGoal: 'quarterfinal', lead: { ...c.lead!, task: { id: 'goal', season: base.season, base: 0 } } }, level);
    expect([met(1), met(2)]).toEqual([false, true]);
  });

  it('Im Minus kostet ein neuer Trainer nur Abfindung und Mehrgehalt, höchstens bis zur Kreditlinie', () => {
    const old = base.staff.find((s) => s.role === 'headCoach' && s.contract?.clubId === c.id)!, twin = { ...old, id: 'zwilling', contract: null };
    const w = { ...base, staff: [...base.staff, twin] }, fee = severance(w, old), pay = old.contract!.salary;
    const list = (balance: number) => coachCandidates(w, { ...clubOf(w, c.id)!, finances: { ...c.finances, balance } }, w.date);
    const need = fee + Math.max(0, askingSalary(twin) - pay);
    expect(coachSkill(twin)).toBe(coachSkill(old));
    const line = creditLine(c);
    expect(list(need - line + 1000).map((s) => s.id)).toContain('zwilling');
    expect(list(need - line - 1000).map((s) => s.id)).not.toContain('zwilling');
  });

  it('Ab dem dritten Wechsel in drei Jahren zählt nur noch das Konto, der Aufschlag bleibt klein (A-142)', () => {
    const old = base.staff.find((s) => s.role === 'headCoach' && s.contract?.clubId === c.id)!, twin = { ...old, id: 'zwilling', contract: null };
    const day = (n: number) => new Date(Date.parse(base.date) - n * 86_400_000).toISOString().slice(0, 10);
    const list = (changes: string[], balance: number) => coachCandidates({ ...base, staff: [...base.staff, twin] },
      { ...c, finances: { ...c.finances, balance }, events: { ...c.events, coaching: { ...c.events.coaching, changes } } }, base.date).some((s) => s.id === 'zwilling');
    const fee = severance(base, old), pay = old.contract!.salary, need = (n: number) => fee + Math.max(0, askingSalary(twin) * CONFIG.COACH_CHANGE.SALARY[n - 1]! - pay);
    expect(list([day(300)], need(2) - creditLine(c) + 1000)).toBe(true);
    expect(list([day(300), day(200)], need(3) - 1000)).toBe(false);
    expect(list([day(300), day(200)], need(3) + 1000)).toBe(true);
    expect(list([day(1200), day(200)], need(2) - creditLine(c) + 1000)).toBe(true);
    expect(Math.max(...CONFIG.COACH_CHANGE.SALARY)).toBeLessThanOrEqual(1.3);
  });

  it('Im Minus kostet jeder Monat Vertrauen, auf dem Tilgungspfad nicht (E41)', () => {
    const conf = (path: number | null) => {
      const w = put(base, c.id, (x) => ({ ...x, boardConfidence: 60, finances: { ...x.finances, balance: -50_000_000 }, lead: { ...x.lead!, stage: 1, path } }));
      return clubOf(closeMonth(w, `${base.season}-09`, () => null), c.id)!.boardConfidence;
    };
    const off = conf(null);
    expect(conf(-1e9) - off).toBeGreaterThanOrEqual(CONFIG.DEBT.TRUST_NEGATIVE * 0.5);
    expect(conf(0)).toBe(off);
  });
});

describe('Schicht 5: Messzeilen (O-117)', () => {
  const calm = (load: number) => Array.from({ length: 10 }, () => -40 - load / 10);
  const season = (clubs: Record<string, number>) => ({ leagues: [{ lv: 3, state: { calm: {
    kipp: Object.entries(clubs).filter(([, x]) => x > 0).map(([id]) => [id, 0, 10]), weeks: Object.fromEntries(Object.entries(clubs).map(([id, x]) => [id, calm(x)])) } } }] });

  it('Erholung, schwere Krisen und Absteiger in die Regionalliga; die erste und die letzte Saison zählen nicht', () => {
    const data = [season({ a: 900 }), season({ a: 400, b: 400, c: 400, d: 100, e: 500 }), season({ a: 0, b: 200, c: 300, d: 60 })];
    const x = LAB.crisisAfter([{ data }] as never);
    // a keine neue, b halb so schwer, c wieder schwer, d über der Hälfte, e abgestiegen
    expect(x).toEqual({ n: 4, ok: 2, heavy: 3, again: 1, gone: 1, goneHeavy: 1 });
    expect(LAB.crisisAfter([{ data }] as never, 1).n).toBe(0);
  });

  it('Das Protokoll der Trainerwechsel im Sommer ändert die Welt nicht', () => {
    const w = { ...base, clubs: base.clubs.map((x) => (x.matchplan ? { ...x, boardConfidence: 5 } : x)) }, date = `${base.season + 1}-05-30`;
    const off = aiCoachSummer(w, date);
    PROBE.on = true; PROBE.log = [];
    const on = aiCoachSummer(w, date), log = PROBE.log;
    PROBE.on = false; PROBE.log = [];
    expect(on).toEqual(off);
    const changed = playing.filter((x) => { const head = (v: World) => v.staff.find((s) => s.role === 'headCoach' && s.contract?.clubId === x.id)?.id; return head(on) !== head(w); });
    expect(changed.length).toBeGreaterThan(0);
    expect(log.map((e) => e.club).sort()).toEqual(changed.map((x) => x.id).sort());
    for (const e of log) expect(clubOf(w, e.club)!.finances.balance).toBe(e.data!.balance);
  });

  it('Extremwerte: kleinster und größter Wert mit Kennung, die Welt bleibt unverändert', () => {
    const rich = playing[0], w = put(base, rich.id, (x) => ({ ...x, finances: { ...x.finances, balance: 9e9 } })), copy = structuredClone(w);
    const e = LAB.extremes(w), xs = e[`Verein L${levelOfClub(w, rich.id)}`]['finances.balance'];
    expect(w).toEqual(copy);
    expect([xs[6], xs[8]]).toEqual([9e9, rich.id]);
    expect(xs[2]).toBeLessThanOrEqual(xs[4]);
    expect(Object.keys(e)).toEqual(expect.arrayContaining(['Verein L3', 'Spieler L1', 'Spieler frei', 'Welt', 'Staff headCoach', 'Staff headCoach frei']));
  });
});
