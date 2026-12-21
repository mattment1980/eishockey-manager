/** Saisonkalkulation und Folgen von Schulden (V1.1) */
import { describe, it, expect } from 'vitest';

import { seasonCalc, setSeasonPlan, budgetOverview, closeMonth, seasonEndDebt, creditLine, checkLimits, humanClub, DEFAULT_ASSUMPTIONS, monthKey, openRestructuring, restructureStatus, terminationCandidates, offerTermination, restructureFailures, fansOf, fanLoyalty, fansChange, loyaltyAfterSeason, renewalFactor, sponsorRelegation, sponsorWork, hireStaff, marketValue, expectedIncome, askBacker, beginSeasonFinances , DEBT, BOARD_T14, boardNewSeason, boardAfterGames, fixturesOfClub } from '@ehm/core';

import { leagueAssignment } from '@ehm/data';
import type { World } from '@ehm/schema';
import { aiSeason, human60, startWorld } from './fixtures.ts';

const setBalance = (w: World, id: string, balance: number): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, finances: { ...c.finances, balance } } : c)) });

describe('Saisonkalkulation', () => {
  it('rechnet Einnahmen und Ausgaben, Annahmen wirken in die richtige Richtung', () => {
    const w = human60();
    const me = humanClub(w)!;
    const base = seasonCalc(w, me.id, DEFAULT_ASSUMPTIONS);
    expect(base.lines.tickets!).toBeGreaterThan(0);
    expect(base.lines.salaries!).toBeLessThan(0);
    expect(base.result).toBe(base.income + base.expense);
    const opt = seasonCalc(w, me.id, { ...DEFAULT_ASSUMPTIONS, attendance: 'veryOptimistic', playoffs: 'semifinal' });
    expect(opt.income).toBeGreaterThan(base.income);
    const res = seasonCalc(w, me.id, { ...DEFAULT_ASSUMPTIONS, reserve: 'large' });
    expect(res.result).toBeLessThan(base.result);
  });

  it('Festschreiben speichert die Planwerte, danach keine Änderung mehr', () => {
    let w = human60();
    const me = humanClub(w)!;
    w = setSeasonPlan(w, me.id, { ...DEFAULT_ASSUMPTIONS, playoffs: 'quarterfinal' }, true);
    const plan = w.clubs.find((c) => c.id === me.id)!.finances.plan!;
    expect(plan.fixedOn).toBe(w.date);
    expect(plan.lines.tickets).toBeGreaterThan(0);
    const again = setSeasonPlan(w, me.id, DEFAULT_ASSUMPTIONS, false);
    expect(again.clubs.find((c) => c.id === me.id)!.finances.plan!.playoffs).toBe('quarterfinal');
    const ov = budgetOverview(w, me.id);
    expect(ov.fixed).toBe(true);
    expect(ov.rows.find((r) => r.cat === 'tickets')!.projection).toBeGreaterThanOrEqual(ov.rows.find((r) => r.cat === 'tickets')!.actual);
  });
});

