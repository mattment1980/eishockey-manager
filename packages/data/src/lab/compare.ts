/**
 * Vergleich Basis ↔ Variante im Parameter-Labor (X-12): Zielzeilen je Satz von Läufen (Wert gesamt und je Welt) und Zielspanne aus dem Zieltext.
 * Vergleich und Urteil rechnet `packages/sim/src/compare.ts`.
 */
import { mean, stufe1, type Row, type Run } from './analyse.ts';

// Ergebnis je Zielzeile: Wert gesamt + Werte je Welt (Streuung)
export type Res = { label: string; liga: string; unit: string; ziel: string; value: number; ampel: string; worlds: number[] };
export function auswerten(runs: Run[]): Map<string, Res> {
  const total = stufe1(runs).ziele.slice(1);
  const per = runs.map((r) => stufe1([r]).ziele.slice(1));
  const out = new Map<string, Res>();
  total.forEach((row: Row, i) => {
    const key = `${row[1]} · ${row[3]}`;
    out.set(key, { label: String(row[1]), liga: String(row[3]), unit: String(row[2] ?? ''), ziel: String(row[5]), value: typeof row[4] === 'number' ? row[4] : NaN, ampel: String(row[6]), worlds: per.map((p) => (typeof p[i]?.[4] === 'number' ? (p[i][4] as number) : NaN)).filter((x) => !Number.isNaN(x)) });
  });
  return out;
}
export const sd = (xs: number[]) => { const m = mean(xs); return xs.length > 1 ? Math.sqrt(xs.reduce((t, x) => t + (x - m) ** 2, 0) / (xs.length - 1)) : NaN; };
/** Zielspanne aus dem Zieltext („60 bis 80“, „höchstens 8“, „mind. 4“), Ersatz 10 % des Werts */
export function spanne(ziel: string, wert: number): number {
  const z = (ziel.match(/-?\d+(?:[.,]\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));
  if (z.length >= 2 && z[1] > z[0]) return z[1] - z[0];
  if (z.length === 1 && z[0] > 0) return z[0] * 0.5;
  return Math.max(0.01, Math.abs(wert) * 0.1);
}
