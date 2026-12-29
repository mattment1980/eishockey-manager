/**
 * T-14 Schicht 6: Auswertung der Messfühler aus `economy.ts` (mit `money.ts`, `squads.ts` und den Vereinszeilen) – Zielzeilen `ke…` je Liga, Bänder in
 * `analyse.ts` `T`; dazu der Bericht `schicht6.md`. Zeilen über alle Ligen stehen bei Liga 1 (kleine Fallzahlen).
 */
import { CONFIG } from '@ehm/core';
import type { Run, Season, Target } from './analyse.ts';
import type { EcoRow } from './economy.ts';
import { quantile, rowsOf, total, type MoneyRow } from './money.ts';
import { judge, type Measures } from './verdict.ts';

const sum = <X>(xs: X[], f: (x: X) => number) => xs.reduce((t, x) => t + f(x), 0);
const mean = (xs: number[]) => (xs.length ? sum(xs, (x) => x) / xs.length : NaN);
const med = (xs: number[]) => quantile(xs, 0.5);
const pct = (n: number, of: number) => (of ? (100 * n) / of : NaN);
const GOALS = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
/** Mindestaufbau, ab dem A7 zählt: Anteil am Umsatz. Darunter überdeckt das Rauschen eines Jahres den Plan */
const BUILD_MIN = 0.01;
/** tiefes Minus (A17): Anteil am Umsatz; Halle meist ausverkauft (A21); viele Playoffs (A31) */
const DEEP = 0.08, OFTEN_FULL = 0.5, QF_SEASONS = 8, QF_TITLES = 1, DYN_TITLES = 3, DYN_MORE = 3;
/** Krise das ganze Jahr: so viele Monate in Sparstufe 2 oder höher */
const CRISIS_MONTHS = 11;
/** Durchgereicht: Schulden ab diesem Anteil am Umsatz zählen als hoch, in so vielen Saisons */
const HIGH_DEBT = 0.05, HIGH_DEBT_SEASONS = 2;

type ClubEnd = Season['clubs'][number] & { fans?: number; post?: number; ppg?: number; venue?: { own: string; seats: number; soldOut: number; opRent?: number; pays?: 0 | 1 } | null; biz?: { opRent?: number; items?: Record<string, number> } | null };
/** Verein in einer Saison mit allem, was die Fühler hergeben */
export type EcoCase = { run: number; i: number; id: string; lv: number; e: EcoRow; m: MoneyRow; c: ClubEnd; situation: string | null };
const key = (run: number, i: number, id: string) => `${run}|${i}|${id}`;

export function ecoCases(runs: Run[]): { all: EcoCase[]; at: (x: EcoCase, d: number) => EcoCase | undefined } {
  const all = runs.flatMap((r, run) => r.data.flatMap((s, i) => {
    const eco = new Map((s.economy ?? []).map((e) => [e.id, e])), club = new Map(s.clubs.map((c) => [c.id, c as ClubEnd])), sit = new Map((s.squads?.clubs ?? []).map((q) => [q.id, q.may?.situation ?? null]));
    return (s.money ?? []).flatMap((m) => { const e = eco.get(m.id), c = club.get(m.id); return e && c ? [{ run, i, id: m.id, lv: m.lv, e, m, c, situation: sit.get(m.id) ?? null }] : []; });
  }));
  const by = new Map(all.map((x) => [key(x.run, x.i, x.id), x]));
  return { all, at: (x, d) => by.get(key(x.run, x.i + d, x.id)) };
}

type Order = { run: number; i: number; id: string; lv: number; key: string; cost: number; funding: string };
const ordersOf = (runs: Run[]): Order[] => runs.flatMap((r, run) => r.data.flatMap((s, i) => (s.venueOrders ?? []).map((o) => ({ ...o, run, i }))));

