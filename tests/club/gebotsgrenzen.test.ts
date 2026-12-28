/** K-22: Was ein Verein höchstens bietet – gestellter Fall mit einem fast fertigen Kader und einem einzigen freien Spieler (Test-Check, Prüfbericht 5) */
import { describe, expect, it } from 'vitest';
import type { Club, Offer, Player, World } from '@ehm/schema';
import { finalBids, levelOfClub, overall, planRound, posGroup, reviewOffers, standardTerms } from '@ehm/core';
import { startWorld } from '../fixtures.ts';

const base = startWorld(2026), s = base.season, date = `${s + 1}-06-07`;
const ai = base.clubs.filter((c) => c.matchplan && levelOfClub(base, c.id) === 1 && c.lead && !c.lead.stage);
const X = ai.find((c) => c.profile === 'corporate' || c.profile === 'tradition')!.id, RIVAL = ai.find((c) => c.id !== X)!.id;
const german = base.players.filter((p) => p.contract && !p.youth && p.nationalities[0] === 'DE' && Number(p.birthDate.slice(0, 4)) === Math.min(s - 24, Math.max(s - 28, Number(p.birthDate.slice(0, 4)))));
/** Deutscher zwischen 24 und 28, dessen Stärke am nächsten an `q` liegt */
const like = (g: 'F' | 'D' | 'G', q: number): Player => german.filter((p) => posGroup(p.position) === g).sort((a, b) => Math.abs(overall(a) / 10 - q) - Math.abs(overall(b) / 10 - q))[0];

/**
 * Montag im Juni: X hat Verträge für alle Plätze bis auf die in `gaps`, je `pay` € (sonst 5.000); frei sind nur die Spieler in `free` (Gruppe, Stärke).
 * Alle anderen Spieler der Welt sind für die nächsten Jahre vergeben. `budget` und `oneYear` = Spielerbudget und Einjahresgeld
 */
type Setup = Parameters<typeof stage>[0];
function stage(o: { own: number; gaps: Partial<Record<'F' | 'D' | 'G', number>>; free: ['F' | 'D' | 'G', number][]; budget: number; pay?: number; oneYear?: number; strength?: number }) {
  const size = { F: 14, D: 9, G: 2 }, own: Player[] = [];
  for (const g of ['F', 'D', 'G'] as const) {
    const t = like(g, o.own);
    for (let i = 0; i < size[g] - (o.gaps[g] ?? 0); i++) own.push({ ...t, id: `own-${g}${i}`, nextContract: null, loan: undefined, contract: { ...t.contract!, clubId: X, salary: o.pay ?? 5_000, untilSeason: s + 1, fromSeason: s, perks: { housing: 0, car: 0, flights: 0, family: 0, extras: 0 }, bonus: { perPoint: 0, playoffs: 0 }, clauses: { ...t.contract!.clauses, exit: false, relegation: false, league: null } } });
  }
  const free = o.free.map(([g, q], i): Player => ({ ...like(g, q), id: `free-${i}`, contract: null, nextContract: null, loan: undefined }));
  const rest = base.players.filter((p) => p.contract?.clubId !== X && (p.contract || p.youth)).map((p) => (p.contract && !p.youth ? { ...p, nextContract: null, contract: { ...p.contract, untilSeason: s + 3 } } : p));
  const clubs = base.clubs.map((c): Club => (c.id !== X ? c : { ...c,
    lead: { ...c.lead!, stage: 0, guide: { ...c.lead!.guide, pay: 0, hedge: 0 } },
    plan: { ...c.plan!, season: s + 1, phase: 3, players: o.budget, oneYear: o.oneYear ?? 0, strength: o.strength ?? 12, need: undefined, swaps: [], severance: 0, goal: 'quarterfinal' } }));
  const w: World = { ...base, date, players: [...rest, ...own, ...free], clubs, market: { ...base.market, offers: [], finals: {}, decideBy: {}, blocked: [] } };
  return { w, free, price: (i = 0) => standardTerms(w, free[i], w.clubs.find((c) => c.id === X)!, 1).salary };
}
const offers = (w: World) => w.market.offers.filter((x) => x.clubId === X && x.status === 'open');
const offer = (w: World, p: Player, clubId: string, salary: number, years: number): Offer => ({ id: `${clubId}-${p.id}`, playerId: p.id, clubId, forSeason: s + 1, date, status: 'open', raises: 0, terms: { ...standardTerms(w, p, w.clubs.find((c) => c.id === clubId)!, 1), salary, years } }) as Offer;

