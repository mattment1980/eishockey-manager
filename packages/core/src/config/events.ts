/**
 * Stellschrauben: Events (Termine, Zufallsereignisse, Stimmung).
 * Genutzt in: events.ts.
 * Prüfen nach Änderung: pnpm check:params events (zusätzlich: pnpm simlab --welten 3 --saisons 4 --spiele wuerfel).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const EVT = {
  /** P-12 a8 Fanliebling: Fanstimmung + FAN_FAVORITE je Spiel, in dem er spielt (0–0,5) */
  FAN_FAVORITE: 0.2,
  /**
   * P-08 (Matthias 07.12.2026): Geldbeträge der Ereignisse wachsen mit der Größe des Vereins – Betrag × Umsatz der Vorsaison ÷ MONEY_REF,
   * begrenzt MONEY_MIN–MONEY_MAX (vorher fester Betrag: in Liga 3 1,6 % des Umsatzes, in Liga 1 0,2 %). Spanne REF 2–6 Mio.
   */
  MONEY_REF: 4_000_000, MONEY_MIN: 0.3, MONEY_MAX: 3,
  /** Unvorhergesehenes je Saison (Strafen, Abfindungen, Ereignisse) als Anteil am Umsatz – fließt in die Planung (Etat, Saisonkalkulation). Spanne 0–0,02 (T-14 S3b) */
  PLAN_SHARE: 0.01,
  /** Abstand zwischen Zufallsereignissen in Tagen (frühestens / spätestens) */
  MIN_GAP: 12,
  MAX_GAP: 24,
  /** Abnutzung: jede Wiederholung in den letzten 4 Wochen senkt die Wirkung */
  WEAR: 0.6,
  /** „Spiel der Saison“: Formschub im Spiel, danach Delle */
  GOS_FORM: 12,
  GOS_MORALE_AFTER: -4,
  GOS_FITNESS_AFTER: -5,
  /** KI-Vereine: Anteil der Zufallsereignisse, in denen sie die Standardantwort wählen (sonst eine andere) */
  AI_FALLBACK: 0.5,
  /** KI-Vereine: Wahrscheinlichkeit für einen Termin ohne besonderen Anlass */
  AI_TERMIN_CHANCE: 0,
  /**
   * KI-Vereine: Termine aus der Lage. Mannschaftsbesprechung ab TALK_STREAK Niederlagen in Folge (2–6), aufbauend unter Ø Moral TALK_SOFT_BELOW,
   * sonst fordernd (35–60); Teamabend unter Ø Moral EVENING_BELOW (30–55); Autogrammstunde unter Fanstimmung AUTOGRAPH_BELOW (25–50)
   */
  AI_TERMINE: { TALK_STREAK: 3, TALK_SOFT_BELOW: 45, EVENING_BELOW: 42, AUTOGRAPH_BELOW: 38 },
  /** KI-Vereine: Werbedreh für offene Sponsoren-Pflichttermine (höchstens alle 6 Wochen) */
  AI_PROMO_CHANCE: 0.15,
  /** Fanstimmung pendelt nach jedem Spiel um diesen Anteil zur Mitte zurück */
  FANS_REVERT: 0.05,
  /**
   * P-12 b3a (R23, Matthias 13.12.2026): Fans reagieren gegen die Erwartung des Spiels – Siegchance p = 1/(1 + e^(−Stärkeabstand/EXPECT_SCALE))
   * aus der Mannschaftsstärke beider Teams; Sieg × 2(1 − p), Niederlage × 2p (p = 0,5: wie vorher). Spanne 8–30 (kleiner = Erwartung zählt mehr)
   */
  EXPECT_SCALE: 15,
  /**
   * P-12 b4 Playoff-Prämie des Mannschaftsrats (R14, Matthias 13.12.2026: Variante A): Anteil am Umsatz der Vorsaison je erreichter Runde,
   * aufaddiert (Meister 5,5 %); gezahlt nur bei erreichter Runde – Geldsenke, die nur bei Erfolg greift. Erwartung nach Saisonziel:
   * Titel/Halbfinale × FAVORITE, Viertelfinale × 1, darunter × UNDERDOG; Wortführer ± LEADER × (Ego + Ehrgeiz − 200)/200 (gedeckelt ±1).
   * Gegenangebot = COUNTER der Forderung. Spannen: Anteile je 0–0,05, FAVORITE 1–1,5, UNDERDOG 0,5–1, LEADER 0–0,4, COUNTER 0,4–0,8
   */
  /**
   * P-12 b5a Einzelgespräch (Matthias 14.12.2026: Absicht wählen, höchstens 3 je Spieler und Saison, ein Gespräch je Woche über den Wochentermin):
   * Chance = BASE + Beziehung Trainer–Spieler × COACH/100 + Passung der Absicht zu den Grundeigenschaften × FIT + Psychologe × PSY × Qualität.
   * Wirkung bei Erfolg/Misserfolg (Moral flüchtig, Beziehung nachhaltig); in kaputter Kabine (unter BROKEN) × BROKEN_F (R19).
   */
  TALK: { BASE: 0.5, COACH: 0.4, FIT: 0.35, PSY: 0.12, PER_SEASON: 3, MORALE: 7, MORALE_BAD: -5, REL: 8, REL_BAD: -6, PAIR: 15, PAIR_BAD: -10 },
  /** Kabine gilt ab hier als kaputt: Maßnahmen auf Beziehungen und Moral wirken nur noch mit BROKEN_F (R19). Spanne −60 … −20 / 0,1–0,6 */
  BROKEN: -40, BROKEN_F: 0.3,
  /**
   * P-12 b5a Psychologe: Frühwarnung ab Kabinenstimmung WARN_PSY (guter Psychologe früher: + Qualität × WARN_Q), ohne Psychologen warnt der
   * Co-Trainer erst ab WARN_COACH; höchstens alle WARN_WEEKS Wochen. Rat: Treffer der besten Maßnahme mit Wahrscheinlichkeit ADVICE_MIN … ADVICE_MAX nach Qualität.
   */
  /** COACH_Q: ohne Psychologen rät der Co-Trainer mit diesem Anteil seiner Qualität (0–0,6, P-12 b7) */
  PSY: { WARN_PSY: -15, WARN_Q: 15, WARN_COACH: -45, WARN_WEEKS: 4, ADVICE_MIN: 0.45, ADVICE_MAX: 0.9, COACH_Q: 0.35 },
  /** P-12 b7 KI (Matthias 14.12.2026): fragt ihren Psychologen, wenn die Ruhe unter ASK_CALM liegt (Co-Trainer erst unter ASK_CALM_COACH), und bucht den Rat; ohne Psychologen
   *  Pressekonferenz bei Vorstandsvertrauen oder Fanstimmung unter PRESS_BELOW, Mäzen-Abend bei Mäzen-Stimmung unter BACKER_BELOW. Spannen −20–30 / 25–45 / 25–50 */
  /** PRESS_GAP: KI hält eine Pressekonferenz frühestens PRESS_GAP Wochen nach der letzten (T-14 S3 P4, E3.26; 2 = Sperrzeit des Termins wie beim Manager). Spanne 2–12 */
  /** HONOR (E3.53): KI ehrt ihren Mäzen (einmal je Saison) bei Ruhe unter CALM und Mäzen-Stimmung unter BELOW; CALM −101 = aus. Spannen −101–0 / 40–75 */
  AI_P12: { ASK_CALM: 10, ASK_CALM_COACH: -20, PRESS_BELOW: 35, BACKER_BELOW: 40, PRESS_GAP: 6,
    // Mäzen ehren
    // (E3.53)
    HONOR: { CALM: -30, BELOW: 60 },
  },
  /**
   * P-12 b5b Gegenmittel am Personal: Suspendierung (Moral, Bindung, Beziehung zum Trainer; Freunde rücken ab, Gegner heran;
   * „bis auf Weiteres“ = UNTIL_FURTHER Spiele ≈ 6 Wochen, Wirkung doppelt), Kapitänswechsel (neuer/alter Kapitän, zweiter Wechsel in einer Saison kostet bei allen).
   */
  PERSONNEL: {
    UNTIL_FURTHER: 12, SUSP_MORALE: -8, SUSP_BOND: -6, SUSP_COACH: -15, SUSP_FRIENDS: -4, SUSP_ENEMIES: 3,
    CAPTAIN_NEW: 5, CAPTAIN_OLD: -6, CAPTAIN_COACH: 6, CAPTAIN_CHAOS: -1.5,
  },
  /**
   * P-12 b5c Pressekonferenz: Zahl der Fragen; Presseraum (Stufe 0–3) verstärkt gute Antworten × (1 + ROOM × Stufe) und dämpft schlechte
   * × (1 − ROOM × Stufe); unbeantwortete Fragen beantwortet nach SPOKES_DAYS Tagen der Pressesprecher (Co-Trainer) nach Charakter.
   */
  PRESS: { QUESTIONS: 3, ROOM: 0.15, SPOKES_DAYS: 6 },
  PLAYOFF_BONUS: {
    SHARE: { Viertelfinale: 0.005, Halbfinale: 0.01, Finale: 0.015, title: 0.025 } as Record<string, number>,
    FAVORITE: 1.25, UNDERDOG: 0.75, LEADER: 0.2, COUNTER: 0.6,
  },
};

