/** Spiel-Labor: Kennzahlen aus den Datensätzen der Spiele, mit Intervall und Vergleich Basis ↔ Variante je Spiel */
import { LAB } from '@ehm/data';
import { paired, tQuantile, mean, sd, type Paired } from '../stats.ts';
import { strengthCurve } from './curve.ts';
import { F, type Rec } from './play.ts';

export interface MatchKpi { key: string; label: string; unit: string; digits: number; value: (r: Rec) => number; only?: 'liga' | 'spiegel'; mde: number }
const diff = (r: Rec) => Math.abs(r[F.gh] - r[F.ga]);
const pct = (b: boolean) => (b ? 100 : 0);
/** Kennzahlen mit einem Wert je Spiel (Mittelwert = Kennzahl) */
export const MATCH_KPIS: MatchKpi[] = [
  { key: 'goals', label: 'Tore pro Spiel', unit: '', digits: 2, value: (r) => r[F.gh] + r[F.ga] - (r[F.dec] === 2 ? 1 : 0), mde: 0.1 },
  { key: 'home', label: 'Heimsiege', unit: '%', digits: 1, value: (r) => pct(r[F.gh] > r[F.ga]), mde: 1.5 },
  { key: 'ot', label: 'Spiele mit Verlängerung', unit: '%', digits: 1, value: (r) => pct(r[F.dec] !== 0), mde: 1.5 },
  { key: 'so', label: 'Spiele mit Penaltyschießen', unit: '%', digits: 1, value: (r) => pct(r[F.dec] === 2), mde: 1 },
  { key: 'one', label: 'Spiele mit einem Tor Unterschied', unit: '%', digits: 1, value: (r) => pct(diff(r) === 1), mde: 2 },
  { key: 'big', label: 'Spiele mit 3+ Toren Unterschied', unit: '%', digits: 1, value: (r) => pct(diff(r) >= 3), mde: 2 },
  { key: 'ge10', label: 'Spiele mit 10+ Toren', unit: '%', digits: 1, value: (r) => pct(r[F.gh] + r[F.ga] >= 10), mde: 1 },
  { key: 'shots', label: 'Schüsse je Team und Spiel', unit: '', digits: 1, value: (r) => r[F.shots] / 2, mde: 0.5 },
  { key: 'xg', label: 'Erwartete Tore je Spiel (xG)', unit: '', digits: 2, value: (r) => r[F.xg], mde: 0.1 },
  { key: 'pim', label: 'Strafminuten je Team und Spiel', unit: '', digits: 1, value: (r) => r[F.pim] / 2, mde: 0.5 },
  { key: 'en', label: 'Tore ins leere Tor je Spiel', unit: '', digits: 2, value: (r) => r[F.en], mde: 0.03 },
  { key: 'ga6', label: 'Torhüter mit 6+ Gegentoren', unit: '%', digits: 1, value: (r) => pct(r[F.maxGa] >= 6), mde: 1 },
  { key: 'pulled', label: 'Torhüterwechsel', unit: '%', digits: 1, value: (r) => pct(r[F.goalies] > 2), mde: 1 },
  { key: 'winA', label: 'Siege Mannschaft A', unit: '%', digits: 1, only: 'spiegel', value: (r) => pct(r[F.aHome] === 1 ? r[F.gh] > r[F.ga] : r[F.ga] > r[F.gh]), mde: 1.5 },
  { key: 'diffA', label: 'Tordifferenz Mannschaft A', unit: '', digits: 2, only: 'spiegel', value: (r) => (r[F.aHome] === 1 ? r[F.gh] - r[F.ga] : r[F.ga] - r[F.gh]), mde: 0.1 },
  // P-22: Tordifferenz je Drittel aus Sicht von A (Spiegel; z. B. Schlussdrittel bei kopflastiger Eiszeit)
  { key: 'pd1A', label: 'Tordifferenz Mannschaft A im 1. Drittel', unit: '', digits: 3, only: 'spiegel', value: (r) => r[F.pd1], mde: 0.05 },
  { key: 'pd2A', label: 'Tordifferenz Mannschaft A im 2. Drittel', unit: '', digits: 3, only: 'spiegel', value: (r) => r[F.pd2], mde: 0.05 },
  { key: 'pd3A', label: 'Tordifferenz Mannschaft A im 3. Drittel', unit: '', digits: 3, only: 'spiegel', value: (r) => r[F.pd3], mde: 0.05 },
];

/** Summe eines Felds über die Spiele (nur endliche Werte) und Zahl der Spiele mit Wert */
const sumOf = (recs: Rec[], f: number) => recs.reduce((t, r) => (Number.isFinite(r[f]) ? t + r[f] : t), 0);
const countOf = (recs: Rec[], f: number) => recs.reduce((t, r) => t + (Number.isFinite(r[f]) ? 1 : 0), 0);

export interface KpiRow { key: string; label: string; unit: string; digits: number; value: number; lo: number; hi: number; ziel: string; ampel: string }

function target(key: string, level: number, v: number): { ziel: string; ampel: string } {
  const t = LAB.T.find((x) => x.key === key);
  if (!t || !Number.isFinite(v)) return { ziel: '–', ampel: '' };
  const [lo, hi] = t.byLv?.[level] ?? [t.lo, t.hi];
  const span = Math.max(0.5, (hi - lo) * 0.25, Math.abs(hi) * 0.05);
  return { ziel: lo <= 0 ? `höchstens ${hi}` : `${lo} bis ${hi}`, ampel: v >= lo && v <= hi ? 'grün' : v >= lo - span && v <= hi + span ? 'gelb' : 'rot' };
}

