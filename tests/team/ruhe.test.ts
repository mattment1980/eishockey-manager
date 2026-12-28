/** Ruhe im Verein, Grundlinie (T-14 E3.45–E3.49): Gehaltsplanung der KI, Serien des Vorstands, Dämpfer, Schweregrade der Zufallsereignisse */
import { afterEach, describe, expect, it } from 'vitest';
import type { Club, Fixture, World } from '@ehm/schema';
import {
  CONFIG, RANDOM_EVENTS, SCHWERE_SPEC, ZUFALL_SPEC, boardAfterGames, calmOf, damperOf, eventCtx, expectedFrameNext, frameUse, losingStreak, payrollOf, rollLage, standardTerms, updateMoods, winStreak,
  type MatchResult, type OutcomeSpec,
} from '@ehm/core';
import { LAB } from '@ehm/data';
import { aiSeason, startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

let undo: (() => void) | null = null;
const params = (p: Record<string, unknown>) => { undo = LAB.applyParams(p as never); };
afterEach(() => { undo?.(); undo = null; });

const setClub = (w: World, id: string, f: (c: Club) => Club): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? f(c) : c)) });

/** Welt, in der `clubId` seine letzten `n` Spiele nach regulärer Zeit gewonnen bzw. verloren hat (ein Spiel davor ging andersherum aus) */
function streakWorld(clubId: string, n: number, won: boolean): { w: World; last: Fixture } {
  const w0 = aiSeason();
  const comp = w0.competitions.find((c) => c.fixtures.some((f) => f.home === clubId || f.away === clubId))!;
  const mine = comp.fixtures.filter((f) => f.result && (f.home === clubId || f.away === clubId)).sort((a, b) => a.date.localeCompare(b.date));
  const tail = mine.slice(-(n + 1));
  const res = new Map(tail.map((f, i) => {
    const win = i === 0 ? !won : won;
    const home = f.home === clubId;
    return [f.id, { ...f, result: { ...f.result!, decidedIn: 'REG' as const, score: (win === home ? [3, 1] : [1, 3]) as [number, number] } }];
  }));
  const w = { ...w0, competitions: w0.competitions.map((c) => (c.leagueId === comp.leagueId ? { ...c, fixtures: c.fixtures.map((f) => (res.get(f.id) as Fixture) ?? f) } : c)) };
  return { w, last: res.get(tail[tail.length - 1].id) as Fixture };
}
const anyClub = () => aiSeason().clubs.find((c) => c.matchplan)!.id;

describe('Serien des Vorstands (E3.46)', () => {
  it('ohne EXPECT zählt eine Siegesserie nicht, mit EXPECT zählen beide Richtungen gegen die Erwartung', () => {
    const id = anyClub();
    const at = (n: number, won: boolean) => {
      const { w, last } = streakWorld(id, n, won);
      const start = setClub(w, id, (c) => ({ ...c, boardConfidence: 50 }));
      return boardAfterGames(start, [last]).clubs.find((c) => c.id === id)!.boardConfidence - 50;
    };
    params({ 'BOARD_STREAK.EXPECT': false });
    expect(at(3, true)).toBe(0);
    expect(at(3, false)).toBeLessThan(0);
    undo!(); undo = null;
    const up = at(3, true), down = at(3, false);
    expect(up).toBeGreaterThan(0);
    expect(down).toBeLessThan(0);
    // gleiche Partie, gleiche Serie: Sieg und Niederlage zusammen 2 × TRUST × Zermürbung – was der Favorit weniger gewinnt, verliert er mehr
    expect(up - down).toBeCloseTo(2 * CONFIG.BOARD_STREAK.TRUST * (1 + CONFIG.REL.LOSS_STREAK_STEP), 0);
    expect(at(2, true)).toBe(0);
    expect(at(5, false)).toBeLessThan(down);
  });

  it('ein Sieg n. V. beendet die Siegesserie des Vorstands, nicht die allgemeine', () => {
    const id = anyClub();
    const { w, last } = streakWorld(id, 3, true);
    const ot = { ...w, competitions: w.competitions.map((c) => ({ ...c, fixtures: c.fixtures.map((f) => (f.id === last.id ? { ...f, result: { ...f.result!, decidedIn: 'OT' as const } } : f)) })) };
    expect(winStreak(ot, id)).toBe(3);
    expect(winStreak(ot, id, true)).toBe(0);
  });
});