/** Tribünen mit zwei Folgesaisons in derselben Liga (A24): Mehreinnahme je Jahr aus Tickets und Catering über dem Ligatrend, geteilt durch die Rate */
export function standYields(runs: Run[]): { run: number; i: number; id: string; lv: number; cost: number; gain: number; ratio: number }[] {
  const { all, at } = ecoCases(runs), by = new Map(all.map((x) => [key(x.run, x.i, x.id), x])), gate = (x: EcoCase | undefined) => x?.e.book?.gate;
  const trend = new Map<string, number>();
  for (const lv of [1, 2, 3]) for (const i of new Set(all.map((x) => x.i))) {
    const xs = all.filter((x) => x.i === i && x.lv === lv && at(x, 1)?.lv === lv && gate(x) && gate(at(x, 1)));
    trend.set(`${lv}|${i}`, sum(xs, (x) => gate(at(x, 1))!) / Math.max(1, sum(xs, (x) => gate(x)!)));
  }
  const V = CONFIG.VENUE.LOAN, rate = (cost: number) => (cost * V.RATE) / (1 - (1 + V.RATE) ** -V.YEARS.stand);
  return ordersOf(runs).filter((o) => o.key.startsWith('block:') && o.funding !== 'operator').flatMap((o) => {
    const a = by.get(key(o.run, o.i, o.id)), b = a && at(a, 1), c = a && at(a, 2);
    if (!a || !b || !c || a.lv !== b.lv || b.lv !== c.lv || !gate(a) || !gate(b) || !gate(c)) return [];
    const base = gate(a)! * trend.get(`${a.lv}|${a.i}`)!, gain = (gate(b)! - base + gate(c)! - base * trend.get(`${a.lv}|${b.i}`)!) / 2;
    return [{ run: o.run, i: o.i, id: o.id, lv: a.lv, cost: o.cost, gain, ratio: gain / rate(o.cost) }];
  });
}

/** Bausumme auf dem Vereinsgelände über den Lauf (A31): Viertelfinalisten und Dauermeister unter den Vereinen, die immer in Liga 1 waren */
export function groundsBuilders(runs: Run[]): { run: number; id: string; quarter: number; final: number; titles: number; sum: number }[] {
  const { all } = ecoCases(runs), clubs = new Map<string, EcoCase[]>();
  for (const x of all) clubs.set(`${x.run}|${x.id}`, [...(clubs.get(`${x.run}|${x.id}`) ?? []), x]);
  return [...clubs.values()].filter((xs) => xs.length === runs[xs[0].run].data.length && xs.length >= 10 && xs.every((x) => x.lv === 1)).map((xs) => {
    // Das Halbfinale steht nicht in den Vereinszeilen, nur Playoffs, Finale und Titel: Dauermeister heißt hier drei Titel und drei weitere Playoffs
    const at = (n: number) => xs.filter((x) => (x.c.post ?? 0) >= n).length;
    return { run: xs[0].run, id: xs[0].id, quarter: at(1), final: at(2), titles: xs.filter((x) => x.c.champion).length, sum: sum(xs, (x) => x.e.book?.grounds ?? 0) };
  });
}