/** Kennzahlen eines Satzes von Spielen mit 95-%-Intervall und Ampel gegen die Zielwerte der Ligaebene */
export function matchKpis(recs: Rec[], scenario: 'liga' | 'spiegel', level: number): KpiRow[] {
  const out: KpiRow[] = [];
  const q = tQuantile(recs.length - 1, 95);
  for (const k of MATCH_KPIS) {
    if (k.only && k.only !== scenario) continue;
    const xs = recs.map(k.value);
    const m = mean(xs), half = (q * sd(xs)) / Math.sqrt(xs.length);
    out.push({ key: k.key, label: k.label, unit: k.unit, digits: k.digits, value: m, lo: m - half, hi: m + half, ...target(k.key, level, m) });
  }
  // Quoten und Kurven ohne Wert je Spiel (kein Intervall)
  const pp = recs.reduce((t, r) => t + r[F.pp], 0);
  const noIv = (key: string, label: string, digits: number, value: number, unit = '%') => out.push({ key, label, unit, digits, value, lo: NaN, hi: NaN, ...target(key, level, value) });
  noIv('pp', 'Überzahlquote', 1, pp ? (100 * recs.reduce((t, r) => t + r[F.ppg], 0)) / pp : NaN);
  // P-22 (Testprotokoll Z6–Z8, Lauf 1): Spiegel = Mannschaft A, Liga = alle Mannschaften
  const who = scenario === 'spiegel' ? ' (Mannschaft A)' : '';
  const trail = sumOf(recs, F.trail2), t3n = sumOf(recs, F.t3has), stot = sumOf(recs, F.stot);
  noIv('come2', 'Siege nach 2+ Toren Rückstand' + who, 1, trail ? (100 * sumOf(recs, F.win2)) / trail : NaN);
  noIv('trail2', 'Spiele mit 2+ Toren Rückstand' + who, 1, recs.length ? (100 * trail) / (recs.length * (scenario === 'spiegel' ? 1 : 2)) : NaN);
  noIv('t3trail', 'Tordifferenz im Schlussdrittel des nach 40 Minuten Zurückliegenden', 3, t3n ? sumOf(recs, F.t3d) / t3n : NaN, '');
  noIv('tankTop', 'Tankverlust der drei Feldspieler mit der meisten Eiszeit' + who, 2, countOf(recs, F.tankTop) ? sumOf(recs, F.tankTop) / countOf(recs, F.tankTop) : NaN, '');
  noIv('tank4', 'Tankverlust der vierten Sturmreihe' + who, 2, countOf(recs, F.tank4) ? sumOf(recs, F.tank4) / countOf(recs, F.tank4) : NaN, '');
  noIv('stateShare', 'Duelle, die der Zustand entschieden hat', 2, stot ? (100 * sumOf(recs, F.sdec)) / stot : NaN);
  if (scenario === 'liga') {
    const c = strengthCurve(recs);
    noIv('p1', 'Siegchance bei +1 Stärkepunkt', 1, c.p1);
    noIv('p3', 'Siegchance bei +3 Stärkepunkten', 1, c.p3);
    // Favoriten nach Kaderstärke (nicht nach Tabelle wie im Saisonlauf): die vier stärksten gegen die vier schwächsten
    const teams = Math.max(...recs.map((r) => Math.max(r[F.rankH], r[F.rankA]))) + 1;
    const fav = recs.filter((r) => (r[F.rankH] < 4 && r[F.rankA] >= teams - 4) || (r[F.rankA] < 4 && r[F.rankH] >= teams - 4));
    noIv('top4s', 'Die vier Stärksten gewinnen gegen die vier Schwächsten', 1, fav.length ? (100 * fav.filter((r) => (r[F.rankH] < 4 ? r[F.gh] > r[F.ga] : r[F.ga] > r[F.gh])).length) / fav.length : NaN);
  }
  return out;
}

export interface KpiCompare extends Paired { key: string; label: string; unit: string; digits: number; base: number; variant: number; primary: boolean; mde: number }

/** Basis gegen Variante, gepaart je Spiel (gleiche Paarung, gleicher Startwert) */
export function compareMatches(base: Rec[], variant: Rec[], scenario: 'liga' | 'spiegel', primary: string[]): KpiCompare[] {
  const n = Math.min(base.length, variant.length);
  const out: KpiCompare[] = [];
  for (const k of MATCH_KPIS) {
    if (k.only && k.only !== scenario) continue;
    const b = base.slice(0, n).map(k.value), v = variant.slice(0, n).map(k.value);
    const isPrimary = primary.includes(k.key);
    out.push({ ...paired(b, v, k.mde, isPrimary ? 95 : 99), key: k.key, label: k.label, unit: k.unit, digits: k.digits, base: mean(b), variant: mean(v), primary: isPrimary, mde: k.mde });
  }
  return out;
}

/** Wie viele Spiele braucht es, damit das 95-%-Intervall einer Kennzahl höchstens ±`half` breit ist? */
export function gamesNeeded(recs: Rec[], key: string, half: number): number {
  const k = MATCH_KPIS.find((x) => x.key === key);
  if (!k) throw new Error(`Unbekannte Kennzahl ${key}`);
  const s = sd(recs.map(k.value));
  return Math.ceil(((1.96 * s) / half) ** 2);
}
