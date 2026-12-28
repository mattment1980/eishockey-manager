import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { NEWS_TOPIC, loadBudgetFor, planFloor, requestRoom, aiBackerMonth, backerOptions, beginSeasonFinances, restructureTargetPlanned, seasonEndDebt, expectedFrameNext, expectedIncome, nextSeasonOutlook, levelOfClub, marketValue, patronWealth, planClub, slotCost } from '@ehm/core';
import { aiSeason, startWorld, summer } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const set = (w: World, id: string, f: (c: Club) => Club): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? f(c) : c)) });

describe('K-22 Mäzen nach Bedarf (L21, L31)', () => {
  const w = startWorld(2026);
  const c = w.clubs.find((x) => x.profile === 'patron' && x.matchplan && levelOfClub(w, x.id) === 1 && planClub(set(w, x.id, (y) => ({ ...y, finances: { ...y.finances, balance: 0, ledger: [] } })), x.id, 3, w.season).money.backer > 0)!;
  const withMoney = (balance: number) => set(w, c.id, (x) => ({ ...x, finances: { ...x.finances, balance, ledger: [] } }));

  it('volles Konto: kein Zuschuss, und auf Bitten auch nichts', () => {
    const rich = withMoney(14_000_000);
    expect(planClub(rich, c.id, 3, w.season).money.backer).toBe(0);
    expect(backerOptions(rich, rich.clubs.find((x) => x.id === c.id)!).find((o) => o.action === 'patron')!.available).toBe(false);
  });
  it('je voller das Konto, desto weniger – nie mehr als sein Höchstbetrag', () => {
    const g = [0, 4_000_000, 8_000_000].map((b) => planClub(withMoney(b), c.id, 3, w.season).money.backer);
    expect(g).toEqual([...g].sort((a, b) => b - a));
    expect(g[0]).toBeGreaterThan(0);
  });
  it('überteuerte Verträge erhöhen den Zuschuss nicht (L24)', () => {
    // Gehälter weit über jedem „bis“: Zusätzlich fällt nur noch die Berufsgenossenschaft an (Betriebskosten, unter 3 % des Gehalts), nicht das Gehalt selbst
    const base = withMoney(0);
    const raise = (k: number): World => ({ ...base, players: base.players.map((p) => (p.contract?.clubId === c.id ? { ...p, contract: { ...p.contract, salary: Math.round(p.contract.salary * k) } } : p)) });
    const pay = base.players.reduce((s, p) => s + (p.contract?.clubId === c.id ? p.contract.salary : 0), 0);
    const [x, y] = [raise(3), raise(6)].map((v) => planClub(v, c.id, 3, w.season).money.backer);
    expect(y - x).toBeLessThanOrEqual(0.03 * 3 * pay);
  });
  langsam('zahlt nur bis eine Stufe unter dem Wunschziel und nur, wenn das Ziel sonst um zwei Stufen oder auf Klassenerhalt fiele', () => {
    const order = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
    let paid = 0, reached = 0;
    for (const x of w.clubs.filter((y) => y.matchplan && y.profile === 'patron')) for (const b of [-8_000_000, -2_000_000, 0, 2_000_000]) {
      const p = planClub(set(w, x.id, (y) => ({ ...y, finances: { ...y.finances, balance: b, ledger: [] } })), x.id, 3, w.season);
      if (!p.money.backer) continue;
      paid++;
      expect(p.wish).not.toBe('survival');
      expect(order.indexOf(p.goal)).toBeLessThanOrEqual(order.indexOf(p.wish));
      // Mit offener Lücke nennt der Plan das Ziel nach der wirklichen Stärke (L59) – das hat der Mäzen nicht bezahlt
      if (p.goal === p.wish && p.wish !== 'prePlayoffs' && slotCost(p.slots, 'from') <= p.players) reached++;
    }
    expect(paid).toBeGreaterThan(0);
    // Das Wunschziel selbst nur im Ausnahmefall, dass es nicht mehr kostet als die Stufe darunter
    expect(reached).toBeLessThan(paid / 2);
  });
  it('andere Vereinstypen bekommen keinen Zuschuss', () => {
    for (const x of w.clubs.filter((y) => y.matchplan && y.profile !== 'patron')) expect(x.plan!.money.backer).toBe(0);
  });
});

