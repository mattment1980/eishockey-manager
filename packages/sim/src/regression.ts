/**
 * Regressionsprüfung (A-89): eingefrorene Kennzahlen einer freigegebenen Schicht gegen einen neuen Lauf auf denselben Welten.
 * „Verschoben“ heißt: Ampel schlechter oder Unterschied außerhalb der Messungenauigkeit (95-%-Intervall über die Welten, gepaart).
 */
import { LAB } from '@ehm/data';
import { paired } from './stats.ts';

/** Zeile der eingefrorenen Basis; `worlds` in der Reihenfolge der Startwerte, `null` = in dieser Welt ohne Wert */
export interface BaseRow { group: string; label: string; liga: string; ziel: string; value: number; ampel: string; worlds: (number | null)[] }
export interface Shift { row: BaseRow; value: number; ampel: string; ziel: string; diff: number; lo: number; hi: number; worse: boolean; outside: boolean }

const RANK: Record<string, number> = { 'grün': 0, gelb: 1, rot: 2 };
/** nur die ersten `seasons` Saisons eines Laufs */
export const firstSeasons = (r: LAB.Run, seasons: number): LAB.Run => ({ ...r, data: r.data.slice(0, seasons) });

/** Zielzeilen eines Laufs mit dem Wert je Welt; Zeilen ohne Wert fallen weg */
export function freeze(runs: LAB.Run[]): BaseRow[] {
  const group = new Map(LAB.stufe1(runs).ziele.slice(1).map((r) => [`${r[1]} · ${r[3]}`, String(r[0])]));
  const per = runs.map((r) => LAB.auswerten([r]));
  return [...LAB.auswerten(runs)].filter(([, r]) => Number.isFinite(r.value)).map(([key, r]) => ({
    group: group.get(key) ?? '', label: r.label, liga: r.liga, ziel: r.ziel, value: r.value, ampel: r.ampel,
    worlds: per.map((p) => { const v = p.get(key)?.value; return v !== undefined && Number.isFinite(v) ? v : null; }),
  }));
}

/** Neuer Lauf gegen die Basis, gleiche Startwerte in gleicher Reihenfolge; `missing` = Zeilen, die der neue Lauf nicht mehr hat */
export function against(base: BaseRow[], runs: LAB.Run[]): { rows: Shift[]; missing: BaseRow[] } {
  const now = new Map(freeze(runs).map((r) => [`${r.label} · ${r.liga}`, r])), rows: Shift[] = [], missing: BaseRow[] = [];
  for (const row of base) {
    const x = now.get(`${row.label} · ${row.liga}`);
    if (!x) { missing.push(row); continue; }
    const nan = (v: number | null) => v ?? NaN, p = paired(row.worlds.map(nan), x.worlds.map(nan), 0, 95);
    // Ein geändertes Ziel ist kein Rückschritt: dann zählt nur der Wert
    const worse = row.ziel === x.ziel && row.ampel in RANK && x.ampel in RANK && RANK[x.ampel] > RANK[row.ampel];
    rows.push({ row, value: x.value, ampel: x.ampel, ziel: x.ziel, diff: x.value - row.value, lo: p.lo, hi: p.hi, worse, outside: p.lo > 0 || p.hi < 0 });
  }
  return { rows, missing };
}
