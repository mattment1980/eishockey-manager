/** P-06 Wirtschaft auf realen Daten: Umsatz als Maßstab, Mäzen mit Vermögen und Schwelle, Sanierungsfall, Jugend-Mindestbetrag */
import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { askWaiver, reserveOf, budgetOverview, revenueOf, patronWealth, patronLimits, askBacker, backerOptions, openRestructuring, youthMinimum, youthBelowMinimum, academyCost, CONFIG, isHuman, offseasonPhase, nextSeasonContract, signedFor } from '@ehm/core';
import { human60, humanSeason } from '../fixtures.ts';
import { advanceOffseason } from '@ehm/data';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const B = CONFIG.BACKER;
const set = (w: World, id: string, f: (c: Club) => Club): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? f(c) : c)) });

describe('P-06: Umsatz statt Etat', () => {
  const w = human60();
  const c = w.clubs.find(isHuman)!;
  it('Umsatz = positive Posten der letzten Abschlussbilanz ohne Zuschüsse; ohne Bilanz die geplanten Einnahmen', () => {
    const noHist = { ...c, finances: { ...c.finances, history: [], incomePlan: 4_000_000 } };
    expect(revenueOf(noHist)).toBe(4_000_000);
    const h = { ...(c.finances.history?.[0] ?? { season: w.season - 1, budget: 0, salaryBudget: 0, balance: 0, items: {} }), items: { tickets: 3_000_000, sponsors: 2_000_000, subsidy: 900_000, salaries: -4_000_000 } };
    expect(revenueOf({ ...c, finances: { ...c.finances, history: [h as never] } })).toBe(5_000_000);
  });
});

describe('P-06: Mäzen mit Vermögen, Schwelle und Jahresbudget', () => {
  // K-22 L21: Auf Bitten zahlt er nur, wenn das Konto nicht über dem Polster liegt
  const h = human60(), hid = h.clubs.find(isHuman)!.id;
  const w0 = set(h, hid, (c) => ({ ...c, finances: { ...c.finances, balance: 0 } }));
  const me = w0.clubs.find(isHuman)!;
  const w = set(w0, me.id, (c) => ({ ...c, profile: 'patron', backer: { ...c.backer, gone: false, mood: 60, asks: [] } }));
  it('alle drei Vermögensstufen kommen vor', () => {
    const seen = new Set(Array.from({ length: 200 }, (_, i) => patronWealth({ ...me, id: `x${i}` })));
    expect([...seen].sort()).toEqual(Object.keys(B.WEALTH).sort());
  });
  it('Bitte unter der Schwelle: Geld kommt, etwas Stimmung geht; zweite Bitte im selben Monat nicht möglich', () => {
    const lim = patronLimits(w, w.clubs.find((c) => c.id === me.id)!);
    expect(lim.free).toBeGreaterThan(0);
    const amount = Math.floor(lim.free / 20_000) * 10_000;
    const r = askBacker(w, me.id, 'patron', amount);
    expect(r.ok).toBe(true);
    const after = r.world.clubs.find((c) => c.id === me.id)!;
    expect(after.finances.balance).toBe(me.finances.balance + amount);
    expect(after.backer.mood).toBeLessThan(60);
    expect(after.backer.mood).toBeGreaterThan(60 - B.PATRON_ASK_REFUSE);
    expect(backerOptions(r.world, after).find((o) => o.action === 'patron')!.available).toBe(false);
  });
  it('Bitte über der Schwelle: nichts, Mäzen verärgert', () => {
    const lim = patronLimits(w, w.clubs.find((c) => c.id === me.id)!);
    const r = askBacker(w, me.id, 'patron', lim.free + 50_000);
    expect(r.ok).toBe(false);
    const after = r.world.clubs.find((c) => c.id === me.id)!;
    expect(after.finances.balance).toBe(me.finances.balance);
    expect(after.backer.mood).toBe(60 - B.PATRON_ASK_REFUSE);
  });
});

describe('P-06: Sanierungsfall nur bei Minus und negativer Aussicht', () => {
  const w0 = human60();
  const me = w0.clubs.find(isHuman)!;
  const minus = set(w0, me.id, (c) => ({ ...c, finances: { ...c.finances, balance: -2_000_000 } }));
  const target = (c: World['clubs'][number]) => c.finances.salaryBudget * 0.8;
  it('Minus allein reicht nicht, wenn sich der Verein in der neuen Saison erholt', () => {
    const w = openRestructuring(minus, w0.season + 1, () => false, target);
    expect(w.clubs.find((c) => c.id === me.id)!.finances.restructuring).toBeFalsy();
  });
  it('Minus und negative Aussicht: Sanierungsfall', () => {
    const w = openRestructuring(minus, w0.season + 1, () => true, target);
    expect(w.clubs.find((c) => c.id === me.id)!.finances.restructuring?.season).toBe(w0.season + 1);
  });
  it('Kontostand im Plus: nie Sanierungsfall', () => {
    const plus = set(w0, me.id, (c) => ({ ...c, finances: { ...c.finances, balance: 100_000 } }));
    expect(openRestructuring(plus, w0.season + 1, () => true, target).clubs.find((c) => c.id === me.id)!.finances.restructuring).toBeFalsy();
  });
});

describe('P-06: Mindestbetrag Jugend am Umsatz', () => {
  const w = human60();
  const me = w.clubs.find(isHuman)!;
  it('ohne Mannschaften und Übungsleiter liegt die Akademie unter dem Mindestbetrag', () => {
    expect(youthMinimum(me)).toBeGreaterThan(0);
    const bare: Club = { ...me, academy: { ...me.academy, helpers: 0, tiers: { u17: 0, u20: 0 } as never } };
    expect(academyCost(bare, w.season).total).toBeLessThan(academyCost(me, w.season).total + 1);
    expect(youthBelowMinimum(bare, w.season)).toBe(academyCost(bare, w.season).total < youthMinimum(bare));
  });
});

