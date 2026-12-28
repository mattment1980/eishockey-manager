/** K-22 am Verein des Managers: dieselben Regeln wie bei der KI (Test-Check, Prüfbericht 5). Sollwerte von Hand */
import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { dynastyReview, endContract, finalGoals, goalRanks, levelOfClub, moneyPlan, nextSeasonContract, planPoints, salaryMarketMonth, sign, standardTerms } from '@ehm/core';
import { aiSeason, startWorld } from '../fixtures.ts';

const base = startWorld(2026), s = base.season;
const put = (w: World, id: string, f: (c: Club) => Club): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? f(c) : c)) });
const human = (w: World, id: string): World => put(w, id, (c) => ({ ...c, controller: { type: 'human' as const } }));
const club = (w: World, id: string) => w.clubs.find((c) => c.id === id)!;
const top = base.clubs.filter((c) => c.matchplan && levelOfClub(base, c.id) === 1);
/** Verein mit dem schwächsten Rang der ersten Liga: Sein endgültiges Ziel ist der Klassenerhalt */
const ranks = goalRanks(base, base.clubs.filter((c) => c.matchplan), { CLAIM: 0.2, MONEY: 0.2, SQUAD: 0.6 });
const me = [...top].sort((a, b) => ranks.get(b.id)! - ranks.get(a.id)!)[0].id;

describe('K-22 Manager-Verein: Vertrauen, Verträge, Dynastie', () => {
  it('Planziel Titel, geworden ist es der Klassenerhalt: vier Stufen, 12 Punkte Vertrauen (L35)', () => {
    const w = put(human(base, me), me, (c) => ({ ...c, boardConfidence: 50, lead: { ...c.lead!, goalFinal: false, goalShift: 0 }, plan: { ...c.plan!, season: s, announced: 'title' } }));
    expect(club(finalGoals(w), me)).toMatchObject({ seasonGoal: 'survival', boardConfidence: 38 });
  });

  it('Aufhebungsvertrag: geht, endet mit der Saison und kostet sofort 80 % der restlichen Gehälter (L25, L26)', () => {
    const p = base.players.find((x) => x.contract?.clubId === me && !x.youth && !x.nextContract)!;
    const w = put({ ...human(base, me), players: base.players.map((x) => (x.id === p.id ? { ...x, contract: { ...p.contract!, salary: 100_000, untilSeason: s + 2, perks: { housing: 0, car: 0, flights: 0, family: 0, extras: 0 } } } : x)) }, me, (c) => ({ ...c, finances: { ...c.finances, balance: 1_000_000 } }));
    const r = endContract(w, me, p.id);
    expect(r.error).toBeUndefined();
    expect(r.world.players.find((x) => x.id === p.id)!.contract!.untilSeason).toBe(s);
    // zwei restliche Saisons zu 100.000
    expect(club(r.world, me).finances.balance).toBe(1_000_000 - 160_000);
  });

  it('nach dem Abstieg verpflichtet: Die Abstiegsklausel greift bei diesem Abstieg nicht mehr (L58)', () => {
    const up = base.clubs.find((c) => c.matchplan && levelOfClub(base, c.id) === 2)!.id;
    const w: World = { ...human(base, me), date: `${s + 1}-05-10`, competitions: base.competitions.map((c) => {
      const lv = base.leagues.find((l) => l.id === c.leagueId)!.level;
      return lv === 1 ? { ...c, finished: true, champion: top[0].id, down: [me] } : lv === 2 ? { ...c, finished: true, champion: up, promoted: up } : c;
    }) };
    const p = w.players.find((x) => !x.contract && !x.youth && !x.nextContract)!, t = standardTerms(w, p, club(w, me), 1);
    const terms = { ...t, years: 2, salary: 90_000, clauses: { ...t.clauses, relegation: true, relegationCut: 0, league: null } };
    const q = sign(w, { id: 'x', playerId: p.id, clubId: me, forSeason: s + 1, terms, date: w.date, status: 'open' } as unknown as Parameters<typeof sign>[1]);
    expect(nextSeasonContract(q, q.players.find((x) => x.id === p.id)!)).toMatchObject({ clubId: me, salary: 90_000 });
  });

  it('Dynastie: Finale verloren kostet nach drei Titeln 8 Punkte Vertrauen (L46)', () => {
    const w0 = aiSeason(), comp = w0.competitions[0], last = [...comp.series].filter((x) => x.stage === 'playoffs' && x.winner === comp.champion).sort((a, b) => b.roundNo - a.roundNo)[0];
    const second = last.high === comp.champion ? last.low! : last.high!;
    const w = put(human(w0, second), second, (c) => ({ ...c, boardConfidence: 60, dynasty: { since: w0.season - 1, titles: 3 } }));
    expect(club(dynastyReview(w), second)).toMatchObject({ boardConfidence: 52, dynasty: { titles: 3 } });
  });
});

