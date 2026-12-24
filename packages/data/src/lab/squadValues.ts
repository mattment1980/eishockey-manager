/**
 * T-14 Schicht 5: Auswertung der Messfühler aus `squads.ts` und `k22.ts` – Zielzeilen je Liga (`squadValues`, Bänder in `analyse.ts` `T`, Schlüssel `ks…`)
 * und Zeilen für die ganze Welt (`squadWorldRows`: feste Regeln, Bestand, Markt). Einzeltabellen baut `scripts/simlab-k22.ts`.
 */
import { CONFIG } from '@ehm/core';
import type { Run, Season } from './analyse.ts';
import { PRICE_POINTS, priceCurves } from './k22.ts';
import { quantile, rowsOf, type MoneyRow } from './money.ts';
import type { Deal, SquadRow, Tally } from './squads.ts';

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

/** Tabellenplatz minus Budgetrang in der eigenen Staffel, je Verein */
export function rankGaps(s: Season, lv: number): { row: SquadRow; gap: number }[] {
  const rows = squadRows(s, lv).filter((r) => r.sep), out: { row: SquadRow; gap: number }[] = [];
  for (const lid of new Set(rows.map((r) => r.lid))) {
    rows.filter((r) => r.lid === lid).sort((a, b) => b.sep!.players - a.sep!.players).forEach((row, i) => { const place = placeOf(s, row.id); if (place) out.push({ row, gap: place - (i + 1) }); });
  }
  return out;
}

/** Ausbau und Kürzung des Nachwuchses beim selben Verein binnen zwei Jahren: Zahl der Fälle */
function youthFlips(r: Run, lv: number): number {
  let n = 0;
  r.data.forEach((s, i) => { if (!i) return; for (const c of squadRows(s, lv)) {
    if (!(c.youthCut > 0)) continue;
    for (const k of [1, 2]) { const a = r.data[i - k]?.squads?.clubs.find((x) => x.id === c.id), b = r.data[i - k + 1]?.squads?.clubs.find((x) => x.id === c.id); if (a?.academy != null && b?.academy != null && b.academy > a.academy + 0.02) { n++; break; } }
  } });
  return n;
}

