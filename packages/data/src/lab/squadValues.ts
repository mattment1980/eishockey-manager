/**
 * T-14 Schicht 5: Auswertung der Messfühler aus `squads.ts` und `k22.ts` – Zielzeilen je Liga (`squadValues`, Bänder in `analyse.ts` `T`, Schlüssel `ks…`)
 * und Zeilen für die ganze Welt (`squadWorldRows`: feste Regeln, Bestand, Markt). Einzeltabellen baut `scripts/simlab-k22.ts`.
 */
import { CONFIG } from '@ehm/core';
import type { Run, Season } from './analyse.ts';
import { PRICE_POINTS, priceCurves } from './k22.ts';
import { lowerSpells, quantile, richAndMiddle, rowsOf, type MoneyRow } from './money.ts';
import { FEW_CASES, worstWorld, type Measures } from './verdict.ts';
import { FIELD, type Deal, type SquadRow, type Tally } from './squads.ts';

const mean = (xs: number[]) => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : NaN);
const sum = <X>(xs: X[], f: (x: X) => number) => xs.reduce((t, x) => t + f(x), 0);
const pct = (n: number, of: number) => (of ? (100 * n) / of : NaN);
const share = <X>(xs: X[], f: (x: X) => boolean) => pct(xs.filter(f).length, xs.length);
const counted = (r: Run) => r.data.slice(r.data.length > 1 ? 1 : 0);
const later = (r: Run) => r.data.slice(2);
export const squadRows = (s: Season, lv: number): SquadRow[] => (s.squads?.clubs ?? []).filter((c) => c.lv === lv);
export const dealsOf = (s: Season, lv?: number): Deal[] => (s.squads?.deals ?? []).filter((d) => !d.auto && (lv === undefined || d.lv === lv));
export const mergeTally = (ts: Tally[]): Tally => { const o: Tally = {}; for (const t of ts) for (const [k, v] of Object.entries(t)) o[k] = (o[k] ?? 0) + v; return o; };
/** Ligaebene eines Vereins in einer Saison (aus der Auswertung am Saisonende) */
const placeOf = (s: Season, id: string) => (s.clubs.find((c) => c.id === id) as { place?: number } | undefined)?.place;

/** Steigung einer Geraden */
function slope(xy: [number, number][]): number {
  const mx = mean(xy.map((p) => p[0])), my = mean(xy.map((p) => p[1])), d = xy.reduce((t, p) => t + (p[0] - mx) ** 2, 0);
  return xy.length > 2 && d > 0 ? xy.reduce((t, p) => t + (p[0] - mx) * (p[1] - my), 0) / d : NaN;
}

/**
 * Tabellenplatz minus üblicher Platz desselben Budgetrangs in der Liga, je Verein. Der bloße Abstand zum Budgetrang täuscht: Wer beim Budget Letzter ist,
 * kann nur besser abschneiden, wer Erster ist, nur schlechter (A-118)
 */
export function rankGaps(seasons: Season[], lv: number): { row: SquadRow; gap: number }[] {
  const all = seasons.flatMap((s) => ranked(s, lv)), usual = new Map<number, number>();
  for (const k of new Set(all.map((x) => x.rank))) usual.set(k, mean(all.filter((x) => x.rank === k).map((x) => x.place)));
  return all.map(({ row, rank, place }) => ({ row, gap: place - usual.get(rank)! }));
}
/** Budgetrang und Tabellenplatz in der eigenen Staffel */
function ranked(s: Season, lv: number): { row: SquadRow; rank: number; place: number }[] {
  const rows = squadRows(s, lv).filter((r) => r.sep), out: { row: SquadRow; rank: number; place: number }[] = [];
  for (const lid of new Set(rows.map((r) => r.lid))) {
    rows.filter((r) => r.lid === lid).sort((a, b) => b.sep!.players - a.sep!.players).forEach((row, i) => { const place = placeOf(s, row.id); if (place) out.push({ row, rank: i + 1, place }); });
  }
  return out;
}

/** Ausbau und Kürzung des Nachwuchses beim selben Verein binnen zwei Jahren, in beiden Richtungen: Zahl der Fälle (K42 a). Beide Jahre nach dem Maßstab derselben Liga, sonst zählt ein Abstieg als Ausbau (A-111) */
export function youthFlips(r: Run, lv: number): number {
  let n = 0;
  r.data.forEach((s, i) => { if (i) for (const c of squadRows(s, lv)) {
    const at = (k: number) => r.data[k]?.squads?.clubs.find((x) => x.id === c.id), on = (x: SquadRow | undefined, by: number) => x?.academyLv?.[by - 1] ?? x?.academy, up = (k: number) => { const by = at(k)?.lv ?? 0, a = on(at(k - 1), by), b = on(at(k), by); return a != null && b != null && b > a + 0.02; }, cut = (k: number) => (at(k)?.youthCut ?? 0) > 0;
    if ((cut(i) && (up(i - 1) || up(i))) || (up(i) && (cut(i - 1) || cut(i - 2)))) n++;
  } });
  return n;
}

/** Mittel der letzten drei Saisons minus Saison 2 bis 4, je Welt, dann Mittel; NaN unter sieben Saisons */
export const lastAgainstFirst = (runs: Run[], f: (s: Season) => number): number => mean(runs.map((r) => (r.data.length < 7 ? NaN : mean(r.data.slice(-3).map(f)) - mean(r.data.slice(1, 4).map(f)))).filter(Number.isFinite));