describe('K-22 Erfolg bei Sponsoren gegen das Saisonziel (L22)', () => {
  const w = startWorld(2026), c = w.clubs.find((x) => x.matchplan)!;
  const f = (...diffs: number[]) => marketValue(w, { ...c, goalRecord: diffs.map((diff, i) => ({ season: 2025 - i, diff })) }).success;
  it('Ziel erreicht = 1, darüber mehr, darunter weniger, gedeckelt', () => {
    expect(f()).toBe(1);
    expect(f(0, 0, 0)).toBe(1);
    expect(f(2)).toBeCloseTo(1.045, 5);
    expect(f(2, 2, 2)).toBeCloseTo(1.09, 5);
    // Gewichte 50, 30 und 20 %: Die jüngste Saison zählt am meisten
    expect(f(2, 0, 0)).toBeCloseTo(1.045, 5);
    expect(f(0, 0, 2)).toBeCloseTo(1.018, 5);
    expect(f(-1)).toBeLessThan(1);
    expect(f(9, 9, 9)).toBeCloseTo(1.18, 5);
  });
  it('die Saisonbilanz schreibt das Ergebnis fort; der Meister liegt immer über dem Ziel', () => {
    const before = aiSeason(), after = summer('phase1');
    const champion = before.competitions[0].champion!;
    const clubs = after.clubs.filter((x) => x.matchplan);
    expect(clubs.every((x) => x.goalRecord.length === 1 && x.goalRecord[0].season === before.season)).toBe(true);
    expect(clubs.find((x) => x.id === champion)!.goalRecord[0].diff).toBeGreaterThanOrEqual(1);
  });
});

describe('K-22 Sponsorenboni nach den Verträgen (L23)', () => {
  it('alter und neuer Vertrag derselben Fläche zählen im Sommer nicht doppelt', () => {
    let s = summer('phase1');
    const may = new Map(s.clubs.filter((x) => x.matchplan).map((c) => [c.id, expectedIncome(s, c, 'prePlayoffs').sponsors]));
    s = summer('phase2'); // Exit-Gespräche: neue Verträge unterschrieben
    for (const c of s.clubs.filter((x) => x.matchplan)) expect(expectedIncome(s, c, 'prePlayoffs').sponsors / may.get(c.id)!, c.name).toBeLessThan(1.35);
  });

  const w = startWorld(2026);
  it('plant nie mehr Boni, als in den Verträgen stehen; ein höheres Ziel plant nie weniger', () => {
    for (const c of w.clubs.filter((x) => x.matchplan)) {
      const max = c.sponsors.deals.reduce((t, d) => t + d.bonuses.reduce((a, b) => a + b.amount, 0), 0);
      const up = (['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'] as const).map((g) => expectedIncome(w, c, g).sponsorUpside);
      expect(Math.max(...up)).toBeLessThanOrEqual(max);
      expect(up).toEqual([...up].sort((a, b) => a - b));
    }
  });
});