/** Zielwerte `ks…` einer Ligaebene; ohne Messfühler leer */
export function squadValues(runs: Run[], lv: number): Record<string, number> {
  const seasons = runs.flatMap(counted).filter((s) => squadRows(s, lv).length), rows = seasons.flatMap((s) => squadRows(s, lv));
  if (!rows.length) return {};
  const late = runs.flatMap(later), deals = seasons.flatMap((s) => dealsOf(s, lv)), lateDeals = late.flatMap((s) => dealsOf(s, lv));
  const has = <K extends keyof SquadRow>(k: K) => rows.filter((r) => r[k] !== null) as (SquadRow & { [P in K]: NonNullable<SquadRow[P]> })[];
  const money = new Map<string, MoneyRow>(runs.flatMap((r, i) => counted(r).flatMap((s) => rowsOf(s, lv).map((m) => [`${i}|${s.season}|${m.id}`, m] as const))));
  const joined = runs.flatMap((r, i) => counted(r).flatMap((s) => squadRows(s, lv).flatMap((c) => { const m = money.get(`${i}|${s.season}|${c.id}`); return m ? [{ c, m }] : []; })));
  const left = mergeTally(rows.map((r) => r.left)), gone = ['ersetzt', 'zu teuer', 'abgelehnt', 'kein Versuch'].reduce((t, k) => t + (left[k] ?? 0), 0);
  const down = rows.filter((r) => r.prev && r.prev < lv && r.sep), up = rows.filter((r) => r.prev > lv && r.sep);
  const move = (xs: SquadRow[]) => mean(xs.filter((r) => r.may && r.sep!.players > 0).map((r) => r.may!.players / r.sep!.players));
  const gaps = seasons.flatMap((s) => rankGaps(s, lv)), styles = [...new Set(rows.map((r) => r.style))];
  // Absicherung: Abschlüsse je Gebot der letzten drei gegen den Rest (Platz am Saisonende)
  const conv = (xs: SquadRow[]) => sum(xs, (r) => r.nov[1]) / Math.max(1, sum(xs, (r) => r.nov[0]));
  const last = seasons.flatMap((s) => { const n = (lid: string) => squadRows(s, lv).filter((r) => r.lid === lid).length; return squadRows(s, lv).map((r) => ({ r, bottom: (placeOf(s, r.id) ?? 0) > n(r.lid) - 3 })); });
  const months = (xs: SquadRow[]) => pct(sum(xs, (r) => r.months.ge2), sum(xs, (r) => r.months.n));
  const patrons = rows.filter((r) => r.patron), others = rows.filter((r) => !r.patron);
  // Preisänderung gegen Budgetänderung von Saison 3 bis zur letzten (E7); nur Stärken, die in der Liga gehandelt werden
  const price = (q: number): number => {
    if (share(deals, (d) => Math.abs(d.q - q) <= 0.75) < 5) return NaN;
    return mean(runs.flatMap((r) => {
      const a = r.data[2], b = r.data.at(-1)!, at = (s: Season | undefined) => s?.market?.months.find((m) => m.m.endsWith('-09'))?.base['F:i:b'][PRICE_POINTS.indexOf(q)];
      const p0 = at(a), p1 = at(b), b0 = a?.market?.budget[lv], b1 = b.market?.budget[lv];
      return r.data.length > 3 && p0 && p1 && b0 && b1 ? [p1 / p0 / (b1 / b0)] : [];
    }));
  };
  const topDeal = seasons.flatMap((s) => dealsOf(s, lv).flatMap((d) => { const c = squadRows(s, lv).find((x) => x.id === d.club); return d.season === s.season && c?.sep ? [(100 * d.sal) / Math.max(1, c.sep.players)] : []; }));
  const windows = runs.flatMap((r) => { const cs = counted(r); return Array.from({ length: Math.max(0, cs.length - 9) }, (_, i) => new Set(cs.slice(i, i + 10).flatMap((s) => s.leagues.find((l) => l.lv === lv)?.champions ?? [])).size); });
  const strong = lateDeals.filter((d) => d.q >= 12);
  const squads = has('squad'), sep = has('sep');
  return {
    ksRoster: mean(squads.map((r) => r.squad.n)), ksReplace: pct(left.ersetzt ?? 0, gone), ksNew: mean(squads.map((r) => r.squad.newcomers)),
    ksBuys: slope(has('strength').filter((r) => r.sep && r.sep.players > 0).map((r) => [Math.log(r.sep!.players), r.strength])) * Math.log(1.15),
    ksPrice9: price(9), ksPrice11: price(11), ksPrice13: price(13),
    ksRatio: quantile(deals.map((d) => d.ratio), 0.5), ksFloor: share(deals, (d) => d.ratio <= 0.8), ksDeal: mean(lateDeals.map((d) => d.ratio)),
    ksSlots: pct(sum(sep, (r) => Math.min(25, r.sep.slots)), 25 * sep.length), ksCore: pct(sum(has('core'), (r) => r.core[0]), sum(has('core'), (r) => r.core[1])),
    ksStyle: styles.length && gaps.length ? Math.max(...styles.map((k) => Math.abs(mean(gaps.filter((g) => g.row.style === k).map((g) => g.gap))))) : NaN,
    ksWeak: sum(rows, (r) => (r.sep && r.sep.strength < r.sep.survivalNeed - 0.05 ? 1 : 0)) / (rows.length / 14),
    ksSponsor: mean(has('sponsor').map((r) => r.sponsor)),
    ksBonus: sum(joined, (x) => x.c.upside ?? 0) / (sum(joined, (x) => x.m.src.sponsorBonus ?? 0) || NaN),
    ksPatron: patrons.length ? months(patrons) - months(others) : NaN,
    ksSwapGain: sum(rows, (r) => r.release.gain) / (sum(rows, (r) => r.release.n) || NaN), ksSwapFee: pct(sum(joined, (x) => x.c.release.fee), -sum(joined, (x) => x.m.ist.players + x.m.ist.staff)),
    ksSwapDone: pct(sum(rows, (r) => r.release.n), sum(rows, (r) => Math.max(r.release.n, r.may?.swaps ?? 0))),
    ksDownPay: share(down.filter((r) => r.may), (r) => r.may!.signed <= r.may!.players), ksDownSlots: mean(down.map((r) => r.sep!.slots)), ksDownStage: share(down, (r) => r.months.ge2 > 0),
    ksThreat: conv(last.filter((x) => x.bottom).map((x) => x.r)) / (conv(last.filter((x) => !x.bottom).map((x) => x.r)) || NaN),
    ksGoalDown: share(rows.filter((r) => r.final !== null && r.goal !== null), (r) => r.final! < r.goal!), ksTrust: mean(rows.map((r) => r.trust)), ksTrustBig: share(rows, (r) => r.trust >= 6),
    ksOver: share(deals.filter((d) => d.over !== null), (d) => d.over! > 1.001), ksTopDeal: topDeal.length ? Math.max(...topDeal) : NaN,
    ksRequests: pct(sum(joined, (x) => x.c.requests), sum(joined, (x) => x.m.revenue)),
    ksMoveDown: move(down), ksMoveUp: move(up),
    ksDynasty: sum(rows, (r) => r.dynasty) / seasons.length, ksChamps: mean(windows),
    ksBidders: share(strong, (d) => d.n >= 2), ksRest: pct(sum(sep, (r) => r.sep.rest), sum(sep, (r) => r.sep.players)),
    ksFlip: sum(runs, (r) => youthFlips(r, lv)) / Math.max(1, sum(runs, (r) => r.data.length - 1)),
  };
}

