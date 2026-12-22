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
  /**
   * Woche ohne Pflichtspiel (Vorbereitung, Spielpause; nur P-12): Die Moral rückt nach dem Training so weit zur persönlichen Mitte
   * wie nach IDLE_WEEK_GAMES Spielen – sonst summieren sich die Trainingskosten der Vorbereitung ohne Gegengewicht (O-84).
   * 2 ≈ Spiele einer Saisonwoche. Spanne 0–4 (T-14 Schicht 3)
   */
  IDLE_WEEK_GAMES: 2,
  /** Weniger Eiszeit als erwartet: Moral je Minute unter (Erwartung − TOI_GRACE), höchstens TOI_MAX je Spiel (× Diva, ÷ Teamplayer) */
  TOI_GRACE: 2, TOI_PER_MIN: 0.4, TOI_MAX: 3,
  /** Exit-Gespräch: Spieler fühlt sich übergangen, wenn seine Ø-Eiszeit so viele Minuten unter EXPECTED_TOI liegt (2–5) */
  EXIT_TOI_SHORT: 3,
  /** Untergrenze der Moral nach Abzügen (Spiel, Exit-Gespräch, Sommerplan, Gehaltsverzicht, Versprechen). Spanne 0–20 */
  FLOOR: 5,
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
  BEST_N: 2, BEST_W: 0.16, WORST_N: 2, WORST_W: 0.24, LONER: 0.33,
  /** Beziehung zum Cheftrainer × COACH_W */
  COACH_W: 0.12,
  /**
   * Rolle und Eiszeit: gleitender Schnitt über ICE_WINDOW Spiele (≈ 6–8 Wochen) gegen die Erwartung der Rolle (MORALE.EXPECTED_TOI,
   * Torhüter EXPECTED_TOI_G) − MORALE.TOI_GRACE; je Minute darunter − ICE_PER_MIN, höchstens ICE_MAX; Empfindlichkeit × (1 + Ego − Verträglichkeit, je über der Mitte)
   */
  ICE_WINDOW: 16, ICE_PER_MIN: 1.2, ICE_MAX: 12,
  /**
   * Eiszeit über der Rolle (E3.35): gleitender Schnitt mehr als ICE_UP_GRACE Minuten über der Erwartung der Rolle → je Minute darüber
   * + ICE_UP_PER_MIN, höchstens ICE_UP_MAX (wer mehr spielt, als ihm versprochen wurde, ist stolz; Rollenversprechen ersetzen im
   * Gehaltsmarkt Gehalt, also kein Geschenk). 0 = aus. Spannen: Punkte 0–1,2, Obergrenze 0–6, Spielraum 0–4 Minuten
   */
  ICE_UP_GRACE: 2, ICE_UP_PER_MIN: 0.6, ICE_UP_MAX: 4,
  EXPECTED_TOI_G: { star: 50, top: 40, regular: 25, depth: 10, prospect: 5 } as Record<string, number>,
  /** Spielraum der Mitte */
  MIN: 20, MAX: 90,
  /** Kabinenclown im Kader: unter der Mitte läuft die Moral × CLOWN schneller zurück (a4b) */
  CLOWN: 1.3,
  /** Heimweh-Zug: im ersten Jahr als Import Mitte − HOMESICK (0–20; a4b) */
  HOMESICK: 10,
  /**
   * Druck von außen (P-12 b2, R18): Führungslage × Umfeld (≈ −150 … +150) × OUTSIDE_W, Empfindlichkeit × (1 − Abweichung der Nervenstärke),
   * nervenstarke Spieler spüren ihn kaum, nervenschwache stärker. Spanne 0–0,15
   */
  OUTSIDE_W: 0.08,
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

/**
 * Wirkungen von Charakterzügen auf Reihenchemie (P-12 a4b, Entscheidungen Matthias 13.12.2026 im Zugkatalog `docs/p12-zugkatalog.md`).
 * Startwerte für die Kalibrierung (T-07). Ein neuer Zug mit Wirkung in diesem Bereich bekommt hier seine Zeile.
 */
export const CHEM_TRAITS = {
  /** Musterschüler: Chemie-Wachstum seiner Paare × CHEM (1–1,6) */
  musterschueler: { CHEM: 1.3 },
  /** Seele der Mannschaft im Kader: Paare unter NEW_BELOW Chemie (neu zusammengestellt, Start 30) wachsen × CHEM (1–1,6). In a5: Treiber der Beziehungen um sich herum */
  seeleDerMannschaft: { CHEM: 1.3, NEW_BELOW: 60 },
  /** Einzelgänger: Chemie seiner Paare wächst × CHEM (0,5–1). In a7/12b: Kabinenstreit und -stimmung berühren ihn kaum */
  einzelgaenger: { CHEM: 0.7 },
};