/** Zielwerte `ke…` einer Ligaebene; ohne Messfühler leer */
export function economyMeasures(runs: Run[], lv: number): Measures {
  const { all, at } = ecoCases(runs), long = runs.some((r) => r.data.length > 1);
  if (!all.length) return { v: {}, n: {} };
  const v: Record<string, number> = {}, n: Record<string, number> = {};
  const set = (k: string, val: number, cases?: number) => { v[k] = val; if (cases !== undefined) n[k] = cases; };
  const quota = <X>(k: string, xs: X[], f: (x: X) => boolean) => set(k, pct(xs.filter(f).length, xs.length), xs.length);
  // gezählt ohne die erste Saison; ohne Abschlussbilanz nur dort, wo es dasteht
  const seen = all.filter((x) => (!long || x.i > 0)), mine = seen.filter((x) => x.lv === lv), closed = mine.filter((x) => !x.m.open && x.e.book), rev = (x: EcoCase) => Math.max(1, x.m.revenue);
  const result = (x: EcoCase) => (100 * (x.m.end - x.m.start)) / rev(x), ups = closed.filter((x) => x.e.prev !== null && x.e.prev > lv), downs = closed.filter((x) => x.e.prev !== null && x.e.prev < lv);

  // --- Finanzplan und Konto
  set('keResMed', med(closed.map(result)));
  set('keResLow', quantile(closed.map(result), 0.1));
  const loss = closed.filter((x) => x.m.end < x.m.start && x.m.plan);
  quota('keLossPlan', loss, (x) => total(x.m.plan!) < -0.005 * rev(x));
  set('keLower', med(closed.filter((x) => x.m.lower !== null).map((x) => (100 * x.m.lower!) / rev(x))));
  const planned = closed.filter((x) => x.m.planEnd !== null);
  set('kePlanEnd', med(planned.map((x) => (100 * (x.m.end - x.m.planEnd!)) / rev(x))));
  quota('keKept', planned, (x) => x.m.end >= x.m.planEnd!);
  const flat = CONFIG.EVT.PLAN_SHARE, over = (x: EcoCase) => { const b = x.e.book!; return b.fines + b.release + b.severance + b.admin + b.medical - (x.e.sep?.medical ?? 0); };
  set('keUnplanned', sum(closed, over) / Math.max(1, flat * sum(closed, rev)));
  set('keUnplannedShare', pct(sum(closed, over), sum(closed, rev)));
  set('keMedical', sum(closed, (x) => x.e.book!.medical) / Math.max(1, sum(closed, (x) => x.e.sep?.medical ?? 0)));
  const gateGap = (xs: EcoCase[]) => { const p = sum(xs, (x) => x.e.sep?.gate ?? 0); return p ? 100 * (sum(xs, (x) => x.e.book!.gate) / p - 1) : NaN; };
  set('keGateUp', gateGap(ups), ups.length); set('keGateDown', gateGap(downs), downs.length);
  set('keGateRest', gateGap(closed.filter((x) => x.e.prev === lv)));
  const jan = mine.filter((x) => x.e.jan);
  set('keJan', med(jan.map((x) => (100 * Math.abs(x.m.end - x.e.jan!.mid)) / rev(x))));
  quota('keJanIn', jan, (x) => x.m.end >= x.e.jan!.low && x.m.end <= x.e.jan!.high);
  const fans = mine.filter((x) => x.e.sep && x.e.came);
  set('keFansPlan', med(fans.map((x) => 100 * (x.e.came! / Math.max(1, x.e.sep!.fans) - 1))));

  // --- Sparstufen
  quota('keFlap', mine, (x) => x.e.flap >= 5);
  const goals = mine.filter((x) => x.e.sep?.goal && x.c.goalOk !== undefined), saving = goals.filter((x) => x.e.sep!.stage >= 1);
  quota('keGoalSave', saving, (x) => !!x.c.goalOk);
  quota('keGoalFree', goals.filter((x) => !x.e.sep!.stage), (x) => !!x.c.goalOk);
  quota('keGoalHigh', saving, (x) => GOALS.indexOf(x.e.sep!.goal!) >= 3);
  const seasons = new Set(mine.map((x) => `${x.run}|${x.i}`)).size, perSeason = (f: (x: EcoCase) => number) => sum(mine, f) / Math.max(1, seasons);
  set('keTitles', perSeason((x) => (x.e.sep?.goal === 'title' ? 1 : 0)));
  set('keWaiver', perSeason((x) => x.e.waiver)); set('keRescue', perSeason((x) => x.e.rescue)); set('keSanction', perSeason((x) => x.e.sanctions.block + x.e.sanctions.ghost));

  // --- Kredite und Bauen
  const loans = mine.flatMap((x) => x.e.loans.map((l) => ({ ...l, x })));
  const free = loans.filter((l) => l.kind !== 'licence'), eps = 1.001, V = CONFIG.VENUE, A = CONFIG.AI_VENUE, big = (l: { label: string }) => /Neubau|Kauf|Übernahme/.test(l.label);
  // Regel beim Bestellen (E3, W2): Halle, Halle und Akademie, Abstiegs-Check; Lizenzauflagen der Halle und das Leistungszentrum als Auflage sind ausgenommen
  set('keLoanBad', free.filter((l) => !big(l) && ((l.kind !== 'academy' && (l.hall > A.LOAN_SHARE * eps || l.all > V.LOAN_MAX_SHARE * eps)) || (l.kind === 'academy' && l.label !== 'center' && l.all > V.LOAN_MAX_SHARE * eps)
    || (l.kind === 'stand' && l.goal === 'survival' && l.down > A.STAND_LOAN_DOWN * eps))).length);
  set('keLicBad', loans.filter((l) => l.wrong).length);
  set('keRatesMax', Math.max(0, ...mine.map((x) => (100 * x.e.rates[1]) / rev(x)))); quota('keRates8', mine, (x) => x.e.rates[1] > 0.08 * rev(x));
  const rent = mine.filter((x) => x.c.venue?.own === 'operator');
  set('keOpRent', med(rent.map((x) => (100 * (x.c.biz?.opRent ?? 0)) / rev(x))), rent.length);
  set('keDormant', mean(mine.map((x) => x.e.dormant)));

  // --- Zuschauer, Sponsoren
  const sep = mine.filter((x) => x.e.sep), stepped = sep.filter((x) => x.e.sep!.step !== null);
  set('kePrice', med(sep.map((x) => x.e.sep!.price)));
  quota('kePriceUp', stepped, (x) => x.e.sep!.step! > 0); quota('kePriceDown', stepped, (x) => x.e.sep!.step! < 0);
  const fansAt = (r: number, i: number) => mean(all.filter((x) => x.run === r && x.i === i && x.lv === lv).map((x) => x.c.fans ?? NaN));
  set('keFans', mean(runs.map((r, k) => (r.data.length > 1 ? fansAt(k, r.data.length - 1) - fansAt(k, 0) : NaN)).filter(Number.isFinite)));
  set('keSlots', pct(sum(sep, (x) => x.e.sep!.slots[0]), sum(sep, (x) => x.e.sep!.slots[1]))); set('keQuits', mean(mine.map((x) => x.e.quits)));
  const poor = (dir: 1 | -1, f: (x: EcoCase) => number) => { const g = new Map<string, EcoCase[]>(); for (const x of closed) g.set(`${x.run}|${x.i}|${(x.c as { lid?: string }).lid ?? ''}`, [...(g.get(`${x.run}|${x.i}|${(x.c as { lid?: string }).lid ?? ''}`) ?? []), x]); return mean([...g.values()].flatMap((xs) => [...xs].sort((a, b) => dir * (b.m.revenue - a.m.revenue)).slice(0, 4).map(f))); };
  set('kePoGap', poor(1, (x) => x.e.book!.playoffs) / Math.max(1, poor(-1, (x) => x.e.book!.playoffs)));
  set('keFundGap', (poor(1, (x) => x.e.book!.fund) - poor(-1, (x) => x.e.book!.fund)) / 1000);
  // Stärke der vier Umsatzstärksten gegen die vier Schwächsten: Mittel und Änderung (S6)
  const strengthGap = (r: number, i: number) => {
    const g = new Map<string, EcoCase[]>();
    for (const x of all) if (x.run === r && x.i === i && x.lv === lv && x.c.strength !== null) { const l = (x.c as { lid?: string }).lid ?? ''; g.set(l, [...(g.get(l) ?? []), x]); }
    return mean([...g.values()].filter((xs) => xs.length >= 8).map((xs) => { const s = [...xs].sort((a, b) => b.m.revenue - a.m.revenue); return mean(s.slice(0, 4).map((x) => x.c.strength!)) - mean(s.slice(-4).map((x) => x.c.strength!)); }));
  };
  set('keGap', mean(runs.flatMap((r, k) => r.data.map((_, i) => (i || !long ? strengthGap(k, i) : NaN))).filter(Number.isFinite)));
  set('keGapTrend', mean(runs.map((r, k) => { const L = r.data.length; return L < 7 ? NaN : mean([1, 2, 3].map((d) => strengthGap(k, L - d))) - mean([1, 2, 3].map((d) => strengthGap(k, d))); }).filter(Number.isFinite)));

  // --- Kosten
  const cost = (f: (x: EcoCase) => number) => pct(sum(closed, f), sum(closed, rev));
  set('keFixed', cost((x) => x.e.book!.fixed)); set('keSever', cost((x) => x.e.book!.release + x.e.book!.severance));
  set('keEvents', med(closed.map((x) => (-100 * x.e.book!.admin) / rev(x)))); set('keEventsLow', quantile(closed.map((x) => (-100 * x.e.book!.admin) / rev(x)), 0.1));

  // --- Lagen
  set('keUpYear', mean(ups.map(result)), ups.length);
  const league = (x: EcoCase) => mean(all.filter((y) => y.run === x.run && y.i === x.i && y.lv === x.lv && !y.m.open).map((y) => y.m.revenue));
  const nth = (k: number) => ups.map((x) => ({ x, y: at(x, k - 1) })).filter(({ x, y }) => y && !y.m.open && Array.from({ length: k }, (_, d) => at(x, d)).every((z) => z?.lv === lv)).map(({ y }) => (100 * y!.m.revenue) / league(y!));
  set('keYear1', med(nth(1)), nth(1).length); set('keYear4', med(nth(4)));
  const fresh = mine.filter((x) => x.e.prev === null && x.i > 0), young = [0, 1, 2].flatMap((d) => fresh.map((x) => at(x, d)).filter((y): y is EcoCase => !!y));
  quota('keNew', young, (x) => { const q = runs[x.run].data[x.i].squads?.clubs.find((c) => c.id === x.id); return (q?.months.ge2 ?? 0) > 0; });
  set('keCapital', mean(fresh.map((x) => (x.e.book?.capital ?? 0) / 1000)), undefined);
  const gone = mine.filter((x) => x.m.open);
  set('keGone', sum(gone, (x) => x.m.end) / 1000 / Math.max(1, seasons)); set('keGoneDebt', sum(gone, (x) => x.e.debt) / 1000 / Math.max(1, seasons));
  const last3 = [...new Set(closed.map((x) => `${x.run}|${x.i}`))].flatMap((k) => closed.filter((x) => `${x.run}|${x.i}` === k).sort((a, b) => a.m.revenue - b.m.revenue).slice(0, 3));
  set('kePoor', med(last3.map(result)));

  // --- Schulden und Krise (A-149): Abstieg, Entschuldung, Leistung gegen den Kader
  const owing = closed.filter((x) => x.m.start < 0), noDebt = closed.filter((x) => x.m.start >= 0), fell = (x: EcoCase) => at(x, 1)!.lv > lv, kept = (xs: EcoCase[]) => xs.filter((x) => at(x, 1));
  quota('keDownDebt', kept(owing), fell); quota('keDownFree', kept(noDebt), fell);
  const starts = owing.filter((x) => (at(x, -1)?.m.start ?? 0) >= 0 && x.i + 2 < runs[x.run].data.length);
  quota('keDebtFree', starts, (x) => [0, 1, 2].some((d) => (at(x, d)?.m.end ?? -1) >= 0));
  const months = (x: EcoCase | undefined) => (x ? runs[x.run].data[x.i].squads?.clubs.find((c) => c.id === x.id)?.months.ge2 ?? 0 : 0);
  const stuck = closed.filter((x) => months(x) >= CRISIS_MONTHS);
  set('keCrisis', pct(stuck.length, closed.length), stuck.length);
  const youth = (xs: EcoCase[]) => pct(sum(xs, (x) => -(x.c.biz?.items?.youth ?? 0)), sum(xs, rev));
  set('keYouthCrisis', youth(stuck), stuck.length); set('keYouthRest', youth(closed.filter((x) => !months(x))));
  // Punkte je Spiel über dem, was die Kaderstärke in dieser Liga im Mittel bringt; Krise im Vorjahr, damit nicht das Ergebnis selbst auswählt
  const played = closed.filter((x) => x.c.ppg !== undefined && x.c.strength), mx = mean(played.map((x) => x.c.strength!)), my = mean(played.map((x) => x.c.ppg!));
  const slope = sum(played, (x) => (x.c.strength! - mx) * (x.c.ppg! - my)) / Math.max(1e-9, sum(played, (x) => (x.c.strength! - mx) ** 2)), after = played.filter((x) => months(at(x, -1)) >= CRISIS_MONTHS);
  set('keCrisisPts', mean(after.map((x) => x.c.ppg! - my - slope * (x.c.strength! - mx))), after.length);

  // Wer aus der letzten Liga absteigt, fehlt in der nächsten Saison. Die letzte Saison des Laufs zeigt das nicht mehr
  const later = mine.filter((x) => x.i + 1 < runs[x.run].data.length), leaves = (x: EcoCase) => !at(x, 1);
  quota('keGoneCrisis', later.filter((x) => months(x) >= CRISIS_MONTHS), leaves); quota('keGoneCalm', later.filter((x) => !months(x)), leaves);
  const career = (x: EcoCase) => all.filter((y) => y.run === x.run && y.id === x.id), fallen = later.filter((x) => leaves(x) && career(x).some((y) => y.lv < lv));
  set('keFallen', fallen.filter((x) => career(x).filter((y) => y.m.end < -HIGH_DEBT * rev(y)).length >= HIGH_DEBT_SEASONS).length, fallen.length);

  // --- über alle Ligen
  if (lv !== 1) return { v, n };
  const every = seen.filter((x) => !x.m.open && x.e.book);
  const build = every.filter((x) => x.e.sep && x.m.start >= 0 && x.e.sep.build >= BUILD_MIN * rev(x));
  set('keBuild', sum(build, (x) => x.m.end - x.m.start) / Math.max(1, sum(build, (x) => x.e.sep!.build)));
  const debt = every.filter((x) => x.m.start < 0);
  set('keDebt', med(debt.map((x) => (x.m.end - x.m.start) / Math.max(1, Math.min(-x.m.start * CONFIG.DEBT.CARRY_SHARE, rev(x) * CONFIG.DEBT.CARRY_MAX)))));
  // tiefes Minus: drei Jahre später wieder heraus; wer verschwunden ist, hat es nicht geschafft (E4)
  const deep = (x: EcoCase | undefined) => !!x && x.m.end < -DEEP * rev(x), falls = all.filter((x) => deep(x) && !deep(at(x, -1)) && x.i + 3 < runs[x.run].data.length);
  quota('keOut', falls, (x) => { const y = at(x, 3); return !!y && !y.m.open && !deep(y); });
  const built = new Set(ordersOf(runs).filter((o) => o.key.startsWith('block:')).map((o) => key(o.run, o.i, o.id)));
  const full = all.filter((x) => x.i > 0 && x.i + 3 < runs[x.run].data.length && x.c.venue && x.c.venue.own !== 'operator' && x.c.venue.soldOut >= OFTEN_FULL && (at(x, -1)?.c.venue?.soldOut ?? 0) >= OFTEN_FULL && x.c.venue.pays !== 0);
  for (const [k, s] of [['keStandSurvive', 'survive'], ['keStandBuild', 'build'], ['keStandWin', 'winNow']] as const) quota(k, full.filter((x) => x.situation === s), (x) => [0, 1, 2].some((d) => built.has(key(x.run, x.i + d, x.id))));
  const y = standYields(runs);
  set('keYield', med(y.map((x) => x.ratio)), y.length); quota('keYieldBad', y, (x) => x.ratio < 1);
  const g = groundsBuilders(runs), quarter = g.filter((x) => x.quarter >= QF_SEASONS && x.titles <= QF_TITLES), dyn = g.filter((x) => x.titles >= DYN_TITLES && x.quarter - x.titles >= DYN_MORE);
  set('keGroundsQF', med(quarter.map((x) => x.sum / 1e6))); set('keGroundsDyn', med(dyn.map((x) => x.sum / 1e6)));
  return { v, n };
}

