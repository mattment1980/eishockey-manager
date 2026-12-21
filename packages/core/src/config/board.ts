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
 */
export const BOARD_STREAK = { TRUST: 1 };

/**
 * P-12 b7 Trainerwechsel der KI (Matthias 14.12.2026): nur in der Hauptrunde, frühestens nach MIN_GAMES Spielen, nicht in den letzten
 * LAST_WEEKS Wochen. Auslöser: Vorstandsvertrauen unter TRUST (Geduld nach Vereinstyp) und mindestens LOSS_STREAK Niederlagen in Folge und
 * (Ruhe unter CALM oder Platz mindestens PLACE_BEHIND hinter dem Saisonziel). Nicht ab Eskalationsstufe MAX_STAGE + 1, frühestens GAP_WEEKS
 * nach dem letzten Wechsel. Nachfolger aus dem Markt in derselben Klasse: Können (Schnitt Taktik, Motivation, Disziplin, Entwicklung,
 * Anzeige 1–20) zwischen alt − BELOW und alt + ABOVE; sonst bleibt der Trainer.
 */
export const COACH_FIRE = {
  MIN_GAMES: 10, LAST_WEEKS: 4,
  TRUST: { patron: 40, tradition: 30, promoted: 30, corporate: 25, development: 20 } as Record<ClubProfile, number>,
  LOSS_STREAK: 3, CALM: -30, PLACE_BEHIND: 3, MAX_STAGE: 1, GAP_WEEKS: 20,
  BELOW: 2, ABOVE: 1,
};

/** P-12 b7 Vertragsauflösung eines Unruhestifters durch die KI mitten in der Saison: Kabine unter CABIN und Ruhe unter CALM, ohne Eskalation,
 * Saisonende laut Plan nach Abfindung nicht unter der Untergrenze des Korridors, höchstens einer je GAP_DAYS Tage. Spannen −60–−20 / −50–−10 / 14–60 */
export const TROUBLE_RELEASE = { CABIN: -40, CALM: -30, GAP_DAYS: 30 };

/**
 * T-14 E3.43 Vorstand (Matthias 21.12.2026): monatlicher Zwischenstand und Neubewertung im Sommer.
 * ON: aus = Vertrauen wie bisher (monatlich ±0,5 je Platz gegen den Zielplatz, Saisonbilanz obendrauf).
 * An: Jeden Monat rechnet der Vorstand die Saisonbilanz vorläufig (Sport nach aktuellem Platz, Kaderplanung, Junge, Zuschauer)
 * und sein Anteil am Vertrauen geht SNAP_STEP des Wegs dorthin; die Saisonbilanz ersetzt den Zwischenstand (keine Doppelzählung).
 * Zum Start der neuen Saison geht das Vertrauen SUMMER_PULL des Wegs zu SUMMER_MID (neue Saison, neue Chance).
 * Spannen: SNAP_STEP 0,3–0,7, SUMMER_PULL 0,3–0,7, SUMMER_MID 50–65. Im Code nur über `boardSnapOn()` lesen.
 */
export const BOARD_T14 = {
  ON: false, SNAP_STEP: 0.5, SUMMER_PULL: 0.5, SUMMER_MID: 60,
  /**
   * Pleitenserie (Matthias 21.12.2026, A und B): STREAK_REG_ONLY – für die Serie des Vorstands zählen nur Niederlagen nach regulärer Spielzeit,
   * eine Niederlage nach Verlängerung oder Penaltyschießen (ein Punkt) beendet sie. STREAK_SNAP – der Abzug wirkt sofort und wird zugleich Teil des
   * Zwischenstands, der sich monatlich zum aktuellen Urteil bewegt und am Saisonende durch die Saisonbilanz ersetzt wird (keine Altlast).
   */
  STREAK_REG_ONLY: true, STREAK_SNAP: true,
};
export const boardSnapOn = (): boolean => BOARD_T14.ON;