describe('Dämpfer an den Rändern (E3.47)', () => {
  const mood = (w: World, id: string, v: number) => setClub(w, id, (c) => ({ ...c, environment: 1, boardConfidence: v, mood: { ...c.mood, fans: v } }));

  it('aus bei MAX 1; in der Euphorie nur nach Niederlagen, in der Krise nur nach Siegen, sonst nie', () => {
    const id = anyClub();
    const lose = streakWorld(id, 2, false), win = streakWorld(id, 2, true), one = streakWorld(id, 1, false);
    const f = (x: { w: World; last: Fixture }, v: number) => damperOf(mood(x.w, id, v), [x.last]).get(id) ?? 1;
    params({ 'DAMPER.MAX': 1 });
    expect(f(lose, 100)).toBe(1);
    undo!(); undo = null;
    expect(calmOf(mood(lose.w, id, 100), id)).toBeGreaterThan(CONFIG.DAMPER.FROM);
    expect(calmOf(mood(win.w, id, 0), id)).toBeLessThan(-CONFIG.DAMPER.FROM);
    expect(f(lose, 100)).toBeGreaterThan(1.5);
    expect(f(win, 100)).toBe(1);
    expect(f(one, 100)).toBe(1);
    expect(f(win, 0)).toBeGreaterThan(1.5);
    expect(f(lose, 0)).toBe(1);
    expect(losingStreak(lose.w, id)).toBe(2);
  });

  it('verstärkt die Wirkung des Ergebnisses auf die Fans', () => {
    const id = anyClub();
    const { w, last } = streakWorld(id, 2, false);
    const start = mood(w, id, 90);
    const games = [{ fixture: last, result: last.result as unknown as MatchResult }];
    const fans = (x: World) => x.clubs.find((c) => c.id === id)!.mood.fans;
    expect(fans(updateMoods(start, games, new Map([[id, 3]])))).toBeLessThan(fans(updateMoods(start, games)) - 1);
  });
});

describe('Gehaltsplanung der KI (E3.45)', () => {
  it('bewilligte Ausgaben zählen nicht als Überziehung, alles darüber schon', () => {
    const w = startWorld(2026);
    const c0 = w.clubs.find((c) => c.matchplan && c.lead)!;
    const pay = payrollOf(w, c0.id), sum = pay.players + pay.perks + pay.staff;
    const club = (frame: number, approved: number): Club => ({ ...c0, finances: { ...c0.finances, salaryBudget: frame }, lead: { ...c0.lead!, approved } });
    params({ 'PLAN.APPROVED_FREE': false });
    expect(frameUse(w, club(sum / 1.1, sum))).toBeCloseTo(1.1, 5);
    undo!(); undo = null;
    expect(frameUse(w, club(sum / 1.1, sum))).toBeCloseTo(1, 5);
    expect(frameUse(w, club(sum / 1.1, sum / 22))).toBeCloseTo(1.05, 5);
    expect(frameUse(w, club(sum * 2, sum))).toBeCloseTo(0.5, 5); // unter dem Rahmen ändert die Bewilligung nichts
  });

  it('Rahmen in der neuen Liga (E3.50): Absteiger rechnen im Saisonwechsel mit den Heimspielen der neuen Liga', () => {
    const w0 = startWorld(2026);
    const level = (id: string) => w0.leagues.find((l) => l.id === id)!.level;
    const c0 = w0.clubs.find((c) => c.matchplan && c.lead && level(c.leagueId) === 1)!;
    const to = w0.clubs.find((c) => c.matchplan && c.lead && level(c.leagueId) === 2)!.leagueId;
    const w = { ...w0, clubs: w0.clubs.map((c) => (c.id === c0.id ? { ...c, leagueId: to } : c)) };
    const next = () => expectedFrameNext(w, w.clubs.find((c) => c.id === c0.id)!, c0.finances.balance);
    const old = expectedFrameNext(w0, c0, c0.finances.balance);
    params({ 'SQUAD.FRAME_FOR_MIN': false });
    const without = next();
    undo!(); undo = null;
    expect(next()).toBeGreaterThan(without);
    expect(next()).toBeLessThan(old);
    expect(next()).toBeGreaterThan(old * 0.3);
  });

  it('Gehalt bei Abstieg: nur mit spielender Liga darunter und nur in Verträgen über den Saisonwechsel', () => {
    const w = startWorld(2026);
    const level = (c: Club) => w.leagues.find((l) => l.id === c.leagueId)!.level;
    const bottom = Math.max(...w.leagues.filter((l) => l.playable).map((l) => l.level));
    const top = w.clubs.find((c) => c.matchplan && c.lead && level(c) === 1)!, low = w.clubs.find((c) => c.matchplan && c.lead && level(c) === bottom)!;
    const old = w.players.find((p) => p.contract && p.birthDate < '1994')!; // ab 31 nur Einjahresverträge
    const g = { horizon: 1, pay: 0, hedge: 1 };
    expect(standardTerms(w, old, top, 1, g, true).clauses.relegationCut).toBe(0.2);
    expect(standardTerms(w, old, top, 1, g).clauses.relegationCut).toBe(0);
    expect(standardTerms(w, old, low, 1, g, true).clauses.relegationCut).toBe(0);
  });
});