/** Spielergruppen der Preiszeilen A20 (Schlüsselzusatz): deutsche Stürmer, Verteidiger, Torhüter, ausländische Stürmer */
const PRICE_ROWS: Record<string, { f: string; is: (d: Deal) => boolean }> = {
  '': { f: 'F:i:b', is: (d) => d.g === 'F' && !d.imp }, D: { f: 'D:i:b', is: (d) => d.g === 'D' && !d.imp }, G: { f: 'G:i:b', is: (d) => d.g === 'G' && !d.imp }, A: { f: 'F:a:b', is: (d) => d.g === 'F' && !!d.imp },
};
/** Abgänge in der Saison: in der Quote (A13) und außerhalb (Entscheidung 4: Verein durfte nicht mehr bzw. nicht suchen, oder niemand Passendes war da) */
export const LEFT_COUNT = ['ersetzt', 'zu teuer', 'abgelehnt', 'kein Versuch'], LEFT_OUT = ['kein Passender', 'nach Wechselschluss', 'Sparstufe'];
/** Kadergeld, das mangels Spielern nicht im Kader landet, in % des Kadergelds vor der Umbuchung (Entscheidung 1) */
export const movedShare = (rows: SquadRow[]): number => { const x = rows.filter((r) => r.sep); return pct(sum(x, (r) => r.moved.out + r.moved.kept), sum(x, (r) => r.sep!.players + r.moved.out)); };
/** Vereinszeilen der vier Reichsten einer Saison */
export const richSquads = (s: Season, lv: number): SquadRow[] => { const ids = new Set(richAndMiddle(rowsOf(s, lv)).rich.map((m) => m.id)); return squadRows(s, lv).filter((r) => ids.has(r.id)); };

/** Ab diesem Rückstand (Stärkepunkte) gilt ein Verein als abgehängt (A-128) */
const BEHIND = 1;
/** Rückstand des schwächsten Kaders einer Staffel auf den Schnitt der fünf schwächsten anderen */
export const lagOfLast = (strengths: number[]): number => { const s = [...strengths].sort((a, b) => a - b); return s.length < 6 ? NaN : mean(s.slice(1, 6)) - s[0]; };

/** Basispreis einer Gruppe im September der `i`-ten Saison (0 = Saison 1); NaN ohne Messung */
const basePriceAt = (r: Run, i: number, f: string, q: number): number => { const s = r.data[i]; return (s && r.data.flatMap((x) => x.market?.months ?? []).find((m) => m.m === `${s.season}-09`)?.base[f]?.[PRICE_POINTS.indexOf(q)]) || NaN; };
/** Änderung des Basispreises in %, Mittel über die Welten: ab Saison 3 oder über die letzten vier Jahre (O-151, L87) */
export function basePriceChange(runs: Run[], f: string, q: number, last4 = false): number {
  const xs = runs.flatMap((r) => { const n = r.data.length - 1, from = last4 ? n - 4 : 2, v = from >= 2 && n > from ? 100 * (basePriceAt(r, n, f, q) / basePriceAt(r, from, f, q) - 1) : NaN; return Number.isFinite(v) ? [v] : []; });
  return mean(xs);
}
/** Preisdrift in % je Jahr ab Saison 5: Trend des Basispreises im September durch alle Jahre, Mittel über Gruppen, Stärken und Welten; NaN bei weniger als vier Jahren */
export function priceDrift(runs: Run[], fs: string[], qs: number[]): number {
  return mean(runs.flatMap((r) => fs.flatMap((f) => qs.flatMap((q) => {
    const ys = r.data.slice(4).map((_, i): [number, number] => [i, Math.log(basePriceAt(r, i + 4, f, q))]);
    const b = ys.length >= 4 && ys.every((y) => Number.isFinite(y[1])) ? 100 * (Math.exp(slope(ys)) - 1) : NaN;
    return Number.isFinite(b) ? [b] : [];
  }))));
}
/** Frühe Verlängerung: Oktober bis Februar, Spieler der Breite (Stärke 8,5 bis 10,5; L86) */
const early = (d: Deal): boolean => !!d.ext && ['10', '11', '12', '01', '02'].includes(d.date.slice(5, 7)) && d.q >= 8.5 && d.q < 10.5;
/** Vereine einer Saison nach Spielerbudget: reichstes und ärmstes Drittel */
const thirds = (rows: SquadRow[]): [SquadRow[], SquadRow[]] => { const s = rows.filter((r) => r.sep).sort((a, b) => b.sep!.players - a.sep!.players), k = Math.round(s.length / 3); return [s.slice(0, k), s.slice(s.length - k)]; };

/** Preis eines Spielers mit der Durchschnittsstärke seiner Liga zum mittleren Spielerbudget: letzte Saison ÷ Saison 3 (Schicht 7). Der Preis einer festen Stärke sagt das nicht: Wird die Liga besser, ist sie dort weniger wert */
export function typicalPrice(r: Run, lv: number): number {
  const at = (i: number): number => {
    const s = r.data[i], q = s?.leagues.find((l) => l.lv === lv)?.strengthAvg, b = s ? squadRows(s, lv).filter((x) => x.sep).map((x) => x.sep!.players) : [];
    if (q === undefined || !b.length) return NaN;
    const k = Math.max(0, Math.min(PRICE_POINTS.length - 2, PRICE_POINTS.findIndex((x) => x > q) - 1)), a = PRICE_POINTS[k], z = PRICE_POINTS[k + 1], t = (q - a) / (z - a);
    return mean(['F:i:b', 'D:i:b'].map((f) => basePriceAt(r, i, f, a) * (1 - t) + basePriceAt(r, i, f, z) * t)) / mean(b);
  };
  return r.data.length > 3 ? at(r.data.length - 1) / at(2) : NaN;
}