/**
 * P-12 b3a Taktgeber (R26, Matthias 13.12.2026): Anlässe aus der Lage statt im festen Takt (Schalter aus = MIN_GAP/MAX_GAP wie vorher).
 * Je Quelle getrennte Raten für gute und schlechte Anlässe; Lagewert der Quelle (Kabine: Kabinenstimmung, Führung: Führungslage, je × Umfeld)
 * verschiebt sie gegenläufig – Rate × 2^(∓Lage / DOUBLE). Kein Deckel. Startwerte für die Kalibrierung (R21: 1–2 Kipper je Liga und Saison).
 */
export const LAGE = {
  /** Anlässe je Monat bei Lage 0, je Richtung (gut und schlecht gleich). Spanne 0,3–3 */
  RATE: { cabin: 0.6, lead: 0.5 },
  /** neutrale Anlässe (Wirtschaft, Grippe …) je Monat, unabhängig von der Lage. Spanne 0,2–1,5 */
  NEUTRAL: 0.3,
  /**
   * Schärfe der Anlässe (T-14 S3 P4, E3.27): Faktor auf die psychologischen Wirkungen (Moral, Beziehung, Bindung, Fans, Vorstand, Mäzen) aller
   * Anlässe, nicht auf Geld, Zuschauer oder Spielwerte. E3.27: Raten × 0,6, Schärfe 1 / 0,6 – gleicher Druck, weniger Fragen. Spanne 0,5–2,5
   */
  STRENGTH: 1 / 0.6,
  /** Verdopplung der Rate je so viele Punkte Lage. Spanne 25–100 */
  DOUBLE: 50,
  /** Drossel nur für die Fragen an den Manager: Tage Abstand zwischen zwei Popups (10 = höchstens 3 im Monat, Matthias 13.12.2026; später ggf. mehr). Spanne 3–21 */
  POPUP_GAP: 10,
  /** Wahl von KI-Trainer und Co-Trainer: Gewicht je Antwort = exp(LEAN_K × Σ Neigung × (Wert − 100)/100). Spanne 0,5–4 */
  LEAN_K: 2,
  /** Durchsickern eines Kabinen-Anlasses: Grundchance des Eintrags + je Lautsprecher/Intrigant LOUD + bei negativer Kabine CABIN_BAD × (−Kabine/100). Spanne je 0–0,3 */
  LEAK_LOUD: 0.1, LEAK_CABIN_BAD: 0.15,
  /** Folgen des Durchsickerns: Fanstimmung und Vorstandsvertrauen (Punkte). Spanne −8 … 0 */
  LEAK_FANS: -3, LEAK_BOARD: -2,
};

