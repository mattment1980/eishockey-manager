/**
 * Lagebild „Ruhe im Verein“ (P-12 b2, R18): Umfeld, Führungslage, Ruhe. Doku `docs/ruhe-im-verein.md`.
 */
import type { ClubProfile } from '@ehm/schema';

/** P-12 12c Verlauf der Ruhe (nur Anzeige): LOG_WEEKS Wochenwerte; Trendpfeil, wenn die Ruhe gegenüber TREND_WEEKS Wochen vorher um mindestens TREND_STEP Punkte steigt bzw. fällt. Spannen 4–16 / 1–4 / 3–15 */
export const CALM_LOG = { LOG_WEEKS: 8, TREND_WEEKS: 3, TREND_STEP: 6 };

export const CALM = {
  /**
   * Umfeldfaktor (I-28) je Vereinstyp: verstärkt Krisen und Euphorie (> 1) oder dämpft sie (< 1); fest am Verein, beim Weltaufbau vergeben.
   * Tradition: laute Fanszene, viel Presse; Mäzen: hängt an einer Person; promoted = junger Verein ohne gewachsene Fanszene (normal, Aufstiegseuphorie
   * kommt über die Führungslage); Konzern: professionelle Ruhe; Ausbildung: geringe Erwartungen (Matthias 13.12.2026). Spanne 0,6–1,5
   */
  ENV: { tradition: 1.25, patron: 1.1, promoted: 1.0, corporate: 0.85, development: 0.8 } as Record<ClubProfile, number>,
  /** Zufall je Verein um den Wert des Typs, gleichverteilt ± ENV_SPREAD. Spanne 0–0,3 */
  ENV_SPREAD: 0.15,
  /**
   * Führungslage (R18): gewichtetes Mittel aus vier vorhandenen Werten, −100 … +100 (Matthias 13.12.2026: Finanzen zählen bewusst
   * zusätzlich zum Vorstandsvertrauen). Ohne Mäzen verteilt sich dessen Gewicht anteilig auf die übrigen. Gewichte je 0–1
   */
  W: { board: 0.3, fans: 0.3, finance: 0.2, backer: 0.2 },
  /** Mittelpunkt (= 0) von Vorstandsvertrauen, Fanstimmung, Mäzen-Stimmung (je 0–100) und Punkte Führungslage je Punkt Abweichung (±100 gedeckelt). Spanne SCALE 1–4 */
  MID: { board: 60, fans: 50, backer: 60 }, SCALE: 2.5,
  /** Finanzen nach Eskalationsstufe 0–4 (0 = Konto im Plan … 4 = Sanierung). Spanne je −100 … +50 */
  FINANCE: [20, -20, -50, -80, -100],
};


/**
 * Dämpfer an den Rändern (T-14 E3.47, Matthias 21.12.2026): In der Euphorie wirkt eine Niederlage ab der FROM_GAME. in Folge auf Fans und
 * Kabine stärker (die Fallhöhe ist größer), in der Krise ein Sieg ab dem FROM_GAME. in Folge. Faktor 1 bei Ruhe ± FROM, linear bis MAX bei
 * ± FULL. Stoß aus dem Ergebnis, kein Zurücksetzen; wer in der Krise weiter verliert, fällt wie bisher. MAX 1 = aus.
 * Spannen: MAX 1–4 · FROM 10–40 · FULL 50–80 · FROM_GAME 2–3
 */
export const DAMPER = { MAX: 3, FROM: 25, FULL: 60, FROM_GAME: 2 };
