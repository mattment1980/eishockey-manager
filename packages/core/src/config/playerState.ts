/**
 * Stellschrauben: Zustand im Spiel – Moral, Form, Fitness je Spieler (P-22, Konzept `docs/zustand-im-spiel.md`).
 * Genutzt in: base/playerState.ts (eine Quelle für Engine, Aufstellung, Anzeige und Würfeltabelle).
 * Alle Werte sind Startwerte; eingestellt werden sie nach `docs/p22-testprotokoll.md`.
 * Faustregel (T-10): 10 % auf alle Feldspielerwerte ≈ 1 Stärkepunkt ≈ +14 Prozentpunkte Siegchance.
 * Prüfen nach Änderung: pnpm check:params playerState.
 */

/** Schalter des Pakets P-22. Aus = Verhalten vor P-22 (für den gepaarten Vergleich im Labor). Nach dem Deploy abbauen. */
export const P22 = {
  ON: true,
};

/** Bezugswerte einer Mannschaft: schwach → −1, normal → 0, top → +1. Außerhalb geht es mit der Steigung des äußeren Abschnitts weiter. */
interface Ref { weak: number; normal: number; top: number }

export const STATE = {
  /** Bezugswerte Fitness (Konzept 3); oben eng, weil 99 schon „topfit“ ist */
  REF_FITNESS: { weak: 85, normal: 95, top: 99 } as Ref,
  /** Bezugswerte Form (Mannschaftsschnitt) */
  REF_FORM: { weak: 35, normal: 50, top: 65 } as Ref,
  /** Bezugswerte Moral */
  REF_MORALE: { weak: 35, normal: 60, top: 85 } as Ref,

  /**
   * Bereitschaft (Fitness und Moral) = (1 − MIN_MIX) × gewichteter Schnitt + MIN_MIX × schwächeres Glied.
   * Gewichte nur im Schnitt; Verhältnis wie das Budget (Moral 0,36 : Fitness 0,16). Spanne Gewichte 0–1.
   */
  READY_W_MORALE: 0.36,
  READY_W_FITNESS: 0.16,
  /** Anteil des schwächeren Werts an der Bereitschaft (0 = reiner Schnitt, 1 = nur das schwächste Glied); Spanne 0–1 */
  READY_MIN_MIX: 0.5,
  /** Zuschlag auf alle Spielwerte bei Bereitschaft +1 (beide top); 0,052 ≈ 0,52 Stärkepunkte (Moral 0,36 + Fitness 0,16); Spanne 0–0,1 */
  READY_UP: 0.052,
  /** Abschlag auf alle Spielwerte bei Bereitschaft −1 (beide schwach); Startwert wie nach oben, damit „top gegen schwach“ ≈ 2,5; Spanne 0–0,12 */
  READY_DOWN: 0.052,
  /** Form: Zu-/Abschlag auf alle Spielwerte bei Form-Skala ±1 (additiv, ohne schwächstes Glied); 0,024 ≈ 0,24 Stärkepunkte; Spanne 0–0,05 */
  FORM_UP: 0.024,
  FORM_DOWN: 0.024,

  /**
   * Torhüter: gleiche Bausteine, eigene Gewichte, Form führt (Konzept 6, Budget ≈ 0,25 Stärkepunkte).
   * Wirkt als Faktor auf seine Torhüterwerte. Umrechnung in Stärkepunkte ist noch nicht gemessen – Startwerte für das Testprotokoll.
   */
  G_READY_W_MORALE: 0.5,
  G_READY_W_FITNESS: 0.5,
  G_READY_MIN_MIX: 0.5,
  /** Zu-/Abschlag auf die Torhüterwerte bei Bereitschaft ±1; Spanne 0–0,05 */
  G_READY_UP: 0.01,
  G_READY_DOWN: 0.01,
  /** Zu-/Abschlag auf die Torhüterwerte bei Form-Skala ±1 (führt); Spanne 0–0,06 */
  G_FORM_UP: 0.02,
  G_FORM_DOWN: 0.02,

  /**
   * Schätzung des Trainerteams (Konzept E7): Die Abweichung vom Nennwert durch den Zustand wird auf ein Raster in Stärkepunkten
   * gerundet. Qualität = Schnitt aus Taktik und Motivation, Cheftrainer GRID_HEAD_SHARE, Co-Trainer der Rest (fehlt er, zählt sein Teil 0);
   * ohne Cheftrainer die gröbste Stufe. GRID_STEPS: Raster je Stufe (grob → fein); GRID_FROM: Qualität (Skala 1–200), ab der Stufe 2, 3, 4 gilt.
   * Grenzen nach den Vierteln über alle Ligen einer Startwelt (Liga 1 ≈ 100–130, Liga 2 ≈ 65–100, Liga 3 ≈ 40–80; Matthias 12.12.2026, Variante A).
   */
  GRID_STEPS: [0.5, 0.3, 0.2, 0.1],
  GRID_FROM: [65, 80, 105],
  /** Anteil des Cheftrainers an der Qualität des Trainerteams; Spanne 0,5–1 */
  GRID_HEAD_SHARE: 2 / 3,
};
