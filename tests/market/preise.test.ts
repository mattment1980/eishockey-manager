/** K-22 Schritt 1: Preise aus Verhandlungen – Basispreis, Forderung ohne Angebot, Abgang, Rückkehr (docs/ki-ueberarbeitung-leitfaden.md) */
import { describe, expect, it } from 'vitest';
import type { Offer, Player, World } from '@ehm/schema';
import { BANDS, CONFIG, FAMILIES, abroadYear, ageOn, dealSignal, dealValue, marketPrice, marketSalary, nextPrices, overall, planClubs, priceAt, leaveMarket, recordDeal, salaryMarketMonth, segKey, sign, standardTerms, familyOf, isImportDE } from '@ehm/core';
import { LAB, seasonTransition } from '@ehm/data';
import { human60, startWorld, summer as summerWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const fam = 'F:i:b';
const ladder = () => Object.fromEntries(FAMILIES.flatMap((f) => BANDS.map((b, i) => [segKey(b, f), Math.round(20_000 * 1.1 ** i)])));
/** Welt mit gleichmäßiger Preisleiter und `n` Abschlüssen bei Stärke `q` zum `k`-fachen Basispreis */
function withDeals(w0: World, n: number, q: number, k: number, x = false): World {
  const salaryPrices = ladder();
  const v = priceAt(salaryPrices, q, fam)! * k;
  return { ...w0, market: { ...w0.market, salaryPrices, recentDeals: Array.from({ length: n }, () => ({ m: w0.date.slice(0, 7), g: 'F', q, f: fam, v, ...(x ? { x } : {}) })) } };
}
const isFree = (w: World) => (p: Player) => !p.contract && !p.nextContract && !p.youth && !p.tryout && p.nationalities[0] === 'DE' && ageOn(p.birthDate, w.date) >= 22;

describe('K-22 Basispreis', () => {
  it('B-39: der Preis steigt in Zehntelschritten, ohne Sprung an ganzen Punkten', () => {
    const w = withDeals(human60(), 0, 11, 1);
    const p0 = w.players.find((p) => p.contract && p.position !== 'G' && p.nationalities[0] === 'DE' && ageOn(p.birthDate, w.date) >= 26 && ageOn(p.birthDate, w.date) <= 28)!;
    const at = (o: number) => priceAt(w.market.salaryPrices, o, fam)!;
    expect(at(11.6) / at(11.4)).toBeLessThan(1.06);
    const q = Math.round(overall(p0)) / 10;
    expect(Math.abs(marketPrice(w, p0) - priceAt(w.market.salaryPrices, q, familyOf(w, p0))!)).toBeLessThanOrEqual(250);
  });
  it('L5: dauerhaft 40 % über dem Basispreis hebt ihn in 12 Monaten um 20 %; fern davon bleibt er', () => {
    let w = withDeals(human60(), 14, 11.2, 1.4);
    const before = priceAt(w.market.salaryPrices, 11.2, fam)!, far = priceAt(w.market.salaryPrices, 15, fam)!;
    for (let i = 0; i < 12; i++) w = { ...w, market: { ...w.market, salaryPrices: nextPrices(w) } };
    expect(priceAt(w.market.salaryPrices, 11.2, fam)! / before).toBeGreaterThan(1.17);
    expect(priceAt(w.market.salaryPrices, 11.2, fam)! / before).toBeLessThan(1.22);
    expect(priceAt(w.market.salaryPrices, 15, fam)!).toBeCloseTo(far, 0);
  });
  it('L5: Abgänge ohne Angebot senken den Basispreis; Stärkere bleiben nie billiger; nie unter dem kleinsten Basispreis (L6)', () => {
    let w = withDeals(human60(), 30, 11.2, 0.75, true);
    const before = priceAt(w.market.salaryPrices, 11.2, fam)!;
    for (let i = 0; i < 12; i++) w = { ...w, market: { ...w.market, salaryPrices: nextPrices(w) } };
    const P = w.market.salaryPrices;
    expect(priceAt(P, 11.2, fam)! / before).toBeLessThan(0.9);
    for (const f of FAMILIES) for (let i = 1; i < BANDS.length; i++) expect(P[segKey(BANDS[i], f)]).toBeGreaterThanOrEqual(P[segKey(BANDS[i - 1], f)]);
    expect(Math.min(...Object.values(P))).toBeGreaterThanOrEqual(CONFIG.SALARY.MIN / CONFIG.BASE_PRICE.FLOOR);
    expect(CONFIG.SALARY.MIN / CONFIG.BASE_PRICE.FLOOR).toBe(16_000);
  });
  it('B-40: Treuerabatt und Erfolgsprämie zählen nicht als Unterbieten', () => {
    const w = human60();
    const club = w.clubs.find((c) => c.controller.type === 'ai' && c.matchplan)!;
    const own = w.players.filter((p) => p.contract?.clubId === club.id);
    for (const p of own) {
      const t = standardTerms(w, p, club, 1);
      expect(Math.abs(dealValue(w, p, club.id, t) / marketSalary(w, p) - 1), p.id).toBeLessThan(0.05);
    }
  });
  it('B-40: Unterschreibt ein Eigengewächs mit Treuerabatt, zählt der Abschluss ohne den Rabatt', () => {
    const w0 = human60(), club = w0.clubs.find((c) => c.controller.type === 'ai' && c.matchplan)!;
    const p0 = w0.players.find((x) => x.contract?.clubId === club.id && !x.youth && !x.nextContract)!;
    // stärkste Bindung an den Verein: voller Rabatt von 17 %
    const p: Player = { ...p0, youthClub: club.id, bond: { ...p0.bond!, clubId: club.id, value: 100 } };
    const w = { ...w0, players: w0.players.map((x) => (x.id === p.id ? p : x)) };
    const t = { ...standardTerms(w, p, club, 1), salary: Math.round(0.83 * marketPrice(w, p)), bonus: { perPoint: 0, playoffs: 0 } };
    const deal = sign(w, { id: 'x', playerId: p.id, clubId: club.id, forSeason: w.season + 1, date: w.date, status: 'open', raises: 0, terms: t } as Offer).market.recentDeals.at(-1)!;
    expect(deal.v! / priceAt(w.market.salaryPrices, deal.q, deal.f!)!).toBeCloseTo(1, 2);
  });
  it('L4: Wer ohne Verein bleibt, geht bis 30 ins Ausland; mit 31 hört er auf', () => {
    const w = startWorld(2026), free = w.players.filter((p) => !p.youth).slice(0, 3);
    // Alter der Saison 2026: 30, 31 und 32
    const gone = [1996, 1995, 1994].map((year, i): Player => ({ ...free[i], birthDate: `${year}-06-01`, contract: null, nextContract: null }));
    const left = leaveMarket(w, gone, () => 0.75);
    expect(left.abroad.slice((w.abroad ?? []).length).map((x) => x.player.id)).toEqual([gone[0].id]);
    // Als Ergebnis der Verhandlung zählen alle drei
    expect(left.deals).toHaveLength(3);
  });
  it('Abschluss: hält das Ergebnis als Basispreis fest', () => {
    const w = withDeals(human60(), 0, 11, 1);
    const p = w.players.find(isFree(w)) ?? w.players.find((x) => x.contract && x.nationalities[0] === 'DE' && ageOn(x.birthDate, w.date) > 25)!;
    const d = recordDeal(w, w.market, p, marketPrice(w, p) * 1.2).recentDeals.at(-1)!;
    expect(d.v! / priceAt(w.market.salaryPrices, d.q, d.f!)!).toBeCloseTo(1.2, 1);
  });
});

describe('K-22 Markt reguliert sich über Abgänge', () => {
  const run = (w: World, months: string[]) => months.reduce((x, m) => salaryMarketMonth({ ...x, date: `${m}-01` }), w);
  it('L3/L4: ohne Angebot sinkt die Forderung bis −25 %, danach Karriereende oder Ausland; vor November geht niemand', () => {
    const w0 = startWorld(2031);
    const free = w0.players.filter(isFree(w0));
    expect(free.length).toBeGreaterThan(5);
    const y = w0.season;
    const autumn = run(w0, [`${y}-08`, `${y}-09`, `${y}-10`]);
    expect(free.every((p) => autumn.players.some((x) => x.id === p.id))).toBe(true);
    const w = run(autumn, [`${y}-11`, `${y}-12`, `${y + 1}-01`, `${y + 1}-02`, `${y + 1}-03`]);
    const here = new Set(w.players.map((p) => p.id)), abroad = new Set(w.abroad.map((x) => x.player.id));
    for (const p of free) {
      expect(here.has(p.id), p.id).toBe(false);
      const age = ageOn(p.birthDate, `${y}-09-15`);
      if (age <= 29) expect(abroad.has(p.id), p.id).toBe(true);
      if (age >= 32) expect(abroad.has(p.id), p.id).toBe(false);
    }
    const left = w.market.recentDeals.filter((d) => d.x);
    expect(left.length).toBeGreaterThanOrEqual(free.length);
    expect(w0.players.filter((p) => p.contract).every((p) => here.has(p.id))).toBe(true);
  });
  it('Auslaufende Verträge senken die Forderung erst ab März', () => {
    const w0 = startWorld(2031);
    const y = w0.season;
    const p = w0.players.find((x) => x.contract?.untilSeason === y && !x.nextContract && x.nationalities[0] === 'DE' && marketSalary(w0, x) > 40_000)!;
    const feb = run(w0, [`${y}-12`, `${y + 1}-01`, `${y + 1}-02`]);
    expect(feb.market.asking[p.id] ?? 1).toBe(1);
    const may = run(feb, [`${y + 1}-03`, `${y + 1}-04`, `${y + 1}-05`]);
    expect(may.market.asking[p.id]).toBeLessThanOrEqual(0.851);
    expect(may.players.some((x) => x.id === p.id)).toBe(true);
  });
  it('S1.6: zurück kommt nur, für wen hier der Basispreis gezahlt wird; nach drei Jahren nicht mehr', () => {
    const w0 = human60();
    const p = { ...w0.players.find((x) => x.position !== 'G' && x.nationalities[0] === 'DE' && ageOn(x.birthDate, w0.date) >= 24 && ageOn(x.birthDate, w0.date) <= 26)!, contract: null, nextContract: null };
    const y = w0.season + 1;
    const set = (k: number): World => {
      const w = { ...withDeals(w0, 0, 11, 1), abroad: [{ player: p, since: `${w0.season}-11-01`, years: 1 }] };
      const recentDeals = FAMILIES.flatMap((f) => BANDS.flatMap((b) => [0.05, 0.45].map((d) => ({ m: w0.date.slice(0, 7), g: f[0], q: b + d, f, v: priceAt(w.market.salaryPrices, b + d, f)! * k }))));
      return { ...w, market: { ...w.market, recentDeals } };
    };
    expect(dealSignal(set(0.8), 11)).toBeLessThan(0);
    expect(abroadYear(set(1.1), y).back.map((x) => x.id)).toEqual([p.id]);
    const no = abroadYear(set(0.8), y);
    expect(no.back).toHaveLength(0);
    expect(no.abroad).toHaveLength(1);
    expect(abroadYear({ ...set(0.8), abroad: no.abroad }, y + 2).abroad).toHaveLength(0);
  });
  langsam('L4: Nachschub füllt nur Lücken (drei Ligen): weniger bei schlechten Abschlüssen, spielfähige Kader', () => {
    // ohne Vereinslose: Sonst füllen sie alle Lücken, und es kommt gar kein Nachschub
    const full = startWorld(2026), start: World = { ...full, players: full.players.filter((p) => p.contract || p.youth) };
    const known = new Set(start.players.map((p) => p.id));
    const summer = (k: number) => {
      const deals = Object.entries(start.market.salaryPrices).map(([key, v]) => { const [q, ...f] = key.split(':'); return { m: `${start.season + 1}-06`, g: f[0], q: Number(q) + 0.25, f: f.join(':'), v: v * k }; });
      return seasonTransition({ ...structuredClone(start), market: { ...structuredClone(start.market), recentDeals: deals } });
    };
    const fresh = (w: World) => w.players.filter((p) => !known.has(p.id)).length;
    const now = summer(1), low = summer(0.85);
    console.log('Nachschub normal/schlecht bezahlt', fresh(now), fresh(low), 'frei', [now, low].map((w) => w.players.filter((p) => !p.contract && !p.nextContract && !p.youth).length).join('/'));
    expect(fresh(low)).toBeLessThan(fresh(now));
    for (const c of low.clubs.filter((x) => x.matchplan)) expect(low.players.filter((p) => p.contract?.clubId === c.id).length, c.name).toBeGreaterThanOrEqual(23);
  });
});

describe('Messfühler Preisverlauf (K53)', () => {
  it('hält jeden Monat genau einmal fest, zählt Abschlüsse einmal und lässt Marktabgänge weg', () => {
    let w = startWorld(2026, { singleLeague: true });
    const c = LAB.marketCollector();
    c.step(w); c.start(w);
    const m0 = w.market.priceMonth!;
    const next = (m: string, k: number) => { const t = Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1 + k; return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`; };
    const deal = { m: m0, g: 'F', q: 11.2, f: 'F:i:b', v: 100_000 } as World['market']['recentDeals'][number];
    w = { ...w, market: { ...w.market, recentDeals: [deal, { ...deal, v: 140_000 }, { ...deal, v: 50_000, x: true }] } };
    c.step(w); // gleicher Monat: nichts Neues
    for (const k of [1, 2]) w = { ...w, market: { ...w.market, priceMonth: next(m0, k), salaryPrices: Object.fromEntries(Object.entries(w.market.salaryPrices).map(([s, v]) => [s, v * 1.1])) } }, c.step(w);
    const got = c.take();
    expect(got.months.map((x) => x.m)).toEqual([m0, next(m0, 1), next(m0, 2)]);
    expect(got.deals).toEqual([{ m: m0, f: 'F:i:b', q: 11, n: 2, sum: 240_000 }]);
    expect(Object.values(got.budget)[0]).toBeGreaterThan(0);
    expect(c.take().months).toEqual([]);

    const run = { data: [{ season: w.season, market: got }] } as unknown as Parameters<typeof LAB.priceCurves>[0][number];
    const curves = LAB.priceCurves([run, run])!;
    const i11 = LAB.PRICE_POINTS.indexOf(11);
    expect(LAB.indexed(curves.base['F:i:b'][i11])[2]).toBeCloseTo(121, 0);
    expect(curves.paid[i11]).toEqual([120_000, null, null]);
    expect(curves.paidN[i11][0]).toBe(4);
    // Startpreise steigen mit der Stärke
    const first = curves.base['F:i:b'].map((s) => s[0]!);
    expect([...first].sort((a, b) => a - b)).toEqual(first);
  });
});

describe('K-22 Startpreis der Torhüter (L64)', () => {
  it('Torhüter kosten zum Start gut das Anderthalbfache eines gleich starken Stürmers, auch im Vertrag', () => {
    const w = startWorld(2026), at = (g: string, q: string) => w.market.salaryPrices[`${q}:${g}:i:b`];
    const steps = ['9.0', '10.0', '11.0', '12.0'].filter((q) => at('F', q) && at('G', q));
    expect(steps.length).toBeGreaterThan(2);
    const mean = steps.reduce((t, q) => t + at('G', q) / at('F', q), 0) / steps.length;
    expect(mean).toBeGreaterThan(1.35);
    expect(mean).toBeLessThan(1.9);
    const pay = (pos: (x: string) => boolean) => { const xs = w.players.filter((p) => p.contract && !p.youth && pos(p.position) && Math.abs(overall(p) - 110) < 6 && !isImportDE(p)).map((p) => p.contract!.salary).sort((a, b) => a - b); return xs[xs.length >> 1]; };
    expect(pay((x) => x === 'G') / pay((x) => x !== 'G')).toBeGreaterThan(1.25);
  });
});

describe('K-22 L4, L6: starke Ausländer und Vereinslose am 1. August (Matthias 25.12.2026)', () => {
  it('Wer im Juli weniger verlangt, verlangt am 1. August nicht wieder den vollen Preis', () => {
    const w = summerWorld('0731'), ends = w.players.filter((p) => p.contract && p.contract.untilSeason === w.season && !p.nextContract && !p.youth && !p.tryout), stays = w.players.find((p) => p.contract && p.contract.untilSeason > w.season && !p.youth)!;
    expect(ends.length).toBeGreaterThan(10);
    const [a, b] = ends, set = { ...w, date: `${w.season + 1}-08-01`, market: { ...w.market, offers: [], asking: { [a.id]: 0.8, [stays.id]: 0.8 }, priceMonth: '' } };
    const out = salaryMarketMonth(set).market.asking!;
    expect(out[a.id]).toBe(0.8);
    expect(out[b.id]).toBeUndefined();
    expect(out[stays.id]).toBeUndefined();
    // Neuer Vertrag oder ein Vertrag, der erst mit der neuen Saison endet: keine alte Forderung mehr
    const signed = { ...set, players: set.players.map((p) => (p.id === a.id ? { ...p, nextContract: { ...p.contract!, untilSeason: w.season + 1 } } : p)) };
    expect(salaryMarketMonth(signed).market.asking![a.id]).toBeUndefined();
    const sep = { ...set, season: w.season + 1, date: `${w.season + 1}-09-01`, players: set.players.map((p) => (p.id === a.id ? { ...p, contract: { ...p.contract!, untilSeason: w.season + 1 } } : p)) };
    expect(salaryMarketMonth(sep).market.asking![a.id]).toBeUndefined();
  });

  it('auch über den Saisonwechsel des Spiels: Am 1. August stehen gesenkte Forderungen vom 31. Juli noch', () => {
    const before = summerWorld('0731'), after = summerWorld('0801'), free = after.players.filter((p) => !p.contract && !p.nextContract && !p.youth && before.players.some((x) => x.id === p.id && x.contract) && (before.market.asking?.[p.id] ?? 1) < 1);
    expect(free.length).toBeGreaterThan(5);
    for (const p of free) expect(after.market.asking?.[p.id], p.id).toBe(before.market.asking![p.id]);
  });

  // ohne Ausländerkurve; mit ihr prüft das `tests/data/auslaender.test.ts`
  langsam('neue starke Ausländer kommen nur für Lizenzen, die vereinslose Ausländer nicht füllen', () => {
    const undo = LAB.applyParams({ 'TALENTS_ON.CURVE': false, 'TALENTS_ON.LEAVE': false });
    const w = planClubs(startWorld(2026), 2, 2027), strong = w.players.filter((p) => p.contract && !p.youth && isImportDE(p) && overall(p) >= 129);
    expect(strong.length).toBeGreaterThan(60);
    const add = (n: number): World => ({ ...w, players: [...w.players, ...strong.slice(0, n).map((p, i) => ({ ...p, id: `frei-${i}`, contract: null, nextContract: null }))] });
    const fresh = (x: World) => { const known = new Set(x.players.map((p) => p.id)); return seasonTransition(x).players.filter((p) => !known.has(p.id) && !p.youth && isImportDE(p) && overall(p) >= 129).length; };
    const n = [fresh(w), fresh(add(15)), fresh(add(60))];
    undo();
    expect(n[0]).toBeGreaterThan(15);
    expect(n[1]).toBeLessThan(n[0]);
    expect(n[2]).toBe(0);
  });
});