type Out = (string | number | null)[];
/** Zeilen für die ganze Welt; `exact` = feste Regel, jeder Verstoß ist rot */
export function squadWorldRows(runs: Run[]): Out[] {
  const all = runs.flatMap((r) => r.data), seasons = runs.flatMap(counted).filter((s) => s.squads);
  if (!seasons.length) return [];
  const G = 'Kader und Markt (Welt)', out: Out[] = [], W = seasons.map((s) => s.squads!.world), rows = seasons.flatMap((s) => s.squads!.clubs), deals = seasons.flatMap((s) => s.squads!.deals);
  const band = (label: string, unit: string, v: number, lo: number, hi: number, note = '') => {
    const span = Math.max(0.05 * Math.abs(hi), (hi - lo) * 0.25), ok = v >= lo && v <= hi;
    out.push([G, label, unit, 'alle Ligen', Number.isFinite(v) ? v : null, lo <= 0 ? `höchstens ${hi}` : hi >= 999 ? `mind. ${lo}` : `${lo} bis ${hi}`, !Number.isFinite(v) ? 'keine Daten' : ok ? 'grün' : v >= lo - span && v <= hi + span ? 'gelb' : 'rot', note]);
  };
  const exact = (label: string, n: number, note = '') => out.push([G, label, 'Fälle', 'alle Ligen', n, '0 Verstöße', n ? 'rot' : 'grün', note]);
  const broken = mergeTally(all.flatMap((s) => (s.squads ? [s.squads.world.ruleBreaks] : [])));
  // K4: Bestand je Stärkeband, letzte gegen erste Saison
  for (const k of ['7–8', '9–10', '11–12', 'ab 13']) band(`Spieler der Stärke ${k}: letzte ÷ erste Saison`, '', mean(runs.flatMap((r) => { const a = r.data[0]?.squads?.world.bands[k], b = r.data.at(-1)?.squads?.world.bands[k]; return a && b && r.data.length > 1 ? [b / a] : []; })), 0.9, 1.1, 'K4');
  band('Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer', '', mean(seasons.map((s) => s.moves.filter(([f, t, q, age]) => t > f && q >= 12.5 && age < 30).length)), 0, 1, 'A27, E9');
  const exp = seasons.map((s) => s.squads!.world.expired).filter((x) => x[1]);
  band('Gebote, die am 1. August verfallen', '%', pct(sum(exp, (x) => x[0]), sum(exp, (x) => x[1])), 0, 5, 'K31 b');
  const signed = deals.filter((d) => !d.auto).length, open = sum(W, (w) => w.undecided);
  band('Stichtage ohne Zusage', '%', pct(open, open + signed), 0, 10, 'K47 b; Grenze unsicher (E13)');
  band('Vom Saisonwechsel zugeteilte Spieler je Verein', '', deals.filter((d) => d.auto).length / Math.max(1, rows.length), 0, 1, 'K31 d');
  band('Torhüter: Wirkung je € gegen Stürmer, ab Saison 3', '×', goalieEdge(runs), 0, 1.5, 'A21, E8');
  band('Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung', '×', groupDrift(runs), 1, 1.5, 'A18 c');
  // feste Regeln
  exact('Vereine über der Ausländergrenze am 1. September', broken['Ausländer über dem Limit'] ?? 0, 'A23; Aufgebot je Spiel: Dauerprüfungen in t10.md');
  exact('Zuteilung am Saisonwechsel über dem „bis“ des Platzes', deals.filter((d) => d.auto && d.over! > 1.001).length, 'K31 d');
  exact('Mehrjahresverträge über dem dauerhaften Geld', deals.filter((d) => d.long).length, 'K32 f');
  exact('Rückkehr zum Verein nach einer Aufhebung', broken['Rückkehr nach Aufhebung'] ?? 0, 'K19 d');
  exact('5-Sterne-Talente ohne Verein verschwunden', broken['5-Sterne-Talent weg'] ?? 0, 'K5');
  exact('Ungültige Ligaverträge nach dem 1. August', sum(rows, (r) => r.squad?.badLeague ?? 0), 'K25 e');
  exact('Planziel mehr als 0,5 über der geplanten Stärke (ohne Klassenerhalt)', rows.filter((r) => r.may && r.announced && r.may.announcedNeed !== null && r.may.strength < r.may.announcedNeed - 0.5).length, 'K45');
  exact('Vereine mit mehr Spielern als Plätzen am 31. Juli', rows.filter((r) => (r.tooMany ?? 0) > 0 && r.release.n > 0).length, 'K48; nur nach einem Austausch');
  exact('Vereinswochen unter der Mindestbesetzung', sum(W, (w) => w.underMin), 'A12');
  return out;
}

