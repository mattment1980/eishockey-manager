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

/** Reihenchemie (0–100) */
export const CHEM = {
  /** Wachstum je gemeinsamem Spiel: Anteil der Lücke bis TARGET */
  GROWTH: 0.035, TARGET: 92,
  /** Zusatz je Teamplayer im Paar und Spiel */
  TEAMPLAYER_BONUS: 0.8,
  /** Verblassen je Spieltag ohne gemeinsamen Einsatz; gelöscht, wenn so weit unter dem Startwert */
  DECAY: 0.5, FORGET_BELOW_START: 10,
};