describe('K-22 Manager-Verein: Budget, Augustplan, Talente', () => {
  // der Stärkste der Liga: Nur wer Chancen auf Finale und Titel hat, rechnet mit den Prämien
  const best = [...top].sort((a, b) => ranks.get(a.id)! - ranks.get(b.id)!)[0].id;
  const plan = (w: World, id = best) => moneyPlan(w, club(w, id), 'title', { balance: 0, open: 0, next: false });
  /** Prämien aller Spieler des Vereins auf null, auf Wunsch einer mit Final- und Meisterprämie */
  const bonus = (w: World, final: number, title: number): World => { let first = true; return { ...w, players: w.players.map((p) => {
    if (p.contract?.clubId !== best || p.youth) return p;
    const b = { perPoint: 0, playoffs: 0, ...(first ? { final, title } : {}) }; first = false;
    return { ...p, contract: { ...p.contract, bonus: b } };
  }) }; };

  it('Final- und Meisterprämien in seinen Verträgen senken sein Budget; bei der KI stehen sie am Platz des Spielers (L62)', () => {
    const a = plan(bonus(human(base, best), 0, 0)), b = plan(bonus(human(base, best), 400_000, 400_000));
    expect(b.money.bonuses).toBeGreaterThan(a.money.bonuses + 20_000);
    expect(b.players).toBeLessThan(a.players);
    expect(plan(bonus(base, 400_000, 400_000)).money.bonuses).toBe(plan(bonus(base, 0, 0)).money.bonuses);
  });

  it('die Mannschaftsprämie zählt in seinem Budget genauso wie bei der KI (L60)', () => {
    // ohne Prämien in den Spielerverträgen bleibt nur die Mannschaftsprämie; wie viel, hängt an der Haltung des Vereins
    const none: World = { ...base, players: base.players.map((p) => (p.contract ? { ...p, contract: { ...p.contract, bonus: { perPoint: 0, playoffs: 0 } } } : p)) };
    const pairs = top.map((c) => [plan(human(none, c.id), c.id).money.bonuses, plan(none, c.id).money.bonuses]);
    expect(pairs.map((x) => x[0])).toEqual(pairs.map((x) => x[1]));
    expect(pairs.filter((x) => x[0] > 5_000).length).toBeGreaterThan(3);
  });

  it('15. August: Er bekommt den endgültigen Plan, sein Gehaltsrahmen bleibt aber, wie er vereinbart ist; bei der KI ändert er sich', () => {
    const at: World = { ...base, date: `${s}-08-15`, clubs: base.clubs.map((c) => (c.plan ? { ...c, finances: { ...c.finances, salaryBudget: 1_230_000 }, plan: { ...c.plan, season: s, phase: 2 } } : c)) };
    const after = planPoints(human(at, me)), other = top.find((c) => c.id !== me)!.id;
    expect([club(after, me).plan!.phase, club(after, other).plan!.phase]).toEqual([3, 3]);
    expect(club(after, me).finances.salaryBudget).toBe(1_230_000);
    expect(club(after, other).finances.salaryBudget).not.toBe(1_230_000);
  });

  it('Talente aus seiner Akademie ohne Vertrag hören im September auf, nur die größten nicht (L27)', () => {
    const [a, b, c] = base.players.filter((p) => !p.contract && !p.youth && !p.nextContract && !p.tryout && p.nationalities[0] === 'DE');
    const talent = (p: typeof a, potential: number, youthClub: string) => ({ ...p, birthDate: `${s - 19}-03-01`, youthClub, hidden: { ...p.hidden, potential } });
    const other = top.find((x) => x.id !== me)!.id;
    const w = { ...human(base, me), date: `${s}-09-01`, market: { ...base.market, priceMonth: `${s}-08` },
      players: base.players.map((p) => (p.id === a.id ? talent(p, 60, me) : p.id === b.id ? talent(p, 60, other) : p.id === c.id ? talent(p, 200, me) : p)) };
    const left = new Set(salaryMarketMonth(w).players.map((p) => p.id));
    expect([a, b, c].map((p) => left.has(p.id))).toEqual([false, false, true]);
  });
});