describe('K-22 Grenzen eines Gebots (L13, L47)', () => {
  /** wie `stage`, das Budget als Rechnung mit den üblichen Gehältern der freien Spieler */
  const setup = (o: Omit<Setup, 'budget'>, budget: (price: number[]) => Partial<Setup> & { budget: number }) => { const t = stage({ ...o, budget: 1 }); return stage({ ...o, ...budget(o.free.map((_, i) => t.price(i))) }); };
  const bids = (t: ReturnType<typeof stage>) => offers(planRound(t.w, X, s + 1));

  it('Ergänzungsspieler, der die Mannschaft nicht stärker macht: kein Gebot über dem „bis“ des Platzes, auch mit 20 Mio. übrig', () => {
    const t = stage({ own: 14, gaps: { F: 1 }, free: [['F', 12]], budget: 20_000_000 });
    // Platz der vierten Reihe: „bis“ unter 100.000, der Spieler kostet mehr
    expect(t.price()).toBeGreaterThan(150_000);
    expect(bids(t)).toEqual([]);
  });

  it('bietet ein anderer Verein das Zehnfache, steigt er aus, statt mitzugehen', () => {
    const t = stage({ own: 14, gaps: { F: 1 }, free: [['F', 12]], budget: 200_000_000 }), pay = t.price();
    const at = { ...t.w, market: { ...t.w.market, offers: [offer(t.w, t.free[0], X, pay, 1), offer(t.w, t.free[0], RIVAL, 10 * pay, 1)] } };
    expect(offers(planRound(at, X, s + 1))).toEqual([]);
  });

  it('kein Vertrag über 20 % des Spielerbudgets, auch nicht für den Star, der fehlt', () => {
    const star: Omit<Setup, 'budget'> = { own: 11, gaps: { F: 1 }, free: [['F', 14]] };
    expect(bids(setup(star, ([p]) => ({ budget: 4 * p })))).toEqual([]);
    expect(bids(setup(star, ([p]) => ({ budget: 6 * p })))).toHaveLength(1);
  });

  it('zwei Stars fehlen, das Geld reicht nur für einen: Kein Gebot nimmt dem anderen Platz sein „von“', () => {
    const two: Omit<Setup, 'budget'> = { own: 11, gaps: { F: 1, D: 1 }, free: [['F', 14], ['D', 14]], strength: 18 };
    // 23 Verträge binden 4 Mio.; übrig sind 90 % bzw. 100 % dessen, was beide Stars zusammen kosten
    const left = (k: number) => setup(two, ([f, d]) => ({ pay: 4_000_000 / 23, budget: 4_000_000 + k * (f + d) }));
    expect(bids(left(0.9))).toEqual([]);
    expect(bids(left(1.01))).toHaveLength(2);
  });

  it('Geld für ein Jahr trägt nur einen Einjahresvertrag, beim ersten und beim letzten Gebot', () => {
    const one: Omit<Setup, 'budget'> = { own: 11, gaps: { F: 1 }, free: [['F', 13]] };
    const first = (share: number) => bids(setup(one, ([p]) => ({ budget: 8 * p, oneYear: share * 8 * p }))).map((x) => x.terms.years);
    expect(first(0)).toEqual([2]);
    expect(first(1)).toEqual([1]);
    // Letzte Runde: Das dauerhafte Geld deckt genau das laufende Gebot, der Aufschlag kommt aus dem Einjahresgeld
    const last = (tight: boolean) => {
      const { w, free, price } = setup(one, ([p]) => ({ budget: 8 * p, oneYear: tight ? 7 * p : 0 })), pay = price(), id = free[0].id;
      const at: World = { ...w, market: { ...w.market, offers: [offer(w, free[0], X, pay, 2), offer(w, free[0], RIVAL, Math.round(1.1 * pay), 2)], finals: { [id]: { clubs: [X, RIVAL], bids: {} } as never } } };
      const bid = finalBids(at, [id]).market.finals[id].bids[X]!;
      expect(bid.salary).toBeGreaterThan(pay);
      return bid.years;
    };
    expect(last(false)).toBe(2);
    expect(last(true)).toBe(1);
  });
});

