/**
 * Auswertung der Simulationsumgebung: Zielzeilen je Welt, Ampel, gepaarter Vergleich Basis ↔ Variante.
 * Reihenfolge der Ausgabe: zuerst die Zielkennzahlen des Szenarios, dann die Wirtschaft (Jahresüberschuss voran), dann der Rest.
 */
import { LAB } from '@ehm/data';
import { interval, paired, type Paired } from './stats.ts';

export interface Line {
  key: string; target: string; label: string; liga: string; group: string; ziel: string;
  /** Wert über alle Welten und je Welt */
  value: number; ampel: string; worlds: number[];
  /** 95-%-Intervall des Mittels über die Welten */
  lo: number; hi: number;
}

const targetOf = (label: string) => LAB.T.find((t) => t.label === label);

/** Zielzeilen eines Satzes von Läufen (eine Variante, mehrere Welten) */
export function lines(runs: LAB.Run[]): Line[] {
  const out: Line[] = [];
  for (const [key, r] of LAB.auswerten(runs)) {
    const t = targetOf(r.label);
    const iv = interval(r.worlds);
    out.push({ key, target: t?.key ?? r.label, label: r.label, liga: r.liga, group: t?.group ?? 'Sommer und Markt', ziel: r.ziel, value: r.value, ampel: r.ampel, worlds: r.worlds, lo: iv.lo, hi: iv.hi });
  }
  return out;
}

/** Kleinster relevanter Unterschied einer Zielzeile: eigener Wert oder ein Fünftel der Zielspanne */
export function mdeOf(line: Line): number {
  const t = targetOf(line.label);
  return t?.mde ?? LAB.spanne(line.ziel, line.value) * 0.2;
}

export interface Compared extends Paired { line: Line; variant: Line; primary: boolean; mde: number; ampelChange: boolean }

/** Basis gegen Variante, gepaart über die Welten (gleiche Reihenfolge der Startwerte in beiden Sätzen) */
export function compare(base: LAB.Run[], variant: LAB.Run[], primary: string[]): Compared[] {
  const b = lines(base), v = new Map(lines(variant).map((l) => [l.key, l]));
  const out: Compared[] = [];
  for (const line of b) {
    const x = v.get(line.key);
    if (!x) continue;
    const isPrimary = primary.includes(line.target);
    const mde = mdeOf(line);
    const p = paired(line.worlds, x.worlds, mde, isPrimary ? 95 : 99);
    const info = (a: string) => a === 'Info' || a === 'keine Daten';
    out.push({ ...p, line, variant: x, primary: isPrimary, mde, ampelChange: line.ampel !== x.ampel && !info(line.ampel) && !info(x.ampel) });
  }
  return out;
}

/** Reihenfolge für Berichte: Zielkennzahlen, dann Finanzen (Jahresüberschuss voran), dann der Rest in Katalogreihenfolge */
export function order<T extends { line: Line; primary?: boolean }>(rows: T[]): T[] {
  const rank = (r: T) => (r.primary ? 0 : r.line.target === 'result' ? 1 : r.line.group === 'Finanzen' ? 2 : 3);
  return rows.map((r, i) => [r, i] as const).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((x) => x[0]);
}
