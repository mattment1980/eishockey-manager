import type { ClubProfile } from '@ehm/schema';
/**
 * Stellschrauben: Vorstand (Saisonbilanz, Vorstandssitzung).
 * Genutzt in: board.ts, boardMeeting.ts.
 * Prüfen nach Änderung: pnpm check:params board.
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

/** Gewichte der Kategorien für die Veränderung des Vertrauens (Punkte je Notenstufe). Spanne je Kategorie 0–10 */
export const BOARD_WEIGHTS = { sport: 7, finance: 4, squad: 2, youth: 1, fans: 1 } as const;

export const BOARD = {
  /** Saisonziel um genau eine Stufe verfehlt: so viel Vertrauen kostet das statt `BOARD_WEIGHTS.sport` (E4.25). Ein Abstieg kostet immer voll. Spanne 0–7 */
  NEAR_MISS: 3,
  /** Vertrauen, ab dem ein Ultimatum gestellt wird */
  ULTIMATUM_BELOW: 35,
  /** Vertrauen, ab dem der Vorstand mehr Geld freigibt */
  AMBITION_FROM: 45,
  /** Urlaub je Spieler (Z-6, Sommerpläne): Moral beim Saisonwechsel für „Entspannen“ bzw. Trainingsplan, Faktor des Trainingsplans auf den Leistungstest */
  REST_MORALE: 2,
  PLANS_MORALE: -1.5,
  PLANS_DEV: 1.03,
  /**
   * Finanznote der Saisonbilanz (P-06, Matthias 07.12.2026): Ergebnis gegen den Plan, Abweichung als Anteil der Einnahmen der Saison.
   * Ab GREAT über Plan sehr gut, ab KEPT (Plan eingehalten) gut, ab OK ausreichend, ab POOR schwach, darunter schlecht.
   * DEEP: Konto tiefer im Minus als dieser Anteil am Umsatz → Note höchstens GRADE_CAP_RESTRUCTURE. Spannen GREAT 0,01–0,05, OK −0,01 – −0,05
   */
  FINANCE: { GREAT: 0.02, KEPT: 0, OK: -0.03, POOR: -0.08, DEEP: 0.15 },
};

/**
 * P-12 K-3 Vorstand spürt Pleitenserien (Matthias 14.12.2026): jede Niederlage ab der REL.LOSS_STREAK. in Folge kostet TRUST Vertrauen
 * × Zermürbung der Serie (`streakWear`, wie bei der Reibung). Gilt für KI-Vereine und den Manager. Spanne 0,3–3
 * EXPECT (E3.46): Serien zählen in beide Richtungen und gegen die Erwartung – Niederlage − TRUST × Zermürbung × 2 × eigene Siegchance,
 * Sieg + TRUST × Zermürbung × 2 × (1 − Siegchance); nur reguläre Ergebnisse, Siegchance wie bei den Fans (`homeWinChance`).
 * Der Favorit verliert mit einer Pleitenserie viel, der Außenseiter wenig; im Schnitt der Liga ± 0. false = nur Niederlagen, jede gleich.
 */
export const BOARD_STREAK = { TRUST: 1.5, EXPECT: true };

/**
 * P-12 b7 Trainerwechsel der KI (Matthias 14.12.2026): nur in der Hauptrunde, frühestens nach MIN_GAMES Spielen, nicht in den letzten
 * LAST_WEEKS Wochen. Auslöser: Vorstandsvertrauen unter TRUST (Geduld nach Vereinstyp) und mindestens LOSS_STREAK Niederlagen in Folge und
 * (Ruhe unter CALM oder Platz mindestens PLACE_BEHIND hinter dem Saisonziel). Nicht ab Eskalationsstufe MAX_STAGE + 1, frühestens GAP_WEEKS
 * nach dem letzten Wechsel. Nachfolger aus dem Markt in derselben Klasse: Können (Schnitt Taktik, Motivation, Disziplin, Entwicklung,
 * Anzeige 1–20) zwischen alt − BELOW und alt + ABOVE; sonst bleibt der Trainer.
 * GOAL (E3.53, zweiter Weg „Saisonziel verfehlt“): ab MIN_GAMES Spielen, LOSS_STREAK Niederlagen in Folge, mindestens PLACE_BEHIND Plätze hinter dem
 * Saisonziel (Klassenerhalt: Platz SURVIVAL_PLACE oder schlechter), Vertrauen unter TRUST; TRUST 0 = aus. Spannen TRUST 0–60 · MIN_GAMES 10–25.
 * DIRECTOR (E3.55): Der Sportdirektor sucht den Nachfolger – den besten der passenden trifft er nach Können (`hitChance`, ohne Sportdirektor Können 0),
 * sonst wird es irgendeiner von ihnen; aus = immer der beste.
 * SUMMER (E3.53): Prüfung nach der Saisonbilanz (Vertrauen unter der Geduld, keine Serie nötig); der „Neue Besen“ wirkt dann zum ersten Spieltag.
 */
export const COACH_FIRE = {
  MIN_GAMES: 10, LAST_WEEKS: 4,
  TRUST: { patron: 40, tradition: 30, promoted: 30, corporate: 25, development: 20 } as Record<ClubProfile, number>,
  LOSS_STREAK: 3, CALM: -30, PLACE_BEHIND: 3, GAP_WEEKS: 20,
  /** höchste Eskalationsstufe, in der die KI wechselt. Spanne 0–2 */
  MAX_STAGE: 2,
  BELOW: 2, ABOVE: 1,
  GOAL: { TRUST: 40, MIN_GAMES: 15, LOSS_STREAK: 2, SURVIVAL_PLACE: 13 },
  SUMMER: true,
  /** Suche durch den Sportdirektor
   *  (sonst findet die KI immer den Besten). an/aus */
  DIRECTOR: true,
};

/** P-12 b7 Vertragsauflösung eines Unruhestifters durch die KI mitten in der Saison: Kabine unter CABIN und Ruhe unter CALM, ohne Eskalation,
 * Saisonende laut Plan nach Abfindung nicht unter der Untergrenze des Korridors, höchstens einer je GAP_DAYS Tage. Spannen −60–−20 / −50–−10 / 14–60.
 * ON_WISH: bittet ein Unruhestifter um Freigabe, löst die KI den Vertrag auf (aus = Wahl nach Charakter des Trainers wie bei jedem anderen).
 * NO_RENEWAL: die KI verlängert Verträge von Unruhestiftern nicht (aus = sie zählen wie jeder andere).
 * MAX_STAGE: höchste Eskalationsstufe, in der die KI auflöst (0–2); PROTECT_TOP: die so viele besten Spieler gibt sie nie ab (0–5) (E3.53) */
export const TROUBLE_RELEASE = { CABIN: -10, CALM: -30, GAP_DAYS: 30, ON_WISH: true, NO_RENEWAL: true, MAX_STAGE: 1, PROTECT_TOP: 3 };

/**
 * T-14 E3.43 Neubewertung im Sommer (Matthias 21.12.2026): Zum Start der neuen Saison geht das Vorstandsvertrauen SUMMER_PULL des Wegs
 * zu SUMMER_MID – neue Saison, neue Chance; wer schlecht war, startet weiter unter der Mitte. ON aus = kein Neustart.
 * Spannen: SUMMER_PULL 0,3–0,7, SUMMER_MID 50–65. Im Code nur über `boardSummerOn()` lesen.
 */
export const BOARD_T14 = { ON: true, SUMMER_PULL: 0.5, SUMMER_MID: 60 };
export const boardSummerOn = (): boolean => BOARD_T14.ON;