describe('A-25: GuV nach Kostenarten (Ist, Plan, Vorjahr)', () => {
  const w = human60();
  const me = w.clubs.find(isHuman)!;
  const ov = budgetOverview(w, me.id);
  const row = (cat: string) => ov.rows.find((r) => r.cat === cat)!;
  it('Staff, Gehälter, Sponsoren und Nachwuchs sind aufgeteilt; Teile ergeben die Summe (Ist und Plan)', () => {
    for (const cat of ['staff', 'salaries', 'sponsors', 'youth', 'social']) {
      const r = row(cat);
      expect(r.parts.length, cat).toBeGreaterThan(1);
      expect(Math.abs(r.parts.reduce((t, p) => t + p.actual, 0) - r.actual), cat).toBeLessThan(2500);
      expect(Math.abs(r.parts.reduce((t, p) => t + (p.plan ?? 0), 0) - r.plan), cat).toBeLessThan(1000 * r.parts.length);
    }
    expect(row('staff').parts.some((p) => p.key.startsWith('physio:') || p.key.startsWith('headCoach:'))).toBe(true);
  });
  it('KI-Vereine buchen dieselben Kostenarten; Tickets und Catering nach Platzkategorie, Teile ergeben die Summe', () => {
    for (const c of [me, w.clubs.find((x) => !isHuman(x) && x.matchplan)!]) {
      const keys = new Set(c.finances.ledger.flatMap((m) => Object.keys(m.details?.tickets ?? {})));
      for (const k of ['standing', 'seated', 'business']) expect(keys.has(k), k).toBe(true);
      for (const m of c.finances.ledger) for (const cat of ['tickets', 'playoffs', 'catering', 'salaries', 'sponsors', 'staff']) {
        const d = m.details?.[cat];
        if (d) expect(Math.abs(Object.values(d).reduce((t, v) => t + v, 0) - m.items[cat]), `${m.month} ${cat}`).toBeLessThan(5);
      }
    }
  });
});

describe('A-25: Vorjahr je Kostenart', () => {
  langsam('die Abschlussbilanz speichert die Kostenarten, die neue Saison zeigt sie als Vorjahr', () => {
    let w = humanSeason();
    const id = w.clubs.find(isHuman)!.id;
    while (offseasonPhase(w) !== null) w = advanceOffseason(w);
    const me = w.clubs.find((c) => c.id === id)!;
    const h = me.finances.history.at(-1)!;
    expect(Object.keys(h.details ?? {})).toContain('staff');
    // Monatsbuch auch bei KI-Vereinen; Dauerkarten je Platzkategorie im Monatsbuch der neuen Saison
    const ai = w.clubs.find((c) => !isHuman(c) && c.matchplan && c.finances.history.length)!;
    expect(ai.finances.history.at(-1)!.months!.length).toBeGreaterThan(8);
    const sold = ai.finances.ledger.map((m) => m.details?.tickets ?? {}).reduce((t, d) => ({ ...t, ...d }), {});
    expect(sold.seasonStanding).toBeGreaterThan(0);
    expect(sold.seasonSeated).toBeGreaterThan(0);
    const staff = budgetOverview(w, id).rows.find((r) => r.cat === 'staff')!;
    expect(staff.prev).toBe(h.items.staff);
    expect(staff.parts.some((p) => p.prev)).toBe(true);
  });
});

describe('P-08: Reserve und Sanierung während der Saison', () => {
  it('Gehaltsverzicht: Zustimmende verzichten bis Saisonende, einmal je Saison; Reserve am Umsatz', () => {
    const w = human60();
    const club = w.clubs.find((c) => c.matchplan && c.controller.type === 'ai')!;
    expect(reserveOf(club)).toBeCloseTo(revenueOf(club) * CONFIG.AI_MONEY.RESERVE[club.profile], 0);
    const before = new Map(w.players.filter((p) => p.contract?.clubId === club.id).map((p) => [p.id, p.contract!.salary]));
    const r = askWaiver(w, club.id);
    const after = r.world.players.filter((p) => p.contract?.clubId === club.id);
    const cut = after.filter((p) => p.contract!.waiver);
    expect(cut.length).toBeGreaterThan(0);
    for (const p of cut) expect(p.contract!.salary + p.contract!.waiver!.amount).toBe(before.get(p.id));
    expect(askWaiver(r.world, club.id).error).toBeTruthy();
  });
  it('der Plan der nächsten Saison rechnet mit dem vollen Gehalt, die laufende mit dem gekürzten – KI und Manager (B-48)', () => {
    const w0 = human60(), S = w0.season;
    for (const type of ['ai', 'human']) {
      const id = w0.clubs.find((c) => c.matchplan && c.controller.type === type)!.id, p = w0.players.find((x) => x.contract?.clubId === id && !x.youth && !x.loan)!;
      const w = { ...w0, players: w0.players.map((x) => (x.id === p.id ? { ...x, nextContract: null, contract: { ...x.contract!, salary: 37_000, waiver: { season: S, amount: 6_500 }, untilSeason: S + 1, bonus: { perPoint: 0, playoffs: 0 }, clauses: { ...x.contract!.clauses, league: null } } } : x)) };
      const pay = (season: number) => signedFor(w, id, season).find((x) => x.p.id === p.id)!.salary;
      expect([pay(S), pay(S + 1)], type).toEqual([37_000, 43_500]);
      expect(nextSeasonContract(w, w.players.find((x) => x.id === p.id)!)!.waiver, type).toBeUndefined();
    }
  });
});