/** Zielwerte `ks…` einer Ligaebene; ohne Messfühler leer */
export const squadValues = (runs: Run[], lv: number): Record<string, number> => squadMeasures(runs, lv).v;
/** dazu die Fallzahl jeder Quote */
export function squadMeasures(runs: Run[], lv: number): Measures {
  const seasons = runs.flatMap(counted).filter((s) => squadRows(s, lv).length), rows = seasons.flatMap((s) => squadRows(s, lv));
  if (!rows.length) return { v: {}, n: {} };
  const late = runs.flatMap(later), deals = seasons.flatMap((s) => dealsOf(s, lv)), lateDeals = late.flatMap((s) => dealsOf(s, lv));
  const has = <K extends keyof SquadRow>(k: K) => rows.filter((r) => r[k] !== null) as (SquadRow & { [P in K]: NonNullable<SquadRow[P]> })[];
  const money = new Map<string, MoneyRow>(runs.flatMap((r, i) => counted(r).flatMap((s) => rowsOf(s, lv).map((m) => [`${i}|${s.season}|${m.id}`, m] as const))));
  const joined = runs.flatMap((r, i) => counted(r).flatMap((s) => squadRows(s, lv).flatMap((c) => { const m = money.get(`${i}|${s.season}|${c.id}`); return m ? [{ c, m }] : []; })));
  const left = mergeTally(rows.map((r) => r.left)), gone = sum(LEFT_COUNT, (k) => left[k] ?? 0);
  const down = rows.filter((r) => r.prev && r.prev < lv && r.sep), up = rows.filter((r) => r.prev > lv && r.sep);
  const moving = (xs: SquadRow[]) => xs.filter((r) => r.may && r.sep!.players > 0), move = (xs: SquadRow[]) => mean(moving(xs).map((r) => r.may!.players / r.sep!.players));
  // Vereinstypen mit genug Fällen; der Typ „Aufsteiger“ kommt anfangs kaum vor
  const gaps = rankGaps(seasons, lv), styles = [...new Set(gaps.map((g) => g.row.style))].map((k) => gaps.filter((g) => g.row.style === k).map((g) => g.gap)).filter((x) => x.length >= FEW_CASES);
  const bids = (k: 'low' | 'rest', i: 0 | 1) => sum(rows, (r) => r.nov[k][i]), conv = (k: 'low' | 'rest') => (bids(k, 0) ? bids(k, 1) / bids(k, 0) : NaN);
  const months = (xs: SquadRow[]) => pct(sum(xs, (r) => r.months.ge2), sum(xs, (r) => r.months.n));
  // K18: Mäzenvereine in Saisons ohne Zuschuss gegen Vereine ohne Mäzen
  const patrons = joined.filter((x) => x.c.patron && !(x.m.src.subsidy > 0)).map((x) => x.c), others = rows.filter((r) => !r.patron), allPatrons = rows.filter((r) => r.patron);
  const behind = seasons.flatMap((s) => { const all = squadRows(s, lv).filter((r) => r.strength !== null); return [...new Set(all.map((r) => r.lid))].flatMap((k) => { const x = lagOfLast(all.filter((r) => r.lid === k).map((r) => r.strength!)); return Number.isFinite(x) ? [x] : []; }); });
  // A20: Preis gegen Spielerbudget, beide vom selben September, Saison 3 bis zur letzten (E7); nur Stärken und Gruppen, die in der Liga gehandelt werden
  const price = (q: number, g: string): number => {
    const { f, is } = PRICE_ROWS[g];
    if (share(deals, (d) => is(d) && Math.abs(d.q - q) <= 0.75) < 2) return NaN;
    return mean(runs.flatMap((r) => {
      const at = (s: Season | undefined) => { const p = s && r.data.flatMap((x) => x.market?.months ?? []).find((m) => m.m === `${s.season}-09`)?.base[f]?.[PRICE_POINTS.indexOf(q)], b = s ? squadRows(s, lv).filter((x) => x.sep).map((x) => x.sep!.players) : []; return p && b.length ? p / mean(b) : NaN; };
      const ch = r.data.length > 3 ? at(r.data.at(-1)) / at(r.data[2]) : NaN;
      return Number.isFinite(ch) ? [ch] : [];
    }));
  };
  // K32 e: jeder Vertrag am Spielerbudget der Saison, für die er gilt – die meisten entstehen von November bis Juli für die nächste
  const topDeal = runs.flatMap((r) => counted(r).flatMap((s) => { const own = new Map(squadRows(s, lv).map((c) => [c.id, c])); return r.data.flatMap((x) => dealsOf(x)).filter((d) => d.season === s.season).flatMap((d) => { const c = own.get(d.club); return c?.sep ? [(100 * d.sal) / Math.max(1, c.sep.players)] : []; }); }));
  const windows = runs.flatMap((r) => { const cs = counted(r); return Array.from({ length: Math.max(0, cs.length - 9) }, (_, i) => new Set(cs.slice(i, i + 10).flatMap((s) => s.leagues.find((l) => l.lv === lv)?.champions ?? [])).size); });
  // A6: Steigung je Welt und Saison, sonst mischt das Wachstum der Budgets mit
  const slopes = seasons.map((s) => slope(squadRows(s, lv).filter((r) => r.strength !== null && r.sep && r.sep.players > 0).map((r) => [Math.log(r.sep!.players), r.strength!]))).filter(Number.isFinite);
  const pointSlopes = seasons.map((s) => { const ppg = new Map(s.clubs.map((c) => [c.id, (c as { ppg?: number }).ppg])); return slope(squadRows(s, lv).flatMap((r): [number, number][] => { const y = ppg.get(r.id); return y !== undefined && r.sep && r.sep.players > 0 ? [[Math.log(r.sep.players), y]] : []; })); }).filter(Number.isFinite);
  const strong = lateDeals.filter((d) => d.q >= 12), fresh = strong.filter((d) => !d.ext), kept = strong.filter((d) => d.ext), squads = has('squad'), sep = has('sep'), promised = rows.filter((r) => r.final !== null && r.announced !== null), trust = has('trust'), planned = deals.filter((d) => d.over !== null);
  const signed = deals.filter((d) => !d.auto), ambitious = sep.filter((r) => r.sep.goal >= 3);
  /** Zuteilungen an Absteiger: Verein und Saison, für die der Vertrag gilt */
  const downAuto = seasons.flatMap((s) => { const ids = new Set(squadRows(s, lv).filter((r) => r.prev && r.prev < lv).map((r) => r.id)); return s.squads!.deals.filter((d) => d.auto && ids.has(d.club)); }).length;
  const seen = deals.filter((d) => d.seen !== null), swaps = sum(rows, (r) => r.release.n), wanted = sum(rows, (r) => Math.max(r.release.n, r.may?.swaps ?? 0)), core = has('core'), rich = late.flatMap((s) => richSquads(s, lv)).filter((r) => r.sep);
  // Reiches gegen armes Drittel: was sie bei mindestens zwei Bietern zahlen, und wie stark ihre Kader sind
  const third = seasons.map((s) => thirds(squadRows(s, lv))), pays = (i: 0 | 1) => mean(seasons.flatMap((s, k) => { const ids = new Set(third[k][i].map((r) => r.id)); return dealsOf(s, lv).filter((d) => d.all >= 2 && ids.has(d.club)).map((d) => d.ratio); }));
  const might = (i: 0 | 1) => mean(third.flatMap((t) => t[i].flatMap((r) => (r.strength === null ? [] : [r.strength]))));
  // Schere der Kader: Abstand in den letzten drei gegen Saison 2 bis 4 (Saison 1 ist die Startwelt)
  const gapOf = (s: Season) => { const [a, b] = thirds(squadRows(s, lv)), m = (t: SquadRow[]) => mean(t.flatMap((r) => (r.strength === null ? [] : [r.strength]))); return m(a) - m(b); };
  const opens = runs.flatMap((r) => { const x = r.data.length >= 8 ? mean(r.data.slice(-3).map(gapOf)) - mean(r.data.slice(1, 4).map(gapOf)) : NaN; return Number.isFinite(x) ? [x] : []; });
  // Gehälter: Anteil der bestbezahlten 15 % eines Kaders (`top`, `mid`, `low` = Schnitt der oberen 15, der mittleren 55 und der unteren 30 %)
  const topPay = mean(rows.flatMap((r) => { const q = r.squad; if (!q) return []; const all = 0.15 * q.top + 0.55 * q.mid + 0.3 * q.low; return all > 0 ? [(100 * 0.15 * q.top) / all] : []; }));
  const FD = ['F:i:b', 'D:i:b'], drifts = FD.flatMap((f) => [9, 10, 11, 12, 13].map((q) => priceDrift(runs, [f], [q]))).filter(Number.isFinite);
  const limits = mergeTally(seasons.flatMap((s) => (s.squads!.world.limits ? [s.squads!.world.limits] : []))), lim = (k: string) => limits[`${lv}|${k}`] ?? 0, limN = lim('ab Marktpreis') + lim('Regel') + lim('Geldgrenze');
  const lined = squads.filter((r) => r.squad.lined);
  // O-154: Talente der Liga 3 an der Entwicklungsgrenze, Vertrag ausgelaufen; wer mit dem eigenen Verein aufsteigt, hat sich nicht entschieden und zählt nicht
  const capped = lv === 3 ? mergeTally(runs.flatMap(counted).flatMap((s) => (s.squads?.world.capped ? [s.squads.world.capped] : []))) : {}, chose = ['aufgestiegen', 'anderer Drittligist', 'geblieben', 'ohne Verein hier'].reduce((t, k) => t + (capped[k] ?? 0), 0);
  const v: Record<string, number> = {
    ...Object.fromEntries(['', 'D'].flatMap((g) => [9, 10].flatMap((q) => [[`ksBase${q}${g}`, basePriceChange(runs, PRICE_ROWS[g].f, q)], [`ksLate${q}${g}`, basePriceChange(runs, PRICE_ROWS[g].f, q, true)]]))),
    ksDrift9: priceDrift(runs, FD, [9]), ksDrift10: priceDrift(runs, FD, [10]), ksDriftTop: priceDrift(runs, FD, [11, 12, 13]), ksDriftMax: drifts.length ? Math.max(...drifts.map(Math.abs)) : NaN,
    ksDriftG: priceDrift(runs, ['G:i:b'], [9, 10, 11, 12, 13]), ksDriftA: priceDrift(runs, ['F:a:b', 'D:a:b'], [9, 10, 11, 12, 13]),
    ksGapOpen: mean(opens), ksTopPay: topPay, ksRichRest: pct(sum(rich, (r) => Math.max(0, r.sep!.rest)), sum(rich, (r) => r.sep!.players)),
    ksCapUp: pct(capped.aufgestiegen ?? 0, chose), ksCapOther: pct(capped['anderer Drittligist'] ?? 0, chose),
    ksTypical: mean(runs.map((r) => typicalPrice(r, lv)).filter(Number.isFinite)),
    ksBidLate: lastAgainstFirst(runs, (s) => share(dealsOf(s, lv), (d) => d.n >= 2)), ksLow10: lastAgainstFirst(runs, (s) => s.squads?.world.low10?.[lv] ?? NaN),
    ksEarly: sum(seasons, (s) => dealsOf(s).filter(early).length) / seasons.length, ksExt: share(signed, (d) => !!d.ext), ksSummer: share(signed, (d) => ['07', '08'].includes(d.date.slice(5, 7))),
    ksRichBid: pays(0) - pays(1), ksRichGap: might(0) - might(1),
    ksLined: pct(sum(lined, (r) => r.squad.lined![0]), sum(lined, (r) => r.squad.lined![1])),
    ksLimRule: limN ? lim('Regel') : NaN, ksLimMoney: pct(lim('Geldgrenze'), limN),
    ksRoster: mean(squads.map((r) => r.squad.n)), ksReplace: pct(left.ersetzt ?? 0, gone), ksNew: mean(squads.map((r) => r.squad.newcomers)),
    ksBuys: mean(slopes) * Math.log(1.15), ksPoints: 52 * mean(pointSlopes) * Math.log(1.15),
    ...Object.fromEntries(Object.keys(PRICE_ROWS).flatMap((g) => [9, 11, 13].map((q) => [`ksPrice${q}${g}`, price(q, g)]))),
    ksRatio: quantile(deals.map((d) => d.ratio), 0.5), ksFloor: share(deals, (d) => d.ratio <= 0.8), ksDeal: mean(lateDeals.map((d) => d.ratio)),
    ksLost: (() => { const xs = sep.filter((r) => r.lost !== undefined); return pct(sum(xs, (r) => r.lost!), sum(xs, (r) => r.sep.players)); })(),
    ksSlots: pct(sum(sep, (r) => Math.min(25, r.sep.slots)), 25 * sep.length), ksCore: pct(sum(core, (r) => r.core[0]), sum(core, (r) => r.core[1])),
    ksStyle: styles.length ? Math.max(...styles.map((x) => Math.abs(mean(x)))) : NaN,
    ksBehind: share(behind, (x) => x >= BEHIND - 1e-9),
    ksKids: mean(rows.flatMap((r) => (r.kids === undefined ? [] : [r.kids]))),
    ksSponsor: mean(has('sponsor').map((r) => r.sponsor)),
    ksBonus: sum(joined, (x) => x.c.upside ?? 0) / (sum(joined, (x) => x.m.src.sponsorBonus ?? 0) || NaN),
    ksPatron: patrons.length ? months(patrons) - months(others) : NaN, ksPatronAll: allPatrons.length ? months(allPatrons) - months(others) : NaN,
    ksSwapGain: sum(rows, (r) => r.release.gain) / (swaps || NaN), ksSwapFee: pct(sum(joined, (x) => x.c.release.fee), -sum(joined, (x) => x.m.ist.players + x.m.ist.staff)), ksSwapDone: pct(swaps, wanted),
    ksDownPay: share(down.filter((r) => r.may), (r) => r.may!.signed <= r.may!.players), ksDownSlots: mean(down.flatMap((r) => (r.squad ? [r.squad.n] : []))), ksDownAuto: down.length ? downAuto / down.length : NaN, ksDownStage: share(down, (r) => r.months.ge2 > 0),
    ksThreat: conv('low') / (conv('rest') || NaN),
    ksGoalDown: share(promised, (r) => r.final! < r.announced!), ksTrust: mean(trust.map((r) => r.trust)), ksTrustBig: share(trust, (r) => r.trust >= 6),
    ksOver: share(planned, (d) => d.over! > 1.001), ksOver25: share(signed, (d) => d.ratio > 1.25), ksOver100: share(signed, (d) => d.ratio > 2), ksTopShare: share(topDeal, (x) => x > 20), ksTopDeal: topDeal.length ? Math.max(...topDeal) : NaN,
    ksOver4: share(signed, (d) => d.ratio > 4), ksTopRatio: signed.length ? Math.max(...signed.map((d) => d.ratio)) : NaN,
    ksPayYoung: mean(signed.filter((d) => d.age <= 21).map((d) => d.ratio)), ksPayStar: mean(signed.filter((d) => d.q >= 12).map((d) => d.ratio)),
    ...Object.fromEntries(FIELD.map((pos) => [`ksPay${pos}`, mean(signed.filter((d) => d.pos === pos).map((d) => d.ratio))])),
    ksFew: share(squads.filter((r) => r.squad.pos), (r) => Math.min(...r.squad.pos!) <= 2), ksForeign: pct(sum(squads, (r) => r.squad.foreign?.[0] ?? 0), sum(squads, (r) => r.squad.foreign?.[1] ?? 0)),
    ksRequests: pct(sum(joined, (x) => x.c.requests), sum(joined, (x) => x.m.revenue)),
    ksMoveDown: move(down), ksMoveUp: move(up),
    ksDynasty: sum(rows, (r) => r.dynasty) / seasons.length, ksChamps: mean(windows),
    ksBidders: share(fresh, (d) => d.all >= 2), ksBiddersExt: share(kept, (d) => d.all >= 2), ksRest: pct(sum(sep, (r) => Math.max(0, r.sep.rest)), sum(sep, (r) => r.sep.players)), ksShort: share(sep, (r) => r.sep.rest < 0),
    ksStage1: stageShare(runs, lv, 1), ksStage2: stageShare(runs, lv, 2),
    ksFlip: sum(runs, (r) => youthFlips(r, lv)) / Math.max(1, sum(runs, (r) => r.data.length - 1)),
    ksSuccess: mean(ambitious.map((r) => r.success)), ksMoved: movedShare(rich), ksSeen: mean(seen.map((d) => d.seen!)),
  };
  const n: Record<string, number> = {
    ksCapUp: chose, ksCapOther: chose, ksLined: sum(lined, (r) => r.squad.lined![1]), ksLimRule: limN, ksLimMoney: limN, ksExt: signed.length, ksSummer: signed.length,
    ksRoster: squads.length, ksReplace: gone, ksNew: squads.length, ksRatio: deals.length, ksFloor: deals.length, ksDeal: lateDeals.length, ksLost: sep.length, ksSlots: sep.length, ksCore: core.length, ksStyle: sum(styles, (x) => x.length), ksBehind: behind.length, ksSponsor: has('sponsor').length, ksBonus: joined.length,
    ksPatron: patrons.length, ksSwapGain: swaps, ksSwapFee: joined.length, ksSwapDone: wanted, ksDownPay: down.filter((r) => r.may).length, ksDownSlots: down.length, ksDownStage: down.length, ksThreat: Math.min(bids('low', 0), bids('rest', 0)), ksGoalDown: promised.length, ksTrust: trust.length, ksTrustBig: trust.length,
    ksOver: planned.length, ksOver25: signed.length, ksOver100: signed.length, ksOver4: signed.length, ksTopRatio: signed.length, ksFew: squads.length, ksForeign: sum(squads, (r) => r.squad.foreign?.[1] ?? 0), ksTopShare: topDeal.length, ksTopDeal: topDeal.length, ksRequests: joined.length, ksMoveDown: moving(down).length, ksMoveUp: moving(up).length, ksBidders: fresh.length, ksBiddersExt: kept.length, ksRest: sep.length, ksShort: sep.length, ksMoved: rich.length, ksSeen: seen.length,
  };
  return { v, n };
}