/**
 * Wirkungen von Charakterzügen auf Mannschaftsbesprechung, Exit-Gespräche, Pressetermine, Fanstimmung (P-12 a4b, Entscheidungen Matthias 13.12.2026 im Zugkatalog `docs/p12-zugkatalog.md`).
 * Startwerte für die Kalibrierung (T-07). Ein neuer Zug mit Wirkung in diesem Bereich bekommt hier seine Zeile.
 */
export const EVENT_TRAITS = {
  /** Medienliebling: je Medienliebling im Kader Fanstimmung + FANS je Spiel (0–0,6), positive Fan-Wirkung von Presseterminen und Trikotverkauf × (1 + MEDIA) (0–0,5). Fanshop: STADIUM_TRAITS; Kehrseite mit 12b */
  medienliebling: { FANS: 0.3, MEDIA: 0.25 },
  /** Leader als Kapitän: + TALK auf den Erfolg der Mannschaftsbesprechung (bisher im Code) */
  leader: { TALK: 2 },
  /** Motivator im Trainerteam: + TALK auf den Erfolg der Mannschaftsbesprechung (bisher im Code) */
  motivator: { TALK: 4 },
  /** Lautsprecher im Kader: Moralwirkung der Mannschaftsbesprechung × TALK, in beide Richtungen (1–1,6). In 12b: Presse-Ansagen */
  lautsprecher: { TALK: 1.3 },
  /** Menschenkenner (Trainer, Co, Psychologe): + TALK auf die guten Ausgänge der Exit-Gespräche (Faktor „kenner“ in den Inhalten; 0–0,2). Sichtbarkeit mit a8 */
  menschenkenner: { TALK: 0.1 },
  /** Feuerwehrmann (Cheftrainer): in der Krise + CRISIS auf die Erfolgschance der Mannschaftsbesprechung (0–0,4) */
  feuerwehrmann: { CRISIS: 0.2 },
  /** Pressefuchs (Cheftrainer): negative Fan-Folgen von Presseterminen × DAMP (0–1). Lagebild mit 12b */
  pressefuchs: { DAMP: 0.5 },
};