describe('K-22 Mäzen gleicht ein Minus aus (L82, B-51, A-124)', () => {
  // Multimillionär in Liga 2 (Etatfaktor 1): Höchstbetrag 500.000 € × (0,75 + Stimmung 50 / 200) = 500.000 €
  const w0 = startWorld(2026), league = w0.leagues.find((l) => l.level === 2 && l.playable)!;
  const base = w0.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && c.leagueId === league.id && patronWealth(c) === 'multimillionaire')!;
  const at = (balance: number, mood = 50): World => ({ ...set(w0, base.id, (c) => ({ ...c, profile: 'patron', backer: { ...c.backer, mood, gone: false, grant: 0, relief: undefined }, finances: { ...c.finances, balance, ledger: [], carry: 0 } })),
    leagues: w0.leagues.map((l) => (l.id === league.id ? { ...l, budgetFactor: 1 } : l)) });
  const own = (w: World) => w.clubs.find((c) => c.id === base.id)!;
  const subsidy = (c: Club) => c.finances.ledger.reduce((t, m) => t + (m.items.subsidy ?? 0), 0);

  it('zahlt auf einmal, was bis 0 fehlt; das kostet Stimmung: 3 und 9 × Anteil am Höchstbetrag', () => {
    const c = own(beginSeasonFinances(at(-250_000)));
    expect(c.finances.balance).toBe(0);
    expect(subsidy(c)).toBe(250_000);
    expect(c.backer.mood).toBe(43); // 50 − 3 − 9 × 0,5 = 42,5, gerundet
    // Der Verein spart trotzdem 34 % von 250.000 selbst, das Konto soll am Saisonende dort stehen
    expect(c.plan!.money.carry).toBe(85_000);
    expect(c.lead!.path).toBe(85_000);
  });
  it('höchstens seinen Höchstbetrag, dann bleibt für das Ziel nichts; getilgt wird vom ganzen Minus', () => {
    const c = own(beginSeasonFinances(at(-800_000)));
    expect(c.finances.balance).toBe(-300_000);
    expect(c.backer.mood).toBe(38);
    expect(c.backer.grant).toBe(0);
    expect(c.plan!.money.carry).toBe(272_000); // 34 % von 800.000
    expect(c.lead!.path).toBe(-28_000);
  });
  it('steigt durch den Ausgleich nicht mitten in der Saison aus und zahlt beim nächsten Plan nicht noch einmal', () => {
    const w = beginSeasonFinances(at(-250_000, 22)), c = own(w), again = planClub(w, base.id, 3, w.season);
    expect(c.backer.mood).toBeLessThan(20);
    expect(c.backer.gone).toBe(false);
    expect(again.money.carry).toBe(85_000);
    expect(again.money.backer).toBe(c.plan!.money.backer);
  });
  langsam('Konto im Plus oder kein Mäzen: nichts passiert', () => {
    expect(own(beginSeasonFinances(at(100_000))).backer).toMatchObject({ mood: 50 });
    const c = own(beginSeasonFinances(set(at(-250_000), base.id, (x) => ({ ...x, profile: 'corporate' }))));
    expect([c.finances.balance, subsidy(c)]).toEqual([-250_000, 0]);
  });
  it('Vorschau und Sanierungsprüfung rechnen mit dem geplanten Zuschuss und dem Ausgleich, nicht mit dem Höchstbetrag', () => {
    const plan = (backer: number) => (w: World) => set(w, base.id, (c) => ({ ...c, plan: { ...c.plan!, season: w.season + 1, money: { ...c.plan!.money, backer } } }));
    const w = plan(100_000)(at(-1_000_000)), zero = plan(0)(at(-1_000_000));
    expect(expectedIncome(w, own(w)).backer).toBe(100_000);
    // Zuschuss 100.000 und Ausgleich 400.000 oder nur Ausgleich 500.000: zusammen immer der Höchstbetrag
    expect(nextSeasonOutlook(w, own(w), 0)).toBeCloseTo(nextSeasonOutlook(zero, own(zero), 0), 0);
    // Die Vorschau auf den Rahmen tilgt vom ganzen Minus, ob der Mäzen hilft oder nicht (A-124)
    const none = set(zero, base.id, (c) => ({ ...c, backer: { ...c.backer, gone: true } }));
    expect(expectedFrameNext(zero, own(zero), -900_000)).toBeCloseTo(expectedFrameNext(none, own(none), -900_000), 0);
  });
  it('Bücher am 1. August: Etatkürzung vom Minus vor dem Ausgleich, mit Meldung an den Manager', () => {
    const w = seasonEndDebt(set(at(-250_000), base.id, (c) => ({ ...c, controller: { type: 'human', managerName: 'Test' } as Club['controller'] })), w0.season);
    expect(own(w).finances.carry).toBe(90_000); // 85.000 auf 10.000 gerundet
    const text = w.market.news.filter((n) => n.mine).map((n) => n.text).join(' ');
    expect(w.market.news.filter((n) => n.mine && n.topic === 'backer.relief')).toHaveLength(2); // Ausgleich und Etatkürzung stehen zusammen im Fenster
    expect(NEWS_TOPIC['backer.relief'].popup).toBe(true);
    expect(text).toContain('Der Mäzen gleicht das Minus auf dem Konto aus');
    expect(text).toContain('trotzdem');
    expect(text).not.toContain('Saisonabschluss im Minus');
  });
  it('die gesparte Rate ist in der Saison nicht frei; ohne Minus und ohne Mäzen ändert sich nichts (E1)', () => {
    const lead = own(beginSeasonFinances(at(-250_000))).lead!;
    expect(planFloor({ ...lead, lower: 0 })).toBe(85_000);
    expect(planFloor({ ...lead, lower: 200_000 })).toBe(200_000);
    expect(planFloor({ ...lead, lower: 50_000, path: null })).toBe(50_000);
    expect(planFloor({ ...lead, lower: 0, path: -165_000 })).toBe(0); // Verein, der allein tilgt
    const c = { ...own(at(0)), lead: { ...lead, stage: 0, lower: 0 } };
    expect(requestRoom(c, 100_000)).toBe(15_000);
    expect(loadBudgetFor({ ...c, seasonGoal: 'title', lead: { ...c.lead, planEnd: 85_000 } }).cost).toBe(0);
    expect(loadBudgetFor({ ...c, seasonGoal: 'title', lead: { ...c.lead, path: null, planEnd: 85_000 } }).cost).toBeGreaterThan(0);
  });
  it('Sanierungsziel: Schulden sind nur, was der Mäzen nicht ausgleicht (E2)', () => {
    const plan = (w: World) => set(w, base.id, (c) => ({ ...c, plan: { ...c.plan!, season: w.season + 1, money: { ...c.plan!.money, backer: 0 } } }));
    const [covered, even] = [plan(at(-250_000)), plan(at(0))];
    expect(restructureTargetPlanned(covered, own(covered))).toBeCloseTo(restructureTargetPlanned(even, own(even)), 0);
  });
});