/** Bestand nach Position, Herkunft, Alter (N5) */
export const STOCK = ['Stürmer', 'Verteidiger', 'Torhüter', 'Deutsche', 'Ausländer', 'bis 23', '24–30', 'ab 31', 'Deutsche bis 23 ab Stärke 10'];
type Out = (string | number | null)[];
/** K4: Bestand der letzten Saison gegen Saison 3 – davor läuft der Übergang aus der Startwelt */
export function stockChange(r: Run, f: 'bands' | 'stock', k: string): number {
  const a = r.data[2]?.squads?.world[f][k], b = r.data.at(-1)?.squads?.world[f][k];
  return a && b && r.data.length > 3 ? b / a : NaN;
}

/** Vereinsmonate in Sparstufe `from` oder höher, in % */
export function stageShare(runs: Run[], lv: number, from: 1 | 2): number {
  const m = runs.flatMap(counted).flatMap((s) => squadRows(s, lv)).map((r) => r.months);
  return pct(sum(m, (x) => (from === 1 ? x.ge1 : x.ge2)), sum(m, (x) => x.n));
}
/** Zeilen für die ganze Welt; `exact` = feste Regel, jeder Verstoß ist rot */
export function squadWorldRows(runs: Run[]): Out[] {
  const all = runs.flatMap((r) => r.data), seasons = runs.flatMap(counted).filter((s) => s.squads);
  if (!seasons.length) return [];
  const G = 'Kader und Markt (Welt)', out: Out[] = [], W = seasons.map((s) => s.squads!.world), rows = seasons.flatMap((s) => s.squads!.clubs), deals = seasons.flatMap((s) => s.squads!.deals);
  /** Richtwert ohne Ampel (A-138); `n` = Fallzahl einer Quote, `worlds` = Wert je Welt bei Verlaufszeilen, `free` = auch ohne Richtwert */
  const band = (label: string, unit: string, v: number, lo: number, hi: number, note = '', o: { n?: number; worlds?: number[]; free?: boolean } = {}) => {
    const range = lo <= 0 ? `höchstens ${hi}` : hi >= 999 ? `mind. ${lo}` : `${lo} bis ${hi}`;
    out.push([G, label, unit, 'alle Ligen', Number.isFinite(v) ? v : null, o.free ? 'ohne Ziel' : `ohne Ziel (Richtwert ${range})`, 'Info', note, o.n ?? null, o.worlds && !o.free ? worstWorld(o.worlds, lo, hi) : null]);
  };
  const free = (label: string, unit: string, v: number, note: string, n?: number) => band(label, unit, v, 0, 0, note, { n, free: true });
  /** feste Regel: `n` Verstöße unter `checked` geprüften Fällen; ohne geprüfte Fälle kein Urteil */
  const exact = (label: string, n: number, checked: number, note = '') => out.push([G, label, 'Fälle', 'alle Ligen', checked ? n : null, '0 Verstöße', !checked ? 'keine Daten' : n ? 'rot' : 'grün', note, checked, null]);
  const worldsAll = all.flatMap((s) => (s.squads ? [s.squads.world] : [])), broken = mergeTally(worldsAll.map((w) => w.ruleBreaks)), rowsAll = all.flatMap((s) => s.squads?.clubs ?? []);
  const stock = (f: 'bands' | 'stock', k: string) => runs.map((r) => stockChange(r, f, k)).filter(Number.isFinite);
  for (const k of ['7–8', '9–10']) { const x = stock('bands', k); band(`Spieler der Stärke ${k}: letzte Saison ÷ Saison 3`, '', mean(x), 0.9, 1.1, 'K4', { worlds: x }); }
  for (const k of STOCK) free(`Spieler, ${k}: letzte Saison ÷ Saison 3`, '', mean(stock('stock', k)), 'K4, N5');
  band('Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer', '', mean(seasons.map((s) => s.moves.filter(([f, t, q, age]) => t > f && q >= 12.5 && age < 30).length)), 0, 1, 'A27, E9');
  const exp = W.map((w) => w.expired).filter((x) => x[1]);
  band('Gebote, die am 1. August verfallen', '%', pct(sum(exp, (x) => x[0]), sum(exp, (x) => x[1])), 0, 5, 'K31 b', { n: sum(exp, (x) => x[1]) });
  const back = (k: string) => sum(W, (w) => w.offers[`Rückzug ${k}`] ?? 0);
  free('Gebote, die die KI nach dem Maiplan zurückzieht, je Saison', '', (back('kein Platz') + back('zu teuer')) / W.length, `L28; kein Platz ${back('kein Platz')}, zu teuer ${back('zu teuer')}`, W.length);
  const signed = deals.filter((d) => !d.auto).length, open = sum(W, (w) => w.undecided), auto = deals.filter((d) => d.auto);
  band('Stichtage ohne Zusage', '%', pct(open, open + signed), 0, 10, 'K47 b; Grenze unsicher (E13)', { n: open + signed });
  band('Vom Saisonwechsel zugeteilte Spieler je Verein', '', auto.length / Math.max(1, rows.length), 0, 1, 'K31 d', { n: rows.length });
  free('Zugeteilt ohne offenen Platz im Plan, je Verein', '', auto.filter((d) => d.noSlot).length / Math.max(1, rows.length), 'K31 d', auto.length);
  free('Notfall-Nachwuchs am Saisonwechsel, je Verein', '', sum(W, (w) => w.in['Notfall-Nachwuchs'] ?? 0) / Math.max(1, rows.length), 'K31 d; Lückenfüller aus der eigenen Akademie (A-100)', rows.length);
  const fills = W.map((w) => w.fill).filter((x): x is NonNullable<typeof x> => !!x), filled = sum(W, (w) => w.in['Notfall-Nachwuchs'] ?? 0), replaced = sum(fills, (f) => f.swapped), perClub = Math.max(1, rows.length);
  free('Davon in der Saison durch einen Stärkeren vom Markt ersetzt', '%', pct(replaced, filled), `A-100; ${sum(fills, (f) => f.stay)} blieben am Markt`, filled);
  free('Vereine mit mehr als fünf Lückenfüllern am 1. September', '%', (100 * sum(fills, (f) => f.many)) / perClub, `A-100; insgesamt ${sum(fills, (f) => f.sep)} Lückenfüller`, rows.length);
  const freeN = W.map((w) => w.free).filter((x): x is NonNullable<typeof x> => !!x);
  free('Vereinslose am 1. September je Welt', '', mean(freeN.flatMap((x) => (x.sep === undefined ? [] : [x.sep]))), 'A-98', freeN.length);
  free('Vereinslose Anfang Dezember je Welt', '', mean(freeN.flatMap((x) => (x.dec === undefined ? [] : [x.dec]))), 'A-98', freeN.length);
  // A-100: Kauft die KI im Winter zu teuer, um Lücken zu füllen?
  for (const [name, ms] of [['Juli', ['07']], ['August bis Oktober', ['08', '09', '10']], ['November bis Februar', ['11', '12', '01', '02']]] as [string, string[]][]) {
    const xs = deals.filter((d) => !d.auto && !d.ext && ms.includes(d.date.slice(5, 7)) && (name === 'Juli' || d.now === 1));
    free(`Neuzugänge ${name}: Gehalt ÷ Basispreis`, '×', mean(xs.map((d) => d.ratio)), 'A-100', xs.length);
  }
  // O-120: Greift der Sanierungsfall, wenn ein Verein tief im Minus steht?
  const deep = seasons.flatMap((s) => s.money ?? []).filter((m) => m.end < -0.08 * m.revenue).length, cases = sum(seasons, (s) => (s as { restructuring?: number }).restructuring ?? 0);
  free('Vereine, deren Konto die Saison mit mehr als 8 % vom Umsatz im Minus beendet, je Saison', '', deep / seasons.length, 'O-120', deep);
  free('Sanierungsfälle je Saison', '', cases / seasons.length, 'O-120', cases);
  const debts = lowerSpells(runs, (m) => m.end < -0.08 * m.revenue);
  free('Vereine länger als zwei Saisons in Folge mit mehr als 8 % vom Umsatz im Minus, je Welt', '', debts.filter((n) => n > 2).length / Math.max(1, runs.length), `O-120; längste Strecke ${debts.length ? Math.max(...debts) : 0} Saisons`, debts.length);
  const spells = lowerSpells(runs);
  band('Unter der Kontountergrenze: Saisons in Folge', '', mean(spells), 0, 2, 'K13; am Laufende offene Fälle zählen mit, so lang sie sind', { n: spells.length });
  // K51: Wer ohne Angebot geht, senkt den Basispreis (L5), steht aber in keinem Abschluss
  const none = sum(seasons, (s) => sum(Object.values(s.market?.gone ?? {}), (x) => x));
  free('Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison', '', none / seasons.length, 'K51', none);
  band('Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3', '×', goalieEdge(runs), 0, 2, 'A21, A-110; nicht das bezahlte Gehalt');
  // feste Regeln
  const promised = rows.filter((r) => r.may && r.announced && r.may.announcedNeed !== null), placed = auto.filter((d) => d.over !== null), long = deals.filter((d) => d.long !== null), swapped = rows.filter((r) => r.release.n > 0 || (r.tooMany ?? 0) > 0);
  exact('Vereine über der Ausländergrenze am 1. September', broken['Ausländer über dem Limit'] ?? 0, rowsAll.length, 'A23; Aufgebot je Spiel: Dauerprüfungen in t10.md');
  exact('Zuteilung am Saisonwechsel über dem „bis“ des Platzes', placed.filter((d) => d.over! > 1.001).length, placed.length, 'K31 d');
  exact('Mehrjahresverträge über dem dauerhaften Geld', long.filter((d) => d.long).length, long.length, 'K32 f');
  exact('Rückkehr zum Verein für die Saison nach einer Aufhebung', broken['Rückkehr nach Aufhebung'] ?? 0, sum(worldsAll, (w) => w.releases), 'K19 d');
  exact('5-Sterne-Talente ohne Verein verschwunden', broken['5-Sterne-Talent weg'] ?? 0, sum(worldsAll, (w) => sum(Object.values(w.talents), (x) => x)), 'K5; geprüft: alle Talente eines Sommers');
  exact('Ungültige Ligaverträge nach dem 1. August', sum(rows, (r) => r.squad?.badLeague ?? 0), sum(rows, (r) => r.squad?.leagueClause ?? 0), 'K25 e');
  const threat = worldsAll.map((w) => w.danger).filter((x) => !!x);
  exact('Neue Gebote ohne Ligavertrag aus Abstiegsgefahr', sum(threat, (x) => x.bad), sum(threat, (x) => x.n), `K25 f, L29; geprüft: ${sum(threat, (x) => x.n)}, davon nach der Hauptrunde ${sum(threat, (x) => x.post)}`);
  exact('Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt)', promised.filter((r) => r.may!.real < r.may!.announcedNeed! - 0.5).length, promised.length, 'K45');
  exact('Austausch: alter und neuer Spieler am 31. Juli beide unter Vertrag', swapped.filter((r) => (r.tooMany ?? 0) > 0).length, swapped.length, 'K48');
  exact('Vereinswochen unter der Mindestbesetzung', sum(W, (w) => w.underMin), sum(W, (w) => w.clubWeeks), 'A12');
  return out;
}