describe('Schulden', () => {
  it('Minus kostet Zinsen, unter der Kreditlinie gilt eine Transfersperre', () => {
    let w = human60();
    const me = humanClub(w)!;
    w = setBalance(w, me.id, -creditLine(me) - 100_000);
    const month = monthKey(w.date);
    w = closeMonth(w, month, () => null);
    const c = w.clubs.find((x) => x.id === me.id)!;
    expect(c.finances.ledger.find((m) => m.month === month)!.items.interest).toBeLessThan(0);
    expect(c.finances.frozen).toBe(true);
    const free = w.players.find((p) => !p.contract)!;
    expect(checkLimits(w, free, me.id, w.season)).toMatch(/Transfersperre/);
  });

  it('Saisonende im Minus kürzt den Etat um die Tilgungsrate, ein Überschuss wird reinvestiert', () => {
    const w = human60();
    const me = humanClub(w)!;
    const x = seasonEndDebt(setBalance(w, me.id, -100_000), w.season + 1);
    // P-08: Tilgung in Raten – Etatkürzung um die Rate (CARRY_SHARE) der Schulden, nicht den ganzen Fehlbetrag
    expect(x.clubs.find((k) => k.id === me.id)!.finances.carry).toBe(Math.round((100_000 * DEBT.CARRY_SHARE) / 10_000) * 10_000);
  });

  it('Sanierungsfall: Auflage, kostenlose Auflösung, Ziel verfehlt = Zwangsabstieg', () => {
    let w = human60();
    const me = humanClub(w)!;
    w = setBalance(w, me.id, -Math.round(me.finances.budget * 0.3));
    w = openRestructuring(w, w.season + 1);
    expect(restructureStatus(w, me.id)!.target).toBeLessThan(me.finances.salaryBudget);
    // Ziel für den Test unter die laufenden Gehälter legen
    const now = restructureStatus(w, me.id)!.payroll;
    w = { ...w, clubs: w.clubs.map((c) => (c.id === me.id ? { ...c, finances: { ...c.finances, restructuring: { ...c.finances.restructuring!, target: Math.round(now * 0.8) } } } : c)) };
    const st = restructureStatus(w, me.id)!;
    expect(st.ok).toBe(false);
    // alle fragen: wer zusagt, ist vereinslos; jeder nur einmal
    let accepted = 0;
    for (const p of terminationCandidates(w, me.id)) {
      const r = offerTermination(w, me.id, p.id);
      w = r.world;
      if (r.accepted) { accepted++; expect(w.players.find((x) => x.id === p.id)!.contract).toBeNull(); }
    }
    // B-32: wer den Kader unter die Mindestbesetzung brächte, wird nicht gefragt – Meldung mit dem Weg (Nachwuchs hochziehen), Frage bleibt offen
    for (const p of terminationCandidates(w, me.id)) {
      const r = offerTermination(w, me.id, p.id);
      expect(r.error).toMatch(/nicht mehr spielfähig.*Nachwuchsspieler hoch/);
      expect(r.world).toBe(w);
    }
    expect(accepted).toBeGreaterThan(0);
    expect(restructureStatus(w, me.id)!.payroll).toBeLessThan(st.payroll);
    // Ziel künstlich unerreichbar: gilt als gescheitert
    const hard = { ...w, clubs: w.clubs.map((c) => (c.id === me.id ? { ...c, finances: { ...c.finances, restructuring: { ...c.finances.restructuring!, target: 0 } } } : c)) };
    expect(restructureFailures(hard, w.season + 1)).toContain(me.id);
  });

  it('Zwangsabstieg: eine Liga tiefer, Nachrücker aus der Liga darunter', () => {
    const full = startWorld(2026);
    const lvl = (id: string | undefined) => full.leagues.find((l) => l.id === id)!.level;
    const club = full.clubs.find((c) => c.matchplan && lvl(c.leagueId) === 1)!;
    const lg = leagueAssignment(full, [club.id]);
    expect(lvl(lg.league.get(club.id))).toBe(2);
    const l1 = full.leagues.find((l) => l.id === club.leagueId)!;
    expect(full.clubs.filter((c) => lg.league.get(c.id) === l1.id)).toHaveLength(l1.format.teams!);
  });
});

