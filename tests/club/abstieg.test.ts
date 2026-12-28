import { beforeAll, describe, expect, it } from 'vitest';
import type { Contract, World } from '@ehm/schema';
import { offseasonDay } from '@ehm/data';
import { availability, checkLimits, contractAfterMove, endContract, endsWithSeason, isRelegated, leagueMoves, levelOfClub, nextSeasonContract, offerUtility, offseasonPhase, planClub, regularTable, relegationDanger, rosterCount, rulesOfFor, sign, standardTerms } from '@ehm/core';
import { aiSeason, startWorld, summer } from '../fixtures.ts';

describe('K-22 Abstieg: Verträge und Planung (L28, L29)', () => {
  // Startwelt mit drei Ligen; Saison der ersten Liga für entschieden erklärt: der letzte Verein steigt ab
  let open: World, w: World, down: string;
  const own = (x: World) => x.players.filter((p) => p.contract?.clubId === down && !p.youth);
  beforeAll(() => {
    open = startWorld(2026);
    const top = open.clubs.filter((c) => c.matchplan && levelOfClub(open, c.id) === 1);
    down = top[top.length - 1].id;
    const up = open.clubs.find((c) => c.matchplan && levelOfClub(open, c.id) === 2)!.id;
    // alle Verträge laufen weiter; je ein Drittel mit Ligavertrag, Abstiegsklausel, Gehaltskürzung
    let i = 0;
    open = { ...open, players: open.players.map((p) => {
      if (p.contract?.clubId !== down || p.youth) return p;
      const k = i++ % 3;
      return { ...p, nextContract: null, contract: { ...p.contract, untilSeason: open.season + 2, clauses: { ...p.contract.clauses, exit: false, league: k === 0 ? 1 : null, relegation: k === 1, relegationCut: k === 2 ? 0.3 : 0 } } };
    }) };
    w = { ...open, date: `${open.season + 1}-05-10`, competitions: open.competitions.map((c) => {
      const lv = open.leagues.find((l) => l.id === c.leagueId)!.level;
      return lv === 1 ? { ...c, finished: true, champion: top[0].id, down: [down] } : lv === 2 ? { ...c, finished: true, champion: up, promoted: up } : c;
    }) };
  });

  it('Regel an einer Stelle: Klauseln greifen nur beim passenden Ligawechsel', () => {
    const c = { ...own(open)[2].contract!, salary: 100_000 } as Contract;
    expect(contractAfterMove(c, 1, 2, true, 2026)).toMatchObject({ ends: null, contract: { salary: 70_000 } });
    expect(contractAfterMove(c, 1, 1, true, 2026)).toMatchObject({ ends: null, contract: { salary: 100_000 } });
    expect(contractAfterMove({ ...c, clauses: { ...c.clauses, league: 1 } }, 1, 2, true, 2026)).toEqual({ ends: 'league' });
    expect(contractAfterMove({ ...c, clauses: { ...c.clauses, relegation: true } }, 1, 2, true, 2026)).toEqual({ ends: 'relegation' });
    expect(contractAfterMove(c, 3, 4, false, 2026)).toEqual({ ends: 'regional' });
  });

  it('nach dem Abstieg unterschrieben: Dieser Abstieg löst nichts aus, der nächste schon (L58)', () => {
    const p = open.players.find((x) => !x.contract && !x.youth && !x.nextContract)!, club = open.clubs.find((c) => c.id === down)!;
    const base = standardTerms(w, p, club, 1);
    const terms = { ...base, years: 3, clauses: { ...base.clauses, relegation: true, relegationCut: 0.3, promotionRaise: 0.2, league: null } };
    const at = (x: World) => {
      const s = sign(x, { id: 'o-test', playerId: p.id, clubId: down, forSeason: x.season + 1, terms, date: x.date, status: 'open' } as unknown as Parameters<typeof sign>[1]);
      return { s, q: s.players.find((y) => y.id === p.id)! };
    };
    const after = at(w), c = after.q.nextContract!;
    expect(c.moveKnown).toBe(w.season);
    expect(nextSeasonContract(after.s, after.q)).toMatchObject({ clubId: down, salary: terms.salary });
    // Ein Jahr später gelten die Klauseln wieder
    expect(contractAfterMove(c, 2, 3, true, w.season + 1)).toEqual({ ends: 'relegation' });
    expect(contractAfterMove(c, 2, 1, true, w.season + 1)).toMatchObject({ ends: null, contract: { salary: Math.round(terms.salary * 1.2 / 500) * 500 } });
    // Vor der Entscheidung unterschrieben: Der Abstieg löst die Klausel aus
    const before = at(open);
    expect(before.q.nextContract!.moveKnown).toBeUndefined();
    expect(contractAfterMove(before.q.nextContract!, 1, 2, true, open.season)).toEqual({ ends: 'relegation' });
    // Regionalliga ohne Spielbetrieb: Alle Verträge enden weiterhin
    expect(contractAfterMove(c, 1, 4, false, w.season)).toEqual({ ends: 'regional' });
  });

  it('Plan zählt nach dem Abstieg nur, wer bleibt, mit gekürztem Gehalt', () => {
    expect(isRelegated(w, down)).toBe(true);
    expect(leagueMoves(w).some((m) => m.clubId === down && m.kind === 'down')).toBe(true);
    const stay = own(w).filter((p) => p.contract!.clauses.relegationCut > 0);
    const plan = planClub(w, down, 2, w.season + 1), before = planClub(open, down, 1, open.season + 1);
    const placed = plan.slots.filter((s) => s.playerId);
    expect(before.slots.filter((s) => s.playerId).length).toBeGreaterThan(placed.length);
    expect(placed.every((s) => stay.some((p) => p.id === s.playerId))).toBe(true);
    for (const s of placed) expect(s.salary).toBe(nextSeasonContract(w, w.players.find((p) => p.id === s.playerId)!)!.salary);
  });

  it('wer per Klausel geht, ist auf dem Markt und kostet keine Abfindung; wer bleibt, nicht', () => {
    const other = w.clubs.find((c) => c.matchplan && levelOfClub(w, c.id) === 1 && c.id !== down)!.id;
    for (const p of own(w)) {
      const goes = p.contract!.clauses.league === 1 || p.contract!.clauses.relegation;
      expect(endsWithSeason(w, p)).toBe(goes);
      expect(availability(w, p, other).ok).toBe(goes);
      if (goes) expect(endContract(w, down, p.id).error).toBeTruthy();
    }
    // vor der Entscheidung gilt jeder Vertrag
    expect(own(open).some((p) => endsWithSeason(open, p))).toBe(false);
  });

  it('auch ein Vorvertrag mit Klausel verfällt beim Abstieg', () => {
    const p = w.players.find((x) => x.contract?.clubId !== down && x.contract && !x.youth)!;
    const next = { ...own(w)[1].contract!, fromSeason: w.season + 1 };
    expect(next.clauses.relegation).toBe(true);
    expect(nextSeasonContract(w, { ...p, nextContract: next })).toBeNull();
    expect(nextSeasonContract(open, { ...p, nextContract: next })).not.toBeNull();
  });

  it('verfallene Vorverträge belegen beim Absteiger weder Kaderplatz noch Rolle (Prüfbericht 4, Fund 1)', () => {
    // Der Kader des Absteigers ist mit Vorverträgen voll, die nur für die alte Liga gelten; eigene Verträge laufen alle aus
    const max = rulesOfFor(w, down, w.season + 1).maxRoster, old = own(open)[0].contract!;
    const pre = new Set(open.players.filter((p) => p.contract && p.contract.clubId !== down && !p.youth).slice(0, max).map((p) => p.id));
    const players = open.players.map((p) => (pre.has(p.id) ? { ...p, nextContract: { ...old, fromSeason: open.season + 1, clauses: { ...old.clauses, league: 1 } } }
      : p.contract?.clubId === down ? { ...p, contract: { ...p.contract, untilSeason: open.season } } : p));
    const before = { ...open, players }, after = { ...w, players }, free = players.find((p) => !p.contract && !p.youth && !p.nextContract)!;
    expect(rosterCount(before, down, w.season + 1)).toBe(max);
    expect(checkLimits(before, free, down, w.season + 1)).toBe('Kader voll');
    // gleiche Spielerliste, jetzt steht der Abstieg fest: auch die Zwischenspeicher müssen das merken
    expect(rosterCount(after, down, w.season + 1)).toBe(0);
    expect(checkLimits(after, free, down, w.season + 1)).toBeNull();
    expect(planClub(after, down, 2, w.season + 1).slots.filter((s) => s.playerId)).toHaveLength(0);
    // Rolle: Das Angebot ist so viel wert, als gäbe es die verfallenen Vorverträge nicht
    const none = { ...w, players: players.map((p) => (pre.has(p.id) ? { ...p, nextContract: null } : p)) };
    const value = (x: World) => offerUtility(x, free, down, standardTerms(x, free, x.clubs.find((c) => c.id === down)!, 1), x.season + 1);
    expect(value(after)).toBeCloseTo(value(none), 9);
  });

  it('Abstiegsgefahr: ab November nur noch Ligaverträge, vorher und in sicherer Lage nicht, nach der Entscheidung für die neue Liga', () => {
    // letzter Platz der laufenden Tabelle
    const at = (date: string): World => ({ ...open, date, competitions: open.competitions.map((c) => ({ ...c, day: 20 })) });
    const nov = at(`${open.season}-11-02`), last = open.clubs.filter((c) => c.matchplan && relegationDanger(nov, c.id));
    expect(last.length).toBeGreaterThan(0);
    for (const c of last) expect(relegationDanger(at(`${open.season}-10-20`), c.id)).toBe(false);
    const c = last.find((x) => levelOfClub(open, x.id) === 1)!, p = [...open.players].filter((x) => !x.contract && !x.youth)[0];
    expect(standardTerms(nov, p, c, 1, undefined, true).clauses.league).toBe(1);
    expect(relegationDanger(w, down)).toBe(false);
    // Hauptrunde vorbei, Playdowns laufen: dieselben Vereine sind weiter bedroht, bis der Wettbewerb entschieden ist (Prüfbericht 4, Fund 4)
    const ids = (x: World) => x.clubs.filter((y) => y.matchplan && relegationDanger(x, y.id)).map((y) => y.id).sort();
    const playdowns = (finished: boolean): World => ({ ...nov, date: `${open.season + 1}-03-20`, competitions: nov.competitions.map((k) => {
      const table = (id: string) => regularTable(nov, id).map((r) => r.clubId), groups = k.groups;
      return { ...k, finished, finalStandings: table(k.leagueId), ...(groups.length ? { groupStandings: Object.fromEntries(groups.map((g) => [g, table(g)])) } : {}) };
    }) });
    expect(ids(playdowns(false))).toEqual(ids(nov));
    expect(standardTerms(playdowns(false), p, c, 1, undefined, true).clauses.league).toBe(1);
    expect(ids(playdowns(true))).toEqual([]);
    const club = w.clubs.find((x) => x.id === down)!;
    expect(standardTerms(w, p, club, 1, undefined, true).clauses.league).toBeNull();
  });
});