/** A21: Wirkung je € der Torhüter gegen Stürmer aus den Basispreisen (Stärke 9–13), Mittel ab Saison 3 */
export function goalieEdge(runs: Run[]): number {
  const C = CONFIG, STARTS = 0.8; // Einsatzanteil des Stammtorhüters wie in scripts/t14-preis.ts
  const g = C.TEAM_GOALIE_SHARE * STARTS, f = ((1 - C.TEAM_GOALIE_SHARE) * (1 - C.TEAM_DEF_SHARE)) / 12;
  return mean(runs.flatMap((r) => later(r).flatMap((s) => (s.market?.months ?? []).flatMap((m) => [9, 10, 11, 12, 13].map((q) => { const i = PRICE_POINTS.indexOf(q); return (g / m.base['G:i:b'][i]) / (f / m.base['F:i:b'][i]); })))));
}
/** A18 c: Änderung des Preises bei Stärke 11 von Saison 3 bis zuletzt, stärkste gegen schwächste Gruppe */
export function groupDrift(runs: Run[]): number {
  const c = priceCurves(runs.map((r) => ({ ...r, data: later(r) })));
  if (!c || c.x.length < 13) return NaN;
  const i = PRICE_POINTS.indexOf(11), ch = Object.values(c.base).map((x) => { const v = x[i].filter((y): y is number => y !== null); return v.at(-1)! / v[0]; });
  return Math.max(...ch) / Math.min(...ch);
}

