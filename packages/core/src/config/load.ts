/**
 * Stellschrauben: Kondition und Frische (P-25, Konzept `docs/p25-fitness-belastung.md`).
 * Kondition (0–100) = Höchstniveau über Wochen, Frische (0–100 %) = Erholung über Tage; Fitness der Engine = Kondition × Frische / 100.
 * Genutzt in: base/playerState.ts (Grundniveau, Startwerte), training/ (Tempo, Ziel – ab Schritt 2).
 * Alle Werte sind Startwerte für den Messlauf (Bauanleitung Abschnitt 11). Prüfen nach Änderung: pnpm check:params load.
 */
export const LOAD = {
  /**
   * Grundniveau der Kondition ohne Training aus der Ausdauer (Anzeige 1–20): BASE_MIN bei Ausdauer 1, BASE_MIN + BASE_SPAN bei
   * Ausdauer 20, dazwischen linear. Hohe Ausdauer = höheres Niveau bei gleichem Training. Spanne BASE_MIN 45–65, BASE_SPAN 10–30 (P-25 F12)
   */
  BASE_MIN: 55,
  BASE_SPAN: 20,
  /** Grundniveau der Kondition für Torhüter, für alle gleich (ihre Ausdauer ist ein Füllwert); Spanne 55–75 (P-25 F27 b) */
  BASE_GOALIE: 65,
  /** Untergrenze der Kondition; Spanne 20–50 (P-25 Schritt 1) */
  COND_MIN: 30,
  /**
   * Startwerte neuer Spieler: Kondition = Grundniveau + START_ABOVE_BASE ± START_SPREAD (Stand eines Spielers im normalen
   * Trainingsbetrieb, Halten ≈ +10), Frische zwischen START_FRESH_MIN und 100 %. Spanne START_ABOVE_BASE 0–20, START_SPREAD 0–5,
   * START_FRESH_MIN 80–100 (P-25 Schritt 1)
   */
  START_ABOVE_BASE: 10,
  START_SPREAD: 2,
  START_FRESH_MIN: 95,
  /** Roter Bereich der Frische: darunter heißt ein Spieler „erschöpft“; Spanne 70–85 (P-25 F34 b) */
  FRESH_RED: 78,
};
