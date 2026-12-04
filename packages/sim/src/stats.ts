/**
 * Statistik der Simulationsumgebung (Lieferung 1): Vergleich Basis ↔ Variante über Welten.
 *
 * Die unabhängige Einheit ist die **Welt** (Vereine und Saisons einer Welt hängen zusammen). Verglichen wird gepaart:
 * dieselben Startwerte in Basis und Variante, Unterschied je Welt, t-Intervall über die Unterschiede.
 */
export const mean = (xs: number[]) => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : NaN);
export const sd = (xs: number[]) => { const m = mean(xs); return xs.length > 1 ? Math.sqrt(xs.reduce((t, x) => t + (x - m) ** 2, 0) / (xs.length - 1)) : NaN; };

/** Zweiseitige t-Quantile für 95 % und 99 % nach Freiheitsgraden (1–30, darüber Normalverteilung) */
const T95 = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086, 2.08, 2.074, 2.069, 2.064, 2.06, 2.056, 2.052, 2.048, 2.045, 2.042];
const T99 = [63.657, 9.925, 5.841, 4.604, 4.032, 3.707, 3.499, 3.355, 3.25, 3.169, 3.106, 3.055, 3.012, 2.977, 2.947, 2.921, 2.898, 2.878, 2.861, 2.845, 2.831, 2.819, 2.807, 2.797, 2.787, 2.779, 2.771, 2.763, 2.756, 2.75];
export function tQuantile(df: number, level: 95 | 99): number {
  const tab = level === 95 ? T95 : T99;
  if (df < 1) return Infinity;
  return df <= 30 ? tab[df - 1] : level === 95 ? 1.96 : 2.576;
}

export function correlation(a: number[], b: number[]): number {
  const ma = mean(a), mb = mean(b), sa = sd(a), sb = sd(b);
  if (!(sa > 0) || !(sb > 0)) return NaN;
  return a.reduce((t, x, i) => t + (x - ma) * (b[i] - mb), 0) / (a.length - 1) / (sa * sb);
}

export type Verdict = 'echt und relevant' | 'echt, aber klein' | 'nicht unterscheidbar' | 'gleich' | 'keine Daten';
export interface Paired {
  /** Zahl der Welten mit Werten in Basis und Variante */
  n: number;
  /** mittlerer Unterschied Variante − Basis */
  diff: number;
  /** Intervall um den Unterschied zum gewählten Niveau */
  lo: number; hi: number;
  /** halbe Breite des Intervalls = kleinster Unterschied, den dieser Lauf hätte zeigen können */
  detectable: number;
  /** Gleichlauf Basis/Variante über die Welten (1 = gemeinsame Startwerte tragen voll) */
  corr: number;
  /** in wie vielen Welten die Variante höher liegt */
  up: number;
  verdict: Verdict;
}

/**
 * Gepaarter Vergleich. `level` 95 für Zielkennzahlen eines Szenarios, 99 für alle übrigen (viele Kennzahlen gleichzeitig).
 * `mde` = kleinster relevanter Unterschied der Kennzahl.
 */
export function paired(base: number[], variant: number[], mde: number, level: 95 | 99 = 99): Paired {
  const pairs = base.map((b, i) => [b, variant[i]] as const).filter(([b, v]) => Number.isFinite(b) && Number.isFinite(v));
  const n = pairs.length;
  const none: Paired = { n, diff: NaN, lo: NaN, hi: NaN, detectable: NaN, corr: NaN, up: 0, verdict: 'keine Daten' };
  if (!n) return none;
  const d = pairs.map(([b, v]) => v - b);
  const diff = mean(d);
  const up = d.filter((x) => x > 0).length;
  const corr = correlation(pairs.map((p) => p[0]), pairs.map((p) => p[1]));
  if (d.every((x) => x === 0)) return { n, diff: 0, lo: 0, hi: 0, detectable: 0, corr, up, verdict: 'gleich' };
  if (n < 2) return { n, diff, lo: NaN, hi: NaN, detectable: NaN, corr, up, verdict: 'nicht unterscheidbar' };
  const half = (tQuantile(n - 1, level) * sd(d)) / Math.sqrt(n);
  const real = diff - half > 0 || diff + half < 0;
  const verdict: Verdict = !real ? 'nicht unterscheidbar' : Math.abs(diff) >= mde ? 'echt und relevant' : 'echt, aber klein';
  return { n, diff, lo: diff - half, hi: diff + half, detectable: half, corr, up, verdict };
}

/** Mittelwert mit 95-%-Intervall über Welten */
export function interval(xs: number[]): { mean: number; lo: number; hi: number; n: number } {
  const v = xs.filter(Number.isFinite);
  const m = mean(v);
  if (v.length < 2) return { mean: m, lo: NaN, hi: NaN, n: v.length };
  const half = (tQuantile(v.length - 1, 95) * sd(v)) / Math.sqrt(v.length);
  return { mean: m, lo: m - half, hi: m + half, n: v.length };
}