/** Vier Grenzen aus E10 – immer vorlegen, auch wenn sie grün sind (Matthias 24.12.2026) */
export function e10Rows(runs: Run[]): { label: string; value: string; goal: string; ok: boolean | null }[] {
  const seasons = runs.flatMap(counted).filter((s) => s.squads);
  const reasons = Object.entries(mergeTally(seasons.map((s) => s.squads!.world.reasons))).sort((a, b) => b[1] - a[1]), total = sum(reasons, (x) => x[1]);
  const contested = seasons.flatMap((s) => dealsOf(s)).filter((d) => d.why), whys: Tally = {};
  for (const d of contested) whys[d.why!] = (whys[d.why!] ?? 0) + 1;
  const top = Object.entries(whys).sort((a, b) => b[1] - a[1])[0];
  const k18 = (lv: number) => { const xs = seasons.map((s) => (s as { k18?: { games: Record<number, { contract: number; up: number; temp: number; empty: number }> } }).k18?.games[lv]).filter((x) => !!x); return pct(sum(xs, (x) => x!.temp), sum(xs, (x) => x!.contract + x!.up + x!.temp + x!.empty)); };
  const temp = [1, 2].map(k18), f = (v: number) => (Number.isFinite(v) ? v.toFixed(1).replace('.', ',') : '–');
  const budget = reasons.filter(([k]) => k === 'Budget').reduce((t, x) => t + x[1], 0), t = topShare();
  function topShare() { return top ? pct(top[1], contested.length) : NaN; }
  return [
    { label: 'A11 Häufigster letzter Grund an Plätzen, die am 1. September frei sind', value: reasons.length ? `${reasons[0][0]} ${f(pct(reasons[0][1], total))} %; Budget ${f(pct(budget, total))} % von ${total}` : '–', goal: 'ohne Ziel (A-126)', ok: null },
    { label: 'A26 Häufigster Grund für die Wahl zwischen zwei Angeboten', value: top ? `${WHY[top[0]] ?? top[0]} ${f(t)} % von ${contested.length}` : '–', goal: 'höchstens 60 %', ok: top ? t <= 60 : null },
    { label: 'A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2)', value: `${f(temp[0])} / ${f(temp[1])} %`, goal: 'höchstens 5 %', ok: temp.every(Number.isFinite) ? temp.every((x) => x <= 5) : null },
  ];
}
/** Gründe der Spieler in Worten (Teile des Nutzens eines Angebots) */
export const WHY: Record<string, string> = {
  money: 'Gehalt', role: 'Rolle', sport: 'sportliche Aussicht', security: 'Vertragslänge', clauses: 'Klauseln', promises: 'Versprechen', fans: 'Fans', prestige: 'Liga', stepDown: 'Abstieg in tiefere Liga', capWish: 'will höher spielen', climb: 'Aufstieg',
  abroad: 'Fremde', clubMan: 'Vereinsmensch', loyalty: 'Treue', homegrown: 'Eigengewächs', locker: 'Kabine', noise: 'Bauchgefühl', calm: 'Ruhe im Verein', friend: 'bester Freund',
};
