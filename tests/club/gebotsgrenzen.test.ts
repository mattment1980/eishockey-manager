/** K-22: Was ein Verein höchstens bietet – gestellter Fall mit einem fast fertigen Kader und einem einzigen freien Spieler (Test-Check, Prüfbericht 5) */
import { describe, expect, it } from 'vitest';
import type { Club, Offer, Player, World } from '@ehm/schema';
import { CONFIG, finalBids, levelOfClub, marketPrice, overall, planRound, reviewOffers, roomPay, standardTerms, tendency } from '@ehm/core';
import { startWorld } from '../fixtures.ts';

const base = startWorld(2026), s = base.season, date = `${s + 1}-06-07`;
const ai = base.clubs.filter((c) => c.matchplan && levelOfClub(base, c.id) === 1 && c.lead && !c.lead.stage);
const X = ai.find((c) => c.profile === 'corporate' || c.profile === 'tradition')!.id, RIVAL = ai.find((c) => c.id !== X)!.id;
const german = base.players.filter((p) => p.contract && !p.youth && p.nationalities[0] === 'DE' && Number(p.birthDate.slice(0, 4)) === Math.min(s - 24, Math.max(s - 28, Number(p.birthDate.slice(0, 4)))));
const POS = { F: ['C', 'LW', 'RW'], D: ['LD', 'RD'], G: ['G'] } as const;
/** Deutscher zwischen 24 und 28 auf der `i`-ten Position der Gruppe (reihum), dessen Stärke am nächsten an `q` liegt */
const like = (g: 'F' | 'D' | 'G', q: number, i = 0): Player => german.filter((p) => p.position === POS[g][i % POS[g].length]).sort((a, b) => Math.abs(overall(a) / 10 - q) - Math.abs(overall(b) / 10 - q))[0];

/**
 * Montag im Juni: X hat Verträge für alle Plätze bis auf die in `gaps`, je `pay` € (sonst 5.000); frei sind nur die Spieler in `free` (Gruppe, Stärke, Position reihum).
 * Alle anderen Spieler der Welt sind für die nächsten Jahre vergeben. `budget` und `oneYear` = Spielerbudget und Einjahresgeld
 */