/** A21: Wirkung je € der Torhüter gegen Stürmer aus den Basispreisen (Stärke 9–13), Mittel ab Saison 3 */
export function goalieEdge(runs: Run[]): number {
  const C = CONFIG, STARTS = 0.8; // Einsatzanteil des Stammtorhüters wie in scripts/t14-preis.ts
  const g = C.TEAM_GOALIE_SHARE * STARTS, f = ((1 - C.TEAM_GOALIE_SHARE) * (1 - C.TEAM_DEF_SHARE)) / 12;
  return mean(runs.flatMap((r) => later(r).flatMap((s) => (s.market?.months ?? []).flatMap((m) => [9, 10, 11, 12, 13].map((q) => { const i = PRICE_POINTS.indexOf(q); return (g / m.base['G:i:b'][i]) / (f / m.base['F:i:b'][i]); })))));
}
/** A18 c: Änderung des Preises bei Stärke 11 von Saison 3 bis zuletzt, stärkste gegen schwächste Gruppe */
function groupDrift(runs: Run[]): number {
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
    { label: 'A11 Häufigster Grund, warum ein Platz offen bleibt oder ein Gebot scheitert', value: reasons.length ? `${reasons[0][0]} ${f(pct(reasons[0][1], total))} %; Budget ${f(pct(budget, total))} %` : '–', goal: 'nicht „Budget“', ok: reasons.length ? reasons[0][0] !== 'Budget' : null },
    { label: 'A26 Häufigster Grund für die Wahl zwischen zwei Angeboten', value: top ? `${WHY[top[0]] ?? top[0]} ${f(t)} % von ${contested.length}` : '–', goal: 'höchstens 60 %', ok: top ? t <= 60 : null },
    { label: 'A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2)', value: `${f(temp[0])} / ${f(temp[1])} %`, goal: 'höchstens 5 %', ok: temp.every(Number.isFinite) ? temp.every((x) => x <= 5) : null },
  ];
}
/** Gründe der Spieler in Worten (Teile des Nutzens eines Angebots) */
export const WHY: Record<string, string> = {
  money: 'Gehalt', role: 'Rolle', sport: 'sportliche Aussicht', security: 'Vertragslänge', clauses: 'Klauseln', promises: 'Versprechen', fans: 'Fans', prestige: 'Liga', stepDown: 'Abstieg in tiefere Liga', capWish: 'will höher spielen', climb: 'Aufstieg',
  abroad: 'Fremde', clubMan: 'Vereinsmensch', loyalty: 'Treue', homegrown: 'Eigengewächs', locker: 'Kabine', noise: 'Bauchgefühl', calm: 'Ruhe im Verein', friend: 'bester Freund',
};
