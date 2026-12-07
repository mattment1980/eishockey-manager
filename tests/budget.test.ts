/** Saisonkalkulation und Folgen von Schulden (V1.1) */
import { describe, it, expect } from 'vitest';
import { seasonCalc, setSeasonPlan, budgetOverview, closeMonth, seasonEndDebt, creditLine, checkLimits, humanClub, DEFAULT_ASSUMPTIONS, monthKey, openRestructuring, restructureStatus, terminationCandidates, offerTermination, restructureFailures, fansOf, fanLoyalty, fansChange, loyaltyAfterSeason, renewalFactor, sponsorRelegation, sponsorWork, hireStaff, marketValue, expectedIncome, askBacker, beginSeasonFinances , DEBT, payrollOf } from '@ehm/core';
import { BUDGET_PLAN } from '../packages/core/src/config/economy.ts';
import { leagueAssignment, generateWorld } from '@ehm/data';
import type { World } from '@ehm/schema';
import { human60, aiSeason } from './fixtures.ts';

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
    expect(terminationCandidates(w, me.id)).toHaveLength(0);
    expect(accepted).toBeGreaterThan(0);
    expect(restructureStatus(w, me.id)!.payroll).toBeLessThan(st.payroll);
    // Ziel künstlich unerreichbar: gilt als gescheitert
    const hard = { ...w, clubs: w.clubs.map((c) => (c.id === me.id ? { ...c, finances: { ...c.finances, restructuring: { ...c.finances.restructuring!, target: 0 } } } : c)) };
    expect(restructureFailures(hard, w.season + 1)).toContain(me.id);
  });

  it('Zwangsabstieg: eine Liga tiefer, Nachrücker aus der Liga darunter', () => {
    const full = generateWorld(2026);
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

describe('Überschuss in den Folge-Etat (W-07)', () => {
  it('Kontostand über der Reserve erhöht den Etat anteilig, ein leeres Buch (Weltaufbau) nicht', () => {
    const w = aiSeason();
    const c = w.clubs.find((x) => x.matchplan && x.finances.ledger.length)!;
    // Rahmen voll genutzt (P-08: sonst bleibt das Polster über der Obergrenze für Halle und Nachwuchs)
    const pr = payrollOf(w, c.id), used = pr.players + pr.perks + pr.staff;
    const at = (balance: number, ledger = c.finances.ledger, frame = used) => beginSeasonFinances({ ...w, clubs: w.clubs.map((x) => (x.id === c.id ? { ...x, finances: { ...x.finances, balance, carry: 0, ledger, salaryBudget: frame } } : x)) }).clubs.find((x) => x.id === c.id)!.finances.budget;
    // ungenutzter Rahmen: das Polster über der Obergrenze bleibt auf dem Konto
    expect(at(8_000_000, c.finances.ledger, used * 2)).toBe(at(5_000_000, c.finances.ledger, used * 2));
    // beide Stände über der Obergrenze des Polsters (P-08): das Mehr fließt ganz in den Etat
    const base = at(5_000_000);
    const rich = at(8_000_000);
    expect(rich - base).toBeGreaterThan(3_000_000 * 0.95);
    expect(rich - base).toBeLessThanOrEqual(3_000_000 + 10_000);
    // zwischen Reserve und Obergrenze: nur der Anteil SURPLUS_SHARE
    const inc = expectedIncome(w, c).total;
    // (beide zwischen Reserve und Obergrenze, im selben Band des Zielergebnisses)
    const lo = at(Math.round(inc * 0.16)), hi = at(Math.round(inc * 0.19));
    expect(hi - lo).toBeGreaterThan(inc * 0.03 * BUDGET_PLAN.SURPLUS_SHARE * 0.6);
    expect(hi - lo).toBeLessThan(inc * 0.03 * BUDGET_PLAN.SURPLUS_SHARE * 1.4 + 20_000);
    expect(at(8_000_000, [])).toBe(at(5_000_000, []));
  });

  it('Dünnes Polster (W-10): Kontostand unter der Puffergrenze → vorsichtiger Etat', () => {
    const w = aiSeason();
    const c = w.clubs.find((x) => x.matchplan && x.finances.ledger.length)!;
    const at = (balance: number) => beginSeasonFinances({ ...w, clubs: w.clubs.map((x) => (x.id === c.id ? { ...x, finances: { ...x.finances, balance, carry: 0, ledger: [] } } : x)) }).clubs.find((x) => x.id === c.id)!.finances.budget;
    const thin = at(0), solid = at(5_000_000);
    expect(solid).toBeGreaterThan(thin);
    expect((solid - thin) / solid).toBeCloseTo(BUDGET_PLAN.RESERVE_TARGET - BUDGET_PLAN.TARGET, 1);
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
