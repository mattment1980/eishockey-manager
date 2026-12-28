/** Zahlen und Beträge für Texte (deutsche Schreibweise) */

/** Ganze Zahl mit Tausenderpunkt: 12.345 */
/** Auf eine Nachkommastelle runden (Werte wie Fitness, Moral, Chemie, Zuschauerfaktoren) */
export const r1 = (v: number) => Math.round(v * 10) / 10;

/** Auf volle 10.000 € runden (Budgets, Zuschüsse, Ziele) */
export const round10k = (v: number) => Math.round(v / 10_000) * 10_000;

export const fmtNum = (v: number) => Math.round(v).toLocaleString('de-DE');

/** Betrag in Tausend Euro: „120 T€“, mit `signed` als „+120 T€“ / „−45 T€“ */
export function fmtK(v: number, signed = false): string {
  if (!signed) return `${Math.round(v / 1000).toLocaleString('de-DE')} T€`;
  return `${v >= 0 ? '+' : '−'}${Math.round(Math.abs(v) / 1000).toLocaleString('de-DE')} T€`;
}

/** Bezeichnung einer Saison: 2026 → „2026/27“ */
export const seasonLabel = (year: number) => `${year}/${String(year + 1).slice(2)}`;
