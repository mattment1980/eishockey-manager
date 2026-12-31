/**
 * T-14 Schicht 5: Urteil über eine Zielzeile, wenn Fallzahl oder einzelne Welten mitreden (Gegenprüfung, Matthias 24.12.2026).
 * Quoten mit unter `FEW_CASES` Fällen bekommen keine Ampel. Verlaufszeilen sind nur grün, wenn der Mittelwert **und** mindestens
 * `WORLDS_OK` der Welten im Band liegen, sonst höchstens gelb – gegensätzliche Fehler zweier Welten heben sich sonst auf.
 */
export const FEW_CASES = 20;
export const WORLDS_OK = 0.75;
/** Zeilen, bei denen jede Welt einzeln zählt (Entscheidung 3: A7, A18 c, A20, K4, K35, K37 b) */
export const PER_WORLD = [...[9, 10].flatMap((q) => ['', 'D'].flatMap((g) => [`ksBase${q}${g}`, `ksLate${q}${g}`])), 'ksDrift9', 'ksDrift10', 'ksDriftTop', 'ksGapOpen', 'kmBudgetGap', 'kmSalaryGap', 'kmBudgetTrend', 'kmSalaryTrend', 'kmRichTrend', 'ksChamps', ...['', 'D', 'G', 'A'].flatMap((g) => [9, 11, 13].map((q) => `ksPrice${q}${g}`))];

/** Mehrere Kennzahlen mit Fallzahl; `n` fehlt = keine Quote (Summe, Mittel über Saisons, Verlauf) */
export type Measures = { v: Record<string, number>; n: Record<string, number> };

/** Welt, die am weitesten vom Band weg liegt (im Band: am nächsten am Rand); offene Grenzen (999, −100 und darunter) zählen nicht */
export function worstWorld(worlds: number[], lo: number, hi: number): number | null {
  const xs = worlds.filter(Number.isFinite), miss = (v: number) => Math.max(lo <= -100 ? -Infinity : lo - v, hi >= 999 ? -Infinity : v - hi);
  return xs.length ? xs.reduce((a, b) => (miss(b) > miss(a) ? b : a)) : null;
}

export function judge(v: number, lo: number, hi: number, span: number, o: { n?: number; worlds?: number[] } = {}): string {
  if (!Number.isFinite(v) || o.n === 0) return 'keine Daten';
  if (o.n !== undefined && o.n < FEW_CASES) return 'zu wenige Fälle';
  if (v >= lo && v <= hi) {
    const xs = o.worlds?.filter(Number.isFinite) ?? [];
    return xs.length && xs.filter((x) => x >= lo && x <= hi).length / xs.length < WORLDS_OK ? 'gelb' : 'grün';
  }
  return v >= lo - span && v <= hi + span ? 'gelb' : 'rot';
}