const f1 = (x: number, d = 1) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',') : '–');

/** Zielzeile je Liga mit Urteil: `bericht.md` zeigt Ampeln nur für überwachte Größen (A-138), hier steht jede Zeile der Schicht mit Ziel oder „ohne Ziel“ */
function targetRows(stands: { key: string; runs: Run[] }[], targets: Target[]): string[] {
  const m = stands.map((s) => [1, 2, 3].map((lv) => economyMeasures(s.runs, lv))), md = [`| Kennzahl | Zeile | Liga | Ziel | ${stands.map((s) => s.key).join(' | ')} |`, `|---|---|---|---|${stands.map(() => '---').join('|')}|`];
  const lamp: Record<string, string> = { grün: '🟢', gelb: '🟡', rot: '🔴' }, open = (x: number) => Math.abs(x) >= 999;
  for (const t of targets.filter((x) => x.key.startsWith('ke'))) for (const lv of t.only ?? [1, 2, 3]) {
    const [lo, hi] = t.byLv?.[lv] ?? [t.lo, t.hi], span = t.mde ?? (open(lo) || open(hi) ? Math.abs(open(hi) ? lo : hi) * 0.1 : Math.max((hi - lo) * 0.25, Math.abs(hi) * 0.05));
    const cell = (k: number) => { const v = m[k][lv - 1].v[t.key], n = m[k][lv - 1].n[t.key]; if (v === undefined || !Number.isFinite(v)) return '–'; const j = t.free ? '' : judge(v, lo, hi, span, { n }); return `${f1(v, Math.abs(v) < 10 ? 2 : 1)}${n === undefined ? '' : ` (${n})`}${t.free ? '' : ` ${lamp[j] ?? j}`}`; };
    md.push(`| ${t.label}${t.unit ? ` (${t.unit})` : ''} | ${t.note ?? ''} | ${lv} | ${t.free ? 'ohne Ziel' : open(hi) ? `mind. ${lo}` : lo === hi ? `genau ${lo}` : `${lo} bis ${hi}`} | ${stands.map((_, k) => cell(k)).join(' | ')} |`);
  }
  return md;
}