describe('K-22 KI bittet den Mäzen nur, soweit er bleibt (A-125)', () => {
  // Multimillionär in Liga 2 (Etatfaktor 1): Obergrenze 350.000 €, je Bitte die Hälfte × (0,5 + Stimmung / 100)
  const w0 = startWorld(2026), league = w0.leagues.find((l) => l.level === 2 && l.playable)!;
  const base = w0.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && c.leagueId === league.id && patronWealth(c) === 'multimillionaire')!;
  const month = (mood: number, balance = -5_000_000) => {
    const w = { ...set(w0, base.id, (c) => ({ ...c, profile: 'patron', backer: { ...c.backer, mood, gone: false, grant: 0, asks: [], relief: undefined }, finances: { ...c.finances, balance, ledger: [] }, lead: { ...c.lead!, stage: 2 } })), leagues: w0.leagues.map((l) => (l.id === league.id ? { ...l, budgetFactor: 1 } : l)) };
    const c = aiBackerMonth(w).clubs.find((x) => x.id === base.id)!;
    return { mood: c.backer.mood, gone: c.backer.gone, got: c.finances.balance - balance };
  };
  it('gute Stimmung: voller Betrag wie bisher', () => {
    expect(month(50)).toEqual({ mood: 38, gone: false, got: 180_000 }); // 350.000 × 0,5 × 1,0 = 175.000, gerundet; 50 − 3 − 9
  });
  it('knappe Stimmung: kleinerer Betrag, der Mäzen bleibt', () => {
    // Schwelle 350.000 × 0,5 × 0,76 = 133.000 → 130.000; 26 − 3 − 9 × a / 130.000 ≥ 20 → a ≤ 43.333
    expect(month(26)).toEqual({ mood: 20, gone: false, got: 40_000 });
  });
  it('passt auch der kleinste Betrag nicht: keine Bitte, keine Stimmung verloren', () => {
    expect(month(23)).toEqual({ mood: 23, gone: false, got: 0 });
  });
  it('fehlt weniger, bittet er nur um das Nötige', () => {
    expect(month(50, -30_000).got).toBe(40_000);
  });
});