describe('Wirtschaft D3: Fans, Sponsoren-Loyalität, Geldgeber, Sponsorenmanager', () => {
  const setClub = (w: World, id: string, f: (c: World['clubs'][number]) => World['clubs'][number]): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? f(c) : c)) });

  it('Fansegmente: Startwerte nach Vereinstyp, Abstieg kostet Treue', () => {
    const w = human60();
    const c = w.clubs.find((x) => x.matchplan)!;
    const trad = { ...c, profile: 'tradition' as const, fans: null };
    const corp = { ...c, profile: 'corporate' as const, fans: null };
    expect(fanLoyalty(trad)).toBeGreaterThan(fanLoyalty(corp));
    const f = fansOf(trad);
    expect(f.core.share + f.casual.share + f.business.share).toBeCloseTo(1, 5);
    const stay = fansChange(w, trad, null).fans;
    const down = fansChange(w, trad, 'down').fans;
    expect(down.casual.loyalty).toBeLessThan(stay.casual.loyalty);
    expect(down.core.loyalty).toBeLessThan(stay.core.loyalty);
    // treue Fans reagieren träger als Gelegenheitsfans
    expect(stay.core.loyalty - down.core.loyalty).toBeLessThan(stay.casual.loyalty - down.casual.loyalty);
  });

  it('Sponsoren-Loyalität: Mittelständler bauen Treue schneller auf als Konzerne; treue Partner bleiben nach Abstieg', () => {
    const w = human60();
    const me = humanClub(w)!;
    const d = me.sponsors.deals[0];
    const mittel = loyaltyAfterSeason({ ...d, type: 'mittelstand', loyalty: 30 }, 80);
    const konzern = loyaltyAfterSeason({ ...d, type: 'konzern', loyalty: 30 }, 80);
    expect(mittel).toBeGreaterThan(konzern);
    expect(konzern).toBeGreaterThan(30);
    expect(loyaltyAfterSeason({ ...d, loyalty: 50 }, 10)).toBeLessThan(50);
    expect(renewalFactor(80)).toBeGreaterThan(renewalFactor(20));
    const deals = [{ ...d, id: 'a', relegationExit: true, loyalty: 70 }, { ...d, id: 'b', relegationExit: true, loyalty: 20 }];
    const after = sponsorRelegation(setClub(w, me.id, (c) => ({ ...c, sponsors: { ...c.sponsors, deals } })), me.id);
    expect(after.clubs.find((c) => c.id === me.id)!.sponsors.deals.map((x) => x.id)).toEqual(['a']);
  });

  it('Sponsorenmanager hebt das Ansehen bei Sponsoren; ohne ihn bremst die Sponsorenarbeit', () => {
    const w0 = human60();
    const me = humanClub(w0)!;
    const w = { ...w0, staff: w0.staff.filter((s) => !(s.contract?.clubId === me.id && s.role === 'sponsorManager')) };
    expect(sponsorWork(w, me.id)).toBeLessThan(1);
    const cand = w.staff.find((s) => !s.contract && s.role === 'sponsorManager')!;
    const good = { ...cand, ratings: { ...cand.ratings, business: 190 } };
    const w2 = hireStaff({ ...w, staff: w.staff.map((s) => (s.id === cand.id ? good : s)) }, me.id, cand.id).world;
    expect(sponsorWork(w2, me.id)).toBeGreaterThan(1.05);
    expect(marketValue(w2, me).total).toBeGreaterThan(marketValue(w, me).total);
  });

  it('Geldgeber: Mäzen-Zuschuss im Etat, Bitte einmal je Saison, Konzern kostet Vertrauen, Spenden nur im Minus', () => {
    const w = human60();
    const me = humanClub(w)!;
    const patron = setClub(w, me.id, (c) => ({ ...c, profile: 'patron' }));
    expect(expectedIncome(patron, patron.clubs.find((c) => c.id === me.id)!).backer).toBeGreaterThan(0);
    const r = askBacker(patron, me.id, 'patron');
    expect(r.text).not.toBeNull();
    const after = r.world.clubs.find((c) => c.id === me.id)!;
    expect(after.backer.asked).toBe(w.season);
    expect(after.backer.mood).toBeLessThan(60);
    expect(askBacker(r.world, me.id, 'patron').text).toBeNull();

    const corp = setClub(w, me.id, (c) => ({ ...c, profile: 'corporate', boardConfidence: 70 }));
    const rc = askBacker(corp, me.id, 'corporate');
    expect(rc.world.clubs.find((c) => c.id === me.id)!.boardConfidence).toBeLessThan(70);

    const trad = setClub(w, me.id, (c) => ({ ...c, profile: 'tradition' }));
    expect(askBacker(setBalance(trad, me.id, 100_000), me.id, 'donation').text).toBeNull();
    const rd = askBacker(setBalance(trad, me.id, -100_000), me.id, 'donation');
    expect(rd.ok).toBe(true);
    expect(rd.world.clubs.find((c) => c.id === me.id)!.finances.balance).toBeGreaterThan(-100_000);
  });
});