describe('Zufallsereignisse mit Schweregrad (E3.49)', () => {
  const KINDS = ['fans', 'board', 'relation', 'morale', 'fitness'] as const;
  /** Erwartungswert der Ergebnisse einer Antwort je Wirkungsart (mannschaftsweit; Würfe nach ihrer Chance) */
  const expectOf = (list: OutcomeSpec[]): Record<string, number> => {
    const out: Record<string, number> = {};
    let rest = 1;
    for (const o of list) {
      const b = o.if?.below, p = o.if ? (typeof b === 'number' ? b : b ? (b.yes + b.no) / 2 : 1) : 1;
      for (const e of o.effects) {
        if (e.kind === 'relation' && e.between !== 'team') continue;
        if ('target' in e && e.target !== 'team') continue;
        if ((KINDS as readonly string[]).includes(e.kind) && 'amount' in e) out[e.kind] = (out[e.kind] ?? 0) + rest * p * e.amount;
      }
      rest *= 1 - p;
    }
    return out;
  };
  const meanOf = (e: (typeof SCHWERE_SPEC)[number], kind: string) => e.options.reduce((s, o) => s + (expectOf(o.graded ?? o.outcomes)[kind] ?? 0), 0) / e.options.length;

  it('schwere: fünf gute, fünf schlechte, ohne Geld; je Bereich im Mittel ausgeglichen', () => {
    expect(SCHWERE_SPEC.filter((e) => e.direction === 'good')).toHaveLength(5);
    expect(SCHWERE_SPEC.filter((e) => e.direction === 'bad')).toHaveLength(5);
    for (const e of SCHWERE_SPEC) for (const o of e.options) for (const r of o.outcomes) for (const x of r.effects) expect(['money', 'sponsors', 'attendance', 'budget', 'raise', 'teamBonus'], e.id).not.toContain(x.kind);
    for (const kind of KINDS) {
      const good = SCHWERE_SPEC.reduce((s, e) => s + (e.direction === 'good' ? meanOf(e, kind) : 0), 0), bad = SCHWERE_SPEC.reduce((s, e) => s + (e.direction === 'bad' ? meanOf(e, kind) : 0), 0);
      expect(Math.abs(good + bad), `${kind}: gut ${good.toFixed(1)}, schlecht ${bad.toFixed(1)}`).toBeLessThanOrEqual(1.5);
    }
  });

  it('kein schlechtes Ereignis wird durch eine Antwort zum Gewinn für Fans oder Vorstand (auch der Fanprotest)', () => {
    for (const e of [...SCHWERE_SPEC, ...ZUFALL_SPEC.filter((x) => x.id === 'protest')].filter((x) => x.direction === 'bad')) {
      for (const o of e.options) { const v = expectOf(o.graded ?? o.outcomes); expect((v.fans ?? 0) + (v.board ?? 0), `${e.id}/${o.id}`).toBeLessThanOrEqual(0); }
    }
  });

  it('klein und mittel: Fans und Vorstand im Mittel ausgeglichen (Häufigkeit × Mittel der Antworten, ohne den Protest nach Pleiten)', () => {
    for (const grade of ['small', 'medium'] as const) {
      const list = ZUFALL_SPEC.filter((e) => e.grade === grade && e.id !== 'protest');
      const w = list.reduce((s, e) => s + e.weight, 0);
      const v = list.reduce((s, e) => s + e.weight * (meanOf(e, 'fans') + meanOf(e, 'board')), 0) / w;
      expect(Math.abs(v), grade).toBeLessThanOrEqual(1);
    }
  });

  langsam('schwere kommen nur mit Schalter, etwa eines in drei Saisons, gut und schlecht etwa gleich oft', () => {
    const w = startWorld(2026);
    const severe = new Set(SCHWERE_SPEC.map((e) => e.id));
    const club = w.clubs.find((c) => c.matchplan && c.controller.type === 'ai')!.id;
    const count = () => {
      let good = 0, bad = 0;
      for (let i = 0; i < 700; i++) {
        const x = { ...w, seed: 9000 + i };
        const done = rollLage(x, club, w.date).clubs.find((c) => c.id === club)!.events.done.filter((d) => severe.has(d.id));
        for (const d of done) if (SCHWERE_SPEC.find((e) => e.id === d.id)!.direction === 'good') good++; else bad++;
      }
      return { good, bad };
    };
    params({ 'GRADES_T14.ON': false });
    expect(count()).toEqual({ good: 0, bad: 0 });
    undo!(); params({ 'GRADES_T14.SEVERE_PER_MONTH': 1 });
    const { good, bad } = count();
    expect((good + bad) / 700).toBeGreaterThan(0.18);
    expect((good + bad) / 700).toBeLessThan(0.28); // 1 je Monat ≈ 0,23 je Woche
    expect(good / (good + bad)).toBeGreaterThan(0.35);
    expect(good / (good + bad)).toBeLessThan(0.65);
  });

  it('mit Schalter gilt der Grad statt der allgemeinen Schärfe', () => {
    const w = startWorld(2026), c = w.clubs.find((x) => x.matchplan)!;
    const ctx = eventCtx(w, c.id, w.date), def = RANDOM_EVENTS.find((d) => d.id === 'choreo')!;
    const fans = () => def.options[0].resolve(ctx).effects.find((e) => e.kind === 'fans') as { amount: number };
    params({ 'LAGE.STRENGTH': 2, 'GRADES_T14.ON': false });
    expect(fans().amount).toBeCloseTo(10, 5);
    undo!(); params({ 'LAGE.STRENGTH': 2 });
    expect(fans().amount).toBeCloseTo(5, 5);
  });
});