describe('K-22 Saisonwechsel nach dem Abstieg', () => {
  it('niemand steht nach dem 1. August mit ungültigem Vertrag da', () => {
    const w = summer('0801');
    for (const p of w.players) if (p.contract && p.contract.clauses.league !== null) expect(p.contract.clauses.league).toBe(levelOfClub(w, p.contract.clubId));
  });
});

describe('K-22 ganzer Sommer mit Auf- und Abstieg über drei Ligen', () => {
  // Startwelt, Saison für gespielt erklärt (Ergebnisse aus der gespielten Testwelt), je Liga ein Meister und ein Absteiger
  let w: World, moves: ReturnType<typeof leagueMoves>, season: number;
  /** Stand mit dem Maiplan und am 1. August */
  let may: World | null = null, august: World | null = null, voided: string[] = [];
  beforeAll(() => {
    const results = aiSeason().competitions[0].fixtures.filter((f) => f.result).map((f) => f.result);
    const o = startWorld(2026);
    season = o.season;
    w = { ...o, date: `${o.season + 1}-04-28`, competitions: o.competitions.map((c) => {
      const level = o.leagues.find((l) => l.id === c.leagueId)!.level, own = o.clubs.filter((x) => x.matchplan && x.leagueId === c.leagueId).map((x) => x.id);
      const fixtures = c.fixtures.map((f, i) => ({ ...f, result: results[i % results.length] }));
      return { ...c, fixtures, finished: true, champion: own[0], ...(level > 1 ? { promoted: own[0] } : {}), ...(level < 3 ? { down: [own[own.length - 1]] } : {}) };
    }) };
    moves = leagueMoves(w);
    // sechs Spieler anderer Vereine haben beim Absteiger der ersten Liga nur für diese Liga unterschrieben
    const down = moves.find((m) => m.kind === 'down' && levelOfClub(o, m.clubId) === 1)!.clubId;
    voided = w.players.filter((p) => p.contract && !p.youth && !moves.some((m) => m.clubId === p.contract!.clubId) && levelOfClub(o, p.contract.clubId) === 1).slice(0, 6).map((p) => p.id);
    w = { ...w, players: w.players.map((p) => (voided.includes(p.id) ? { ...p, contract: { ...p.contract!, untilSeason: season }, nextContract: { ...p.contract!, clubId: down, fromSeason: season + 1, untilSeason: season + 1, clauses: { ...p.contract!.clauses, league: 1, relegation: false } } } : p)) };
    for (let i = 0; i < 200 && offseasonPhase(w) !== null; i++) {
      w = offseasonDay(w);
      if (!may && w.clubs.some((c) => c.plan?.phase === 2 && c.plan.season === season + 1)) may = w;
      if (!august && w.season > season) august = w;
    }
  }, 120_000);

  it('der Sommer endet in der neuen Saison, vier Vereine haben die Liga gewechselt', () => {
    expect(offseasonPhase(w)).toBeNull();
    expect(w.season).toBe(season + 1);
    expect(moves).toHaveLength(4);
    const before = startWorld(2026);
    for (const m of moves) expect(levelOfClub(w, m.clubId) - levelOfClub(before, m.clubId)).toBe(m.kind === 'down' ? 1 : -1);
  });
  it('jeder KI-Verein hat einen Plan für die neue Saison und mindestens die Mindestbesetzung', () => {
    for (const c of w.clubs.filter((x) => x.matchplan)) {
      expect(c.plan!.season).toBe(w.season);
      expect(w.players.filter((p) => p.contract?.clubId === c.id && !p.youth).length).toBeGreaterThanOrEqual(23);
    }
  });
  it('Auf- und Absteiger kennen im Mai ihre Sponsoren: Die sicheren Einnahmen im Plan treffen die vom 1. August (Matthias 26.12.2026)', () => {
    const safe = (x: World, id: string) => x.clubs.find((c) => c.id === id)!.plan!.money.safe;
    const ratio = moves.map((m) => safe(may!, m.clubId) / safe(august!, m.clubId));
    for (const [i, r] of ratio.entries()) { expect(r, moves[i].clubId).toBeGreaterThan(0.9); expect(r, moves[i].clubId).toBeLessThan(1.1); }
  });
  it('verfallene Vorverträge sind mit dem Maiplan gelöst, die Spieler sind auf dem Markt (A-113)', () => {
    expect(voided).toHaveLength(6);
    expect(may!.players.filter((p) => p.nextContract && !nextSeasonContract(may!, p))).toEqual([]);
    expect(may!.players.filter((p) => voided.includes(p.id) && p.nextContract?.clauses.league === 1 && moves.some((m) => m.kind === 'down' && m.clubId === p.nextContract!.clubId))).toEqual([]);
  });
  it('Absteiger behalten, wen sie nach dem Abstieg verpflichtet haben, auch mit Abstiegsklausel (L58)', () => {
    const kept = w.players.filter((p) => p.contract?.moveKnown === season && moves.some((m) => m.kind === 'down' && m.clubId === p.contract!.clubId));
    expect(kept.length).toBeGreaterThan(0);
  });
  it('höchstens wenige Vereine liegen über ihrem Spielerbudget; Auf- und Absteiger nicht (Sponsoren schon nach der neuen Liga geplant)', () => {
    const share = (id: string) => w.players.reduce((t, p) => t + (p.contract?.clubId === id && !p.youth ? p.contract.salary : 0), 0) / w.clubs.find((c) => c.id === id)!.plan!.players;
    const ids = w.clubs.filter((c) => c.matchplan).map((c) => c.id);
    expect(ids.filter((id) => share(id) > 1.05).length).toBeLessThanOrEqual(ids.length / 10);
    for (const m of moves) expect(share(m.clubId), m.clubId).toBeLessThanOrEqual(1.1);
  });
});