describe('K-22 Mindestbesetzung (L38)', () => {
  const at = (w: World, date: string, stage: 0 | 1, phase: 1 | 2 | 3): World => ({ ...w, date, clubs: w.clubs.map((c) => (c.id === X ? { ...c, lead: { ...c.lead!, stage }, plan: { ...c.plan!, phase } } : c)) });
  const count = (w: World) => offers(planRound(w, X, s + 1)).length;

  it('neuer Plan nach dem Abstieg: Gebote ohne Platz oder über dem Höchstgebot zieht er zurück, passende bleiben (Matthias 26.12.2026)', () => {
    const t = stage({ own: 9, gaps: { F: 2 }, free: [['F', 9.5], ['F', 13.5], ['D', 9.5]], budget: 600_000, strength: 9.5 }), [fit, star, back] = t.free;
    const at = (list: Offer[], finals: World['market']['finals'] = {}): World => ({ ...t.w, market: { ...t.w.market, offers: list, finals } }), left = (w: World) => offers(reviewOffers(w, s + 1)).map((o) => o.playerId);
    const ok = offer(t.w, fit, X, t.price(0), 1), old = offer(t.w, star, X, 290_000, 1), full = offer(t.w, back, X, 20_000, 1);
    expect(left(at([ok]))).toEqual([fit.id]);
    // der Star aus der Zeit vor dem Abstieg: 290.000 € bei höchstens 120.000 € je Vertrag (20 % von 600.000 €); der Verteidiger: alle neun Plätze sind besetzt
    expect(left(at([ok, old, full]))).toEqual([fit.id]);
    // Der Manager entscheidet selbst; Gebote für die laufende Saison bleiben
    const human = { ...at([old]), clubs: t.w.clubs.map((c) => (c.id === X ? { ...c, controller: { type: 'human', name: 'Test' } as Club['controller'] } : c)) };
    expect(left(human)).toEqual([star.id]);
    expect(left(at([{ ...old, forSeason: s }]))).toEqual([star.id]);
    // in der letzten Runde steigt er aus
    const last = reviewOffers(at([old], { [star.id]: { from: date, clubs: [X], bids: {} } }), s + 1);
    expect(last.market.finals[star.id].bids[X]).toBeNull();
  });

  it('Sparstufe 1: Der Verein füllt nur bis 13 Stürmer, nicht bis 14', () => {
    // 12 Stürmer unter Vertrag, zwei Plätze offen, drei passende Spieler frei, Geld ist genug da
    const { w } = stage({ own: 12, gaps: { F: 2 }, free: [['F', 12], ['F', 12], ['F', 12]], budget: 20_000_000 });
    expect(count(at(w, date, 0, 3))).toBe(2);
    expect(count(at(w, date, 1, 3))).toBe(1);
  });

  it('Lücke unter der Mindestbesetzung: Im Juni wartet der Verein auf einen passenden Spieler, ab 1. Juli nimmt er, wen er bekommt', () => {
    // 11 Stürmer unter Vertrag. Passende Spieler gibt es, sie kosten aber mehr als 20 % des Budgets; bezahlbar sind nur viel schwächere
    const o: Omit<Setup, 'budget'> = { own: 12, gaps: { F: 3 }, free: [['F', 15], ['F', 15], ['F', 15], ['F', 8], ['F', 8], ['F', 8]] };
    const { w } = stage({ ...o, budget: 4 * stage({ ...o, budget: 1 }).price() });
    expect(count(at(w, `${s + 1}-06-28`, 0, 2))).toBe(0);
    // bis 13 Stürmer, dann ist die Mindestbesetzung erreicht
    expect(count(at(w, `${s + 1}-07-05`, 0, 2))).toBe(2);
  });
});
