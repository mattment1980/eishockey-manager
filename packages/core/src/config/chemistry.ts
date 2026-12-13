/**
 * Stellschrauben: Chemie, Moral, Kapitänswahl.
 * Genutzt in: chemistry.ts.
 * Prüfen nach Änderung: pnpm check:params chemistry (zusätzlich: pnpm sim calibrate 10).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const CHEM_START = 30;

/**
 * Kapitänswahl für die neue Saison (Kaderplanung in der Sommerpause): `null` = automatisch (bester Leader).
 * Ein neuer Kapitän freut sich (+6 Moral), ein abgesetzter Kapitän ist enttäuscht (−5, Teamplayer nur −2).
 */
export const CAPTAIN_PICK = { NEW: 6, DEPOSED: -5, DEPOSED_TEAMPLAYER: -2 };

/** Moral nach jedem Spiel (chemistry.ts, updateAfterGames) */
export const MORALE = {
  /** Erwartete Eiszeit in Minuten je Vertragsrolle; deutlich weniger (−4) drückt die Moral */
  EXPECTED_TOI: { star: 17, top: 15, regular: 12, depth: 8, prospect: 6 } as Record<string, number>,
  /** Moral pendelt je Spiel um diesen Anteil Richtung 60 zurück (+ Motivation Cheftrainer ÷ 400) */
  DRIFT: 0.04,
  /** Ersatzwert für die Trainer-Motivation, wenn kein Cheftrainer da ist */
  DRIFT_NO_COACH: 0.025,
  /** Weniger Eiszeit als erwartet: Moral je Minute unter (Erwartung − TOI_GRACE), höchstens TOI_MAX je Spiel (× Diva, ÷ Teamplayer) */
  TOI_GRACE: 2, TOI_PER_MIN: 0.4, TOI_MAX: 3,
  /** Exit-Gespräch: Spieler fühlt sich übergangen, wenn seine Ø-Eiszeit so viele Minuten unter EXPECTED_TOI liegt (2–5) */
  EXIT_TOI_SHORT: 3,
};

/**
 * P-12 a7 Neue Moral (R11, Entwurf `docs/p12-moral-entwurf.md`, Matthias 13.12.2026): Die Moral läuft nach jedem Spiel des Vereins
 * zur persönlichen Mitte statt fest Richtung 60 (Tempo wie MORALE.DRIFT). Mitte = BASE + Charakter + Kabine + Trainer + Rolle/Eiszeit
 * + Heimkabine (+ Führungslage mit 12b), begrenzt MIN–MAX. Sieg und Niederlage wirken nicht direkt (R3). Startwerte (T-07, Nacheichung P-22).
 */
export const MORALE_MIDDLE = {
  BASE: 60,
  /** Charakter: Punkte × Abweichung d = (Wert − 100)/100; Ego zählt nur über der Mitte (abziehend) */
  CHAR: { composure: 8, sociability: 6, agreeableness: 4 } as Record<string, number>, EGO: 6,
  /** Kabine: Ø der BEST_N besten Beziehungen × BEST_W + Ø der WORST_N schlechtesten × WORST_W (Ausreißer zählen); Einzelgänger × LONER */
  BEST_N: 2, BEST_W: 0.08, WORST_N: 2, WORST_W: 0.12, LONER: 0.33,
  /** Beziehung zum Cheftrainer × COACH_W */
  COACH_W: 0.08,
  /**
   * Rolle und Eiszeit: gleitender Schnitt über ICE_WINDOW Spiele (≈ 6–8 Wochen) gegen die Erwartung der Rolle (MORALE.EXPECTED_TOI,
   * Torhüter EXPECTED_TOI_G) − MORALE.TOI_GRACE; je Minute darunter − ICE_PER_MIN, höchstens ICE_MAX; Empfindlichkeit × (1 + Ego − Verträglichkeit, je über der Mitte)
   */
  ICE_WINDOW: 16, ICE_PER_MIN: 1.2, ICE_MAX: 8,
  EXPECTED_TOI_G: { star: 50, top: 40, regular: 25, depth: 10, prospect: 5 } as Record<string, number>,
  /** Spielraum der Mitte */
  MIN: 20, MAX: 90,
  /** Kabinenclown im Kader: unter der Mitte läuft die Moral × CLOWN schneller zurück (a4b) */
  CLOWN: 1.3,
};

/** Reihenchemie (0–100) */
export const CHEM = {
  /** Wachstum je gemeinsamem Spiel: Anteil der Lücke bis TARGET */
  GROWTH: 0.035, TARGET: 92,
  /** Zusatz je Teamplayer im Paar und Spiel */
  TEAMPLAYER_BONUS: 0.8,
  /** Verblassen je Spieltag ohne gemeinsamen Einsatz; gelöscht, wenn so weit unter dem Startwert */
  DECAY: 0.5, FORGET_BELOW_START: 10,
};