type Setup = Parameters<typeof stage>[0];
function stage(o: { own: number; gaps: Partial<Record<'F' | 'D' | 'G', number>>; free: ['F' | 'D' | 'G', number, number?][]; budget: number; pay?: number; oneYear?: number; strength?: number }) {
  const size = { F: 14, D: 9, G: 2 }, own: Player[] = [];
  for (const g of ['F', 'D', 'G'] as const) {
    for (let i = 0; i < size[g] - (o.gaps[g] ?? 0); i++) { const t = like(g, o.own, i); own.push({ ...t, id: `own-${g}${i}`, nextContract: null, loan: undefined, contract: { ...t.contract!, clubId: X, salary: o.pay ?? 5_000, untilSeason: s + 1, fromSeason: s, perks: { housing: 0, car: 0, flights: 0, family: 0, extras: 0 }, bonus: { perPoint: 0, playoffs: 0 }, clauses: { ...t.contract!.clauses, exit: false, relegation: false, league: null } } }); }
  }
  const free = o.free.map(([g, q, at], i): Player => ({ ...like(g, q, at), id: `free-${i}`, contract: null, nextContract: null, loan: undefined }));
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

  it('Auswahl nach freiem Geld (L85): Ein Spieler über dem „bis“ des Platzes kommt in Frage, solange das Geld für alle Plätze reicht', () => {
    const t = stage({ own: 14, gaps: { F: 1 }, free: [['F', 12]], budget: 20_000_000 });
    expect(t.price()).toBeGreaterThan(150_000);
    expect(bids(t)).toHaveLength(1);
    expect(bids(setup({ own: 14, gaps: { F: 1 }, free: [['F', 12]] }, ([p]) => ({ budget: 4 * p })))).toEqual([]);
  });

  // Der zweite freie Spieler gehört zum Fall: Er ist der Plan B. Ohne ihn gilt der nächste Test
  it('bietet ein anderer Verein das Zehnfache und ist ein gleich guter Spieler frei, steigt er aus und nimmt diesen', () => {
    const t = stage({ own: 14, gaps: { F: 1 }, free: [['F', 12], ['F', 12]], budget: 200_000_000 }), pay = t.price();
    const at = { ...t.w, market: { ...t.w.market, offers: [offer(t.w, t.free[0], X, pay, 1), offer(t.w, t.free[0], RIVAL, 10 * pay, 1)] } };
    expect(offers(planRound(at, X, s + 1)).map((o) => o.playerId)).toEqual([t.free[1].id]);
  });
  it('ohne gleich guten Ersatz geht er weit über den Marktpreis mit – bewusst so (O-151, Entscheidung A vom 31.12.2026); es begrenzt nur das Geld', () => {
    const t = stage({ own: 14, gaps: { F: 1 }, free: [['F', 12]], budget: 12_000_000 }), pay = t.price();
    const at = { ...t.w, market: { ...t.w.market, offers: [offer(t.w, t.free[0], X, pay, 1), offer(t.w, t.free[0], RIVAL, 8 * pay, 1)] } };
    const mine = offers(planRound(at, X, s + 1));
    expect(mine.map((o) => o.playerId)).toEqual([t.free[0].id]);
    expect(mine[0].terms.salary).toBeGreaterThan(5 * pay);
    expect(mine[0].terms.salary).toBeLessThanOrEqual(0.2 * 12_000_000);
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
    // Ein Gebot geht nur, wenn für den anderen Platz sein „von“ übrig bleibt
    const w = planRound(left(0.9).w, X, s + 1), plan = w.clubs.find((c) => c.id === X)!.plan!, open = plan.slots.filter((x) => !x.playerId);
    expect(offers(w)).toHaveLength(1);
    expect(open).toHaveLength(1);
    expect(plan.players - 4_000_000 - offers(w)[0].terms.salary).toBeGreaterThanOrEqual(open[0].from - 1);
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

describe('Letzte Runde: Aufschlag aus dem Spielraum (L88)', () => {
  /** X (Bietertyp 0–2) bietet `mine`, der Rivale `his` (jeweils × Marktpreis) um den einzigen freien Spieler; 1,4 überzeugt ihn schon. Ergebnis: Aufschlag auf das eigene Gebot, null = ausgestiegen */
  const raise = (mine: number, his: number, bidder = 1, budget = 12_000_000) => {
    const t = stage({ own: 14, gaps: { F: 1 }, free: [['F', 12]], budget }), p = t.free[0], price = marketPrice(t.w, p), round = (x: number) => Math.round((x * price) / 500) * 500;
    const clubs = t.w.clubs.map((c) => (c.id === X ? { ...c, lead: { ...c.lead!, guide: { ...c.lead!.guide, pay: bidder } } } as Club : c)), w: World = { ...t.w, clubs, market: { ...t.w.market, offers: [offer(t.w, p, X, round(mine), 1), offer(t.w, p, RIVAL, round(his), 1)], finals: { [p.id]: { from: date, clubs: [X, RIVAL], bids: {} } } } };
    const code = tendency(w, p, X).code, room = roomPay(w, X, s + 1, p, bidder), bids = finalBids(w, [p.id]).market.finals[p.id].bids;
    return { code, room, pay: round(mine), price, more: X in bids ? (bids[X] ? bids[X]!.salary - round(mine) : null) : 0 };
  };
  it('hinten: genau der Spielraum, nicht das Höchstgebot; die Höhe des fremden Gebots spielt keine Rolle', () => {
    const seen = [1.4, 1.45, 1.5, 1.55, 1.6, 1.7, 1.8, 2, 2.5, 3, 8].map((x) => raise(1.4, x)), back = seen.filter((r) => ['behind', 'far'].includes(r.code));
    expect(back.length).toBeGreaterThan(1);
    expect(new Set(back.map((r) => r.code)).size).toBe(2);
    for (const r of back) { expect(r.more).toBe(Math.floor(r.room / 500) * 500); expect(r.more!).toBeGreaterThan(0); }
  });
  it('knapp: die Hälfte; vorne: nichts', () => {
    const all = [0.5, 0.8, 1, 1.1, 1.2, 1.25, 1.3, 1.35, 1.4, 1.45, 1.5].map((x) => raise(1.4, x)), by = (c: string) => all.filter((r) => r.code === c);
    expect(by('close').length).toBeGreaterThan(0);
    for (const r of by('close')) expect(r.more).toBe(Math.floor((0.5 * r.room) / 500) * 500);
    expect([...by('leading'), ...by('clear')].length).toBeGreaterThan(0);
    for (const r of [...by('leading'), ...by('clear')]) expect(r.more).toBe(0);
  });
  it('vorne legt auch der hitzige Bieter nichts drauf', () => {
    const front = [0.5, 0.8, 1, 1.1, 1.2, 1.25, 1.3, 1.35].map((x) => raise(1.4, x, 2)).filter((r) => ['leading', 'clear'].includes(r.code));
    expect(new Set(front.map((r) => r.code)).size).toBe(2);
    for (const r of front) expect(r.more).toBe(0);
  });
  it('nie über das Höchstgebot: Trägt das Geld weniger als den Spielraum, endet der Aufschlag dort', () => {
    const free = raise(1.4, 8), extra = 0.4 * free.room, budget = Math.round((free.pay + extra) / 0.2), tight = raise(1.4, 8, 1, budget);
    expect(tight.room).toBeGreaterThan(extra);
    expect(tight.more).toBeGreaterThan(0);
    expect(tight.pay + tight.more!).toBeLessThanOrEqual(0.2 * budget);
  });
  it('mehrere Spieler gleichzeitig: Der Aufschlag beim ersten fehlt beim zweiten, die Summe bleibt im Budget', () => {
    const own = 200_000, two = (budget: number) => {
      const t = stage({ own: 14, gaps: { F: 2 }, free: [['F', 12, 0], ['F', 12, 1]], budget, pay: own }), pays = t.free.map((p) => Math.round((1.4 * marketPrice(t.w, p)) / 500) * 500);
      const clubs = t.w.clubs.map((c): Club => (c.id === X ? { ...c, lead: { ...c.lead!, guide: { ...c.lead!.guide, pay: 1 } } } : c)), w: World = { ...t.w, clubs, market: { ...t.w.market, offers: t.free.flatMap((p, i) => [offer(t.w, p, X, pays[i], 1), offer(t.w, p, RIVAL, 8 * pays[i], 1)]), finals: Object.fromEntries(t.free.map((p) => [p.id, { from: date, clubs: [X, RIVAL], bids: {} }])) } };
      const f = finalBids(w, t.free.map((p) => p.id)).market.finals, more = t.free.map((p, i) => (f[p.id].bids[X]?.salary ?? pays[i]) - pays[i]);
      return { more, fixed: 23 * own + pays[0] + pays[1] };
    };
    const rich = two(7_000_000);
    expect(Math.min(...rich.more)).toBeGreaterThan(0);
    // Geld für eineinhalb Aufschläge: Jeder für sich passt, beide zusammen nicht
    const spare = Math.round(0.75 * (rich.more[0] + rich.more[1])), tight = two(rich.fixed + spare);
    expect(Math.min(...tight.more)).toBeGreaterThan(0);
    expect(tight.more[0] + tight.more[1]).toBeLessThanOrEqual(spare);
  });
  it('klar hinten steigt nur der nüchterne Bieter aus', () => {
    const sober = raise(1.4, 8, 0);
    expect([sober.code, sober.more]).toEqual(['far', null]);
    expect(raise(1.4, 8).more).toBeGreaterThan(0);
  });
});

describe('K-22 Mindestbesetzung (L38)', () => {
  const at = (w: World, date: string, stage: 0 | 1, phase: 1 | 2 | 3): World => ({ ...w, date, clubs: w.clubs.map((c) => (c.id === X ? { ...c, lead: { ...c.lead!, stage }, plan: { ...c.plan!, phase } } : c)) });
  const count = (w: World) => offers(planRound(w, X, s + 1)).length;

  it('neuer Plan nach dem Abstieg: Gebote ohne Platz oder über dem Höchstgebot zieht er zurück, passende bleiben (Matthias 26.12.2026)', () => {
    const t = stage({ own: 10, gaps: { F: 2 }, free: [['F', 9.5], ['F', 13.5], ['D', 9.5]], budget: 600_000, strength: 9.5 }), [fit, star, back] = t.free;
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

describe('Kauf nach Position (B-66)', () => {
  const one = { own: 11, gaps: { F: 1 }, budget: 20_000_000 };
  /** Position des einen offenen Platzes (ohne freie Spieler) und eine fremde Außenposition dazu */
  const open = planRound(stage({ ...one, free: [] }).w, X, s + 1).clubs.find((c) => c.id === X)!.plan!.slots.filter((x) => !x.playerId);
  const home = POS.F.indexOf(open[0].pos as 'C'), away = home === 2 ? 1 : 2;
  const gap = { ...one, free: [['F', 13, home], ['F', 13, away], ['F', 13, away]] as Setup['free'] };
  const got = (t: ReturnType<typeof stage>, w = planRound(t.w, X, s + 1)) => ({ w, ids: offers(w).map((o) => o.playerId) });

  it('wer auf der gesuchten Position passt, hat Vorrang vor dem Stärkeren von einer anderen', () => {
    const t = stage(gap);
    // genau 13,0 auf der gesuchten Position gegen 13,3 von der anderen (dort mit Abzug höchstens 12,9)
    t.w.players = t.w.players.map((p) => { const i = t.free.findIndex((f) => f.id === p.id); if (i < 0) return p; const d = (i ? 133 : 130) - overall(p); return (t.free[i] = { ...p, skater: Object.fromEntries(Object.entries(p.skater).map(([k, v]) => [k, v + d])) as Player['skater'] }); });
    expect(open).toHaveLength(1);
    expect(t.free[0].position).toBe(open[0].pos);
    expect(overall(t.free[1])).toBeCloseTo(overall(t.free[0]) + 3, 5);
    expect(got(t).ids).toEqual([t.free[0].id]);
  });

  it('gibt es dort niemanden, kommt der nächstbeste – und nur einer: Der Platz gilt danach als besetzt', () => {
    const t = stage({ ...gap, free: gap.free.slice(1) }), first = got(t);
    expect(first.ids).toHaveLength(1);
    const plan = first.w.clubs.find((c) => c.id === X)!.plan!;
    expect(Object.values(plan.seats ?? {})).toEqual(first.ids);
    expect(plan.slots.filter((x) => !x.playerId)).toEqual([]);
    expect(got(t, planRound(first.w, X, s + 1)).ids).toEqual(first.ids);
  });
});

describe('Eigene Spieler für die Breite früh verlängern (L86)', () => {
  /** November, Phase I: erste Reihe, ein Platz der vierten Reihe (Rechtsaußen) und zwei Ergänzungsplätze offen. Eigene Spieler mit auslaufendem Vertrag und freie Spieler der Stärke 9 */
  const autumn = (o: { mine: number[]; budget?: number; phase?: 1 | 3 }) => {
    const t = stage({ own: 10, gaps: { F: 6 }, free: [['F', 9, 0], ['F', 9, 1], ['F', 9, 2]], budget: o.budget ?? 3_000_000, strength: 10 });
    const mine = o.mine.map((i): Player => { const q = like('F', 9, i); return { ...q, id: `mine-${q.position}`, nextContract: null, loan: undefined, contract: { ...q.contract!, clubId: X, untilSeason: s, fromSeason: s - 1 } }; });
    const w = { ...t.w, date: `${s}-11-16`, players: [...t.w.players, ...mine], clubs: t.w.clubs.map((c) => (c.id === X ? { ...c, plan: { ...c.plan!, phase: o.phase ?? 1 } } : c)) };
    const after = planRound(w, X, s + 1), plan = after.clubs.find((c) => c.id === X)!.plan!;
    return { ids: offers(after).map((x) => x.playerId), spent: offers(after).reduce((n, x) => n + x.terms.salary, 0), open: plan.slots.filter((x) => !x.playerId), players: plan.players };
  };
  it('solange das Gerüst offen ist, bekommt nur der eigene Spieler ein Angebot, der freie nicht', () => {
    const x = autumn({ mine: [0, 1, 2] });
    expect(x.open.filter((y) => y.line === 'F1')).toHaveLength(3);
    expect(x.ids).toEqual(['mine-RW']);
  });
  it('nur auf der eigenen Position: Center und Linksaußen bekommen den Platz des Rechtsaußen nicht', () => {
    expect(autumn({ mine: [0, 1] }).ids).toEqual([]);
  });
  it('das Geld fürs Gerüst bleibt reserviert: Reicht es nur dafür, bekommt auch der eigene Spieler kein Angebot', () => {
    const rich = autumn({ mine: [2] }), signed = 19 * 5_000;
    expect(rich.players - signed - rich.spent).toBeGreaterThanOrEqual(rich.open.reduce((n, y) => n + y.from, 0));
    const from = rich.open.reduce((n, y) => n + y.from, 0);
    const at = (k: number) => autumn({ mine: [2], budget: Math.round(signed + from + k * rich.spent) }).ids;
    expect([at(0.5), at(1.5)]).toEqual([[], ['mine-RW']]);
  });
});