describe('Finanz-Historie (W-09)', () => {
  it('Saisonstart sichert die Abschlussbilanz der Vorsaison (Summen; Monate nur beim Manager)', () => {
    const w = human60();
    const me = humanClub(w)!;
    const before = w.clubs.find((c) => c.id === me.id)!.finances;
    const after = beginSeasonFinances(w).clubs.find((c) => c.id === me.id)!.finances;
    expect(after.ledger).toEqual([]);
    const h = after.history.at(-1)!;
    const sum = (items: Record<string, number>) => Object.values(items).reduce((t, v) => t + v, 0);
    expect(sum(h.items)).toBeCloseTo(before.ledger.reduce((t, m) => t + sum(m.items), 0), 0);
    expect(h.balance).toBe(before.balance);
    expect(h.months?.length).toBe(before.ledger.length);
    const ai = beginSeasonFinances(w).clubs.find((c) => c.id !== me.id && c.finances.history.length)!;
    expect(ai.finances.history.at(-1)!.months).toBeUndefined();
  });
});

describe('Vorstand T-14 E3.43: monatlicher Zwischenstand und Neubewertung im Sommer', () => {
  it('Favorit weit hinter dem Ziel verliert Vertrauen über den Zwischenstand; der Sommer zieht halb zur Mitte', () => {
    const undo = (() => { const old = BOARD_T14.ON; BOARD_T14.ON = true; return () => { BOARD_T14.ON = old; }; })();
    try {
      let w: World = human60();
      const id = humanClub(w)!.id;
      w = { ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, seasonGoal: 'title' as const, boardConfidence: 65, boardSnap: 0 } : c)) };
      const month = monthKey(w.date);
      const a = closeMonth(w, month, (cid) => (cid === id ? 12 : null));
      const c1 = a.clubs.find((c) => c.id === id)!;
      expect(c1.boardSnap).toBeLessThan(-5);
      expect(c1.boardConfidence).toBeLessThan(65);
      // zweiter Monat: der Zwischenstand geht weiter zum Ziel, nur der Zuwachs zählt
      const b = closeMonth(a, month, (cid) => (cid === id ? 12 : null));
      const c2 = b.clubs.find((c) => c.id === id)!;
      expect(c2.boardSnap).toBeLessThan(c1.boardSnap);
      const s = boardNewSeason({ ...b, clubs: b.clubs.map((c) => (c.id === id ? { ...c, boardConfidence: 10 } : c)) });
      expect(s.clubs.find((c) => c.id === id)!.boardConfidence).toBe(35);
      expect(s.clubs.find((c) => c.id === id)!.boardSnap).toBe(0);
    } finally { undo(); }
  });
});

describe('Vorstand T-14 E3.43: Pleitenserie (A: im Zwischenstand, B: nur reguläre Niederlagen)', () => {
  it('reguläre Serie kostet Vertrauen und steht im Zwischenstand; eine Niederlage n. V. beendet die Serie', () => {
    const old = BOARD_T14.ON; BOARD_T14.ON = true;
    try {
      const base = aiSeason();
      const id = base.clubs.find((c) => c.matchplan)!.id;
      const games = fixturesOfClub(base, id).filter((f) => f.result).slice(-4);
      const lose = (w: World, decided: 'REG' | 'OT') => ({ ...w, competitions: w.competitions.map((comp) => ({ ...comp, fixtures: comp.fixtures.map((f) => {
        const i = games.findIndex((g) => g.id === f.id);
        if (i < 0) return f;
        const d = i === games.length - 1 ? decided : 'REG';
        return { ...f, result: { ...f.result!, decidedIn: d, score: (f.home === id ? [1, 2] : [2, 1]) as [number, number] } };
      }) })), clubs: w.clubs.map((c) => (c.id === id ? { ...c, boardConfidence: 50, boardSnap: 0 } : c)) });
      const reg = boardAfterGames(lose(base, 'REG'), [games[3]]).clubs.find((c) => c.id === id)!;
      expect(reg.boardConfidence).toBeLessThan(50);
      expect(reg.boardSnap).toBeCloseTo(reg.boardConfidence - 50, 5);
      const ot = boardAfterGames(lose(base, 'OT'), [games[3]]).clubs.find((c) => c.id === id)!;
      expect(ot.boardConfidence).toBe(50);
    } finally { BOARD_T14.ON = old; }
  });
});
