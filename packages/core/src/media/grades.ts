/**
 * Spielernoten (L-02): Schulnote 1,0–6,0 in halben Schritten je Spieler und Spiel, wie im Kicker.
 * Anzeige-Helfer; die Rechnung liegt in `training/grades.ts`.
 * Gewichte in config/grades.ts (GRADES). Konzept: Projekt spielernoten.md.
 */
import type { MatchResult } from '../base/index.ts';
import type { Grade2 } from '../training/index.ts';

/** Note ×2 → Anzeige „2,5“ */
export const fmtGrade = (g2: number) => (g2 / 2).toFixed(1).replace('.', ',');

/** Notenschnitt aus Summe (×2) und Anzahl → Note (Zahl, eine Nachkommastelle) oder null */
export const avgGrade = (sum2: number | undefined, n: number | undefined): number | null =>
  n ? Math.round((sum2! / n / 2) * 100) / 100 : null;

/** Anzeige eines Schnitts „3,25“ */
export const fmtAvg = (v: number | null) => (v == null ? '–' : v.toFixed(2).replace('.', ','));

/** Noten nach Seite aufteilen (Speicherform am Spielergebnis) */
export function gradesBySide(res: MatchResult, grades: Record<string, Grade2>): [Record<string, Grade2>, Record<string, Grade2>] {
  const out: [Record<string, Grade2>, Record<string, Grade2>] = [{}, {}];
  for (const s of res.playerStats) if (grades[s.playerId] !== undefined) out[s.team][s.playerId] = grades[s.playerId];
  return out;
}

/** Alle Noten eines gespeicherten Spiels (beide Seiten) als eine Liste */
export const gradesOf = (r: { grades?: [Record<string, number>, Record<string, number>] } | undefined): [string, number, 0 | 1][] =>
  r?.grades ? ([0, 1] as const).flatMap((s) => Object.entries(r.grades![s]).map(([id, g]) => [id, g, s] as [string, number, 0 | 1])) : [];