/**
 * T-14 E3.42 Fanstimmung gegen die Erwartung (Matthias 21.12.2026).
 * ON: aus = Fanstimmung wie bisher (feste Beträge je Ergebnis × Erwartungsfaktor, Lieblinge als Plus je Spiel).
 * An: Änderung je Spiel = K × 2 × (Ergebnis − erwartete Siegchance); Ergebnis Sieg 1, Sieg n. V. OT_WIN, Niederlage n. V. OT_LOSS, Niederlage 0;
 * ab 3 Toren Abstand × BIG. Erwartung aus der Mannschaftsstärke, Heimteam + HOME_EDGE Stärkepunkte (≈ 55 % Heimsiege bei gleich starken Teams).
 * Ein ausgeglichenes Spiel bringt ±K, der Favorit gewinnt wenig und verliert viel – im Mittel gleicht es sich aus.
 * Lieblinge verschieben die Mitte, zu der die Stimmung zurückpendelt: je aufgestelltem Fanliebling FAV_MID, je Medienliebling im Kader MEDIA_MID,
 * zusammen höchstens MID_MAX. FAV_NORMAL (E3.48): so viele aufgestellte Lieblinge gelten als normal (0 oder 1) – mit 1 senkt ein Kader ohne
 * Liebling die Mitte um FAV_MID, der zweite hebt sie.
 * GOAL (E3.54): auch der Tabellenplatz verschiebt die Mitte – PER Punkte je Platz über (+) oder hinter (−) dem Zielplatz des Saisonziels
 * (`PLAN.GOAL_PLACE`), höchstens ± MAX, ab FROM_GAME eigenen Spielen der Hauptrunde. Klassenerhalt ab `COACH_FIRE.GOAL.SURVIVAL_PLACE` zählt mindestens
 * wie `COACH_FIRE.PLACE_BEHIND` Plätze dahinter. PER 0 = aus. Spannen PER 2–5, MAX 10–20, FROM_GAME 5–15.
 * Spannen: K 1–2, HOME_EDGE 0–5, FAV_MID 1–3, MEDIA_MID 1–2, MID_MAX 4–8. Im Code nur über `fansT14On()` lesen.
 */
export const FANS_T14 = {
  ON: true,
  // Ergebnis gegen die Erwartung
  K: 1.5, OT_WIN: 0.75, OT_LOSS: 0.25, BIG: 1.4, HOME_EDGE: 3,
  // Mitte: Lieblinge
  FAV_MID: 2, MEDIA_MID: 1.5, MID_MAX: 6,
  FAV_NORMAL: 1,
  // Mitte: Tabellenplatz
  // gegen das Saisonziel
  GOAL: { PER: 4, MAX: 15, FROM_GAME: 10 },
};
export const fansT14On = (): boolean => FANS_T14.ON;

/**
 * Zufallsereignisse mit Schweregrad (T-14 E3.49, Matthias 21.12.2026). ON aus = Ereignisse wie bisher, keine schweren.
 * An: Einträge mit `grade` wirken mit SCALE[Grad] statt mit `LAGE.STRENGTH`; klein ± 2–3, mittel ± 5–7, schwer ± 15–20 auf einen Wert.
 * SEVERE_PER_MONTH: schwere Ereignisse je Verein und Monat, je zur Hälfte gut und schlecht (0,037 ≈ eines in drei Saisons).
 * In jedem Grad wiegen gute und schlechte gleich viel (Test `events`). Spannen: SCALE 0,5–1,5 · SEVERE_PER_MONTH 0–0,1. Nur über `gradesOn()` lesen.
 */
export const GRADES_T14 = { ON: true, SCALE: { small: 0.8, medium: 1, severe: 1 }, SEVERE_PER_MONTH: 0.037 };
export const gradesOn = (): boolean => GRADES_T14.ON;