/** `schicht6.md`: alle Zielzeilen der Schicht mit Urteil, dazu Überschuss nach Lage, jede Tribüne, Vereinsgelände, Kredite nach Art */
export function economyReport(stands: { key: string; runs: Run[] }[], targets: Target[]): { md: string } | null {
  const use = stands.filter((s) => s.runs.some((r) => r.data.some((x) => x.economy?.length)));
  if (!use.length) return null;
  const md = ['# T-14 Schicht 6: Wirtschaft', '', 'Ohne die erste Saison, wo nichts anderes steht. In Klammern die Fallzahl. Die übrigen Zeilen der Abdeckungsliste (Quelle „B“) stehen in `bericht.md`.', '', '## Zielzeilen', '', ...targetRows(use, targets), ''];
  for (const s of use) {
    const { all } = ecoCases(s.runs), name = (r: number, id: string) => s.runs[r].names[id] ?? id;
    md.push(`## ${s.key}`, '', '### Überschuss nach Lage im Mai (A20)', '', '| Liga | Lage | Vereine | Überschuss vom Umsatz (%) | Kader | Halle, Büro | Nachwuchs | Reisen, Ausrüstung | Gelände | Rest |', '|---|---|---|---|---|---|---|---|---|---|');
    for (const lv of [1, 2, 3]) {
      const rows = s.runs.flatMap((r) => r.data.slice(1).flatMap((x) => (x.squads?.clubs ?? []).filter((q) => q.lv === lv && q.may?.situation).map((q) => ({ q: q.may!, rev: rowsOf(x, lv).find((m) => m.id === q.id)?.revenue ?? 0 })))).filter((x) => x.rev > 0);
      for (const sit of [...new Set(rows.map((x) => x.q.situation!))].sort()) {
        const xs = rows.filter((x) => x.q.situation === sit), pot = (k: string) => sum(xs, (x) => x.q.items[k] ?? 0), rest = sum(xs, (x) => Math.max(0, x.q.rest)), known = ['invest', 'squad', 'youth', 'sport', 'prestige'].map(pot), all0 = sum(known, (x) => x) + rest, p = (x: number) => f1(pct(x, all0), 0);
        md.push(`| ${lv} | ${sit} | ${xs.length} | ${f1(pct(all0, sum(xs, (x) => x.rev)))} | ${p(known[1])} | ${p(known[0])} | ${p(known[2])} | ${p(known[3])} | ${p(known[4])} | ${p(rest)} |`);
      }
    }
    md.push('', '### Tribünen mit zwei Folgesaisons (A24)', '', '| Welt | Verein | Saison | Liga | Kosten (T€) | Mehreinnahme im Jahr (T€) | je Rate |', '|---|---|---|---|---|---|---|');
    for (const y of standYields(s.runs).sort((a, b) => a.cost - b.cost || a.ratio - b.ratio)) md.push(`| ${s.runs[y.run].seed} | ${name(y.run, y.id)} | ${s.runs[y.run].data[y.i].season} | ${y.lv} | ${f1(y.cost / 1000, 0)} | ${f1(y.gain / 1000, 0)} | ${f1(y.ratio)} |`);
    md.push('', '### Neue Kredite nach Art (A25)', '', '| Liga | Art | Zahl | Rate im Jahr (T€, Median) | höchste Rate Halle (%) | höchste Rate mit Akademie (%) | Tribünen gegen Liga darunter (%, höchste bei Klassenerhalt) |', '|---|---|---|---|---|---|---|');
    for (const lv of [1, 2, 3]) for (const k of ['stand', 'hall', 'licence', 'academy'] as const) {
      const xs = all.filter((x) => x.lv === lv && x.i > 0).flatMap((x) => x.e.loans.filter((l) => l.kind === k)), low = xs.filter((l) => l.goal === 'survival');
      if (xs.length) md.push(`| ${lv} | ${{ stand: 'Tribüne', hall: 'übrige Halle', licence: 'Lizenzauflage', academy: 'Akademie' }[k]} | ${xs.length} | ${f1(med(xs.map((l) => l.perYear)) / 1000, 0)} | ${f1(100 * Math.max(...xs.map((l) => l.hall)))} | ${f1(100 * Math.max(...xs.map((l) => l.all)))} | ${k === 'stand' && low.length ? f1(100 * Math.max(...low.map((l) => l.down))) : '–'} |`);
    }
    const g = groundsBuilders(s.runs).filter((x) => x.quarter >= QF_SEASONS || x.titles >= DYN_TITLES).sort((a, b) => a.titles - b.titles || a.sum - b.sum);
    md.push('', '### Vereinsgelände (A31)', '', '| Welt | Verein | Playoffs | Finale | Titel | Bausumme (Mio. €) |', '|---|---|---|---|---|---|', ...g.map((x) => `| ${s.runs[x.run].seed} | ${name(x.run, x.id)} | ${x.quarter} | ${x.final} | ${x.titles} | ${f1(x.sum / 1e6)} |`), '');
  }
  return { md: md.join('\n') };
}
