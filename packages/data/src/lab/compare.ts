/**
 * Vergleich Basis ↔ Variante im Parameter-Labor (X-12): je Zielzeile Werte, Ampel, Unterschied, Streuung zwischen den Welten
 * und Einschätzung („klar“ ab 3 Welten, „Tendenz“ bei 2 Welten, sonst „eher Zufall“). Genutzt von `scripts/labor.ts` und dem Browser-Labor.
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

export interface Vergleich { key: string; label: string; liga: string; ziel: string; basis: number; ampelBasis: string; variante: number; ampelVariante: string; diff: number; streuung: number; urteil: string; gewicht: number; wechsel: boolean; wichtig: boolean }

/** Alle Zielzeilen vergleichen; `wichtig` = Ampelwechsel oder nennenswerter, nicht zufälliger Unterschied (≥ 20 % der Zielspanne) */
export function vergleiche(basis: Run[], variante: Run[]): { zeilen: Vergleich[]; gruenBasis: number; gruenVariante: number } {
  const base = auswerten(basis), res = auswerten(variante);
  const zeilen: Vergleich[] = [];
  for (const [key, b] of base) {
    const x = res.get(key); if (!x) continue;
    const d = x.value - b.value;
    const se = Math.sqrt(((sd(b.worlds) || 0) ** 2 + (sd(x.worlds) || 0) ** 2) / Math.max(1, Math.min(b.worlds.length, x.worlds.length)));
    const deutlich = Number.isFinite(d) && se > 0 ? Math.abs(d) > 2 * se : Number.isFinite(d) && d !== 0;
    const wechsel = b.ampel !== x.ampel && !['Info', 'keine Daten'].includes(b.ampel) && !['Info', 'keine Daten'].includes(x.ampel);
    const n = Math.min(b.worlds.length, x.worlds.length);
    const urteil = !Number.isFinite(d) ? 'keine Daten' : d === 0 ? 'gleich' : deutlich ? (n >= 3 ? 'klar' : 'Tendenz') : 'eher Zufall';
    const gewicht = Number.isFinite(d) ? Math.abs(d) / spanne(b.ziel, b.value) : 0;
    zeilen.push({ key, label: b.label, liga: b.liga, ziel: b.ziel, basis: b.value, ampelBasis: b.ampel, variante: x.value, ampelVariante: x.ampel, diff: d, streuung: se, urteil, gewicht, wechsel, wichtig: wechsel || (urteil !== 'eher Zufall' && urteil !== 'gleich' && urteil !== 'keine Daten' && gewicht >= 0.2) });
  }
  const gruen = (m: Map<string, Res>) => [...m.values()].filter((r) => r.ampel === 'grün').length;
  return { zeilen, gruenBasis: gruen(base), gruenVariante: gruen(res) };
}