describe('Dauer von Krise und Euphorie über Saisongrenzen (Matthias 22.12.2026)', () => {
  const season = (o: Record<string, number[]>) => new Map(Object.entries(o).map(([id, calm]) => [id, { lv: 1, calm }] as const));
  const hi = (n: number) => Array<number>(n).fill(50), lo = (n: number) => Array<number>(n).fill(0);

  it('läuft über den Sommer weiter, endet beim ersten Wert darunter; offene Phasen gelten nicht als beendet', () => {
    const ps = LAB.longPhases([season({ a: [...lo(10), ...hi(20)], b: hi(30), c: hi(5) }), season({ a: [...hi(15), ...lo(10)], b: hi(35), c: lo(20) })], (v) => v > 40, 6);
    expect(ps).toEqual([{ id: 'a', lv: 1, weeks: 35, ended: true }, { id: 'b', lv: 1, weeks: 65, ended: false }]);
  });

  it('Anteil je Prüfstufe: kürzere, noch offene Phasen zählen nicht mit', () => {
    const ps = [{ id: 'a', lv: 1, weeks: 12, ended: true }, { id: 'b', lv: 1, weeks: 25, ended: true }, { id: 'c', lv: 1, weeks: 15, ended: false }];
    expect(LAB.shareLasting(ps, 10)).toBe(100);
    expect(LAB.shareLasting(ps, 20)).toBe(50);
    expect(LAB.shareLasting(ps, 40)).toBe(0);
  });
});
