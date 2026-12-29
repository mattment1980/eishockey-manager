/**
 * Stellschrauben der Vereinsführung (P-09, Konzept K-14). Vorläufige Werte, Eichung nach der Gesamtmessung (E50).
 * Genutzt in: core/lead/*, economy.ts (Saisonplanung), club/marketAi.ts (Monat), data/academy.ts (Jahrgang).
 * Prüfen: pnpm check:full; Wirtschaft über viele Saisons: pnpm simlab --welten 3 --saisons 6 --spiele wuerfel.
 */
import type { ClubProfile, StaffRole } from '@ehm/schema';

export type Risk = 'careful' | 'mid' | 'bold';

/**
 * Charakter des Vorstands je Vereinstyp (E46, Matthias 08./09.12.2026). Geduld = höchste Amortisationsdauer einer Investition in Jahren
 * (ungeduldig 2, mittel 4, geduldig 6, sehr geduldig 8). Risikofreude = wie tief der schlechte Fall gehen darf (RISK_FLOOR).
 * Dazu eine feste Eigenart je Verein (EIGEN_*), aus dem Vereinsnamen bestimmt (wiederholbar). Beim Mäzen-Club ist es der Mäzen (E3).
 * Spanne Geduld 2–8 Jahre.
 */
export const CHARACTER: Record<ClubProfile, { patience: number; risk: Risk }> = {
  corporate: { patience: 6, risk: 'careful' },
  patron: { patience: 2, risk: 'bold' },
  tradition: { patience: 4, risk: 'mid' },
  development: { patience: 8, risk: 'careful' },
  promoted: { patience: 4, risk: 'careful' },
};

export const LEAD = {
  /** E32: Boden des schlechten Falls als Anteil der Kreditlinie (vorsichtig: über 0 €, mittel: halbe Linie, risikofreudig: ganze Linie) */
  RISK_FLOOR: { careful: 0, mid: 0.5, bold: 1 } as Record<Risk, number>,
  /** E46: Eigenart je Verein – Geduld ±Jahre, Boden ±Anteil der Kreditlinie */
  EIGEN_PATIENCE: 1, EIGEN_FLOOR: 0.25,
  /** E5/E40c: Verschiebung der Haltung durch das Vertrauen zur Sommerplanung (je 10 Punkte unter/über 50), höchstens ±MAX_SHIFT */
  TRUST_PATIENCE: 0.3, TRUST_FLOOR: 0.05, MAX_SHIFT_PATIENCE: 1.5, MAX_SHIFT_FLOOR: 0.25,

  // ── schlechter Fall der Saison (E24, E48) ──────────────────────────────────
  /** Zuschauer vorsichtig: Anteil der Spieltagserlöse (Tageskarten, Catering) weniger; Dauerkarten sind sicher. Spanne 0,05–0,2 */
  ATT_DOWN: 0.12,
  /** Playoffs: der schlechte Fall rechnet „keine Playoffs“ (alle geplanten Playoff-Einnahmen fallen weg) */
  PLAYOFFS_LOST: 1,
  /** Prämien höher als geplant: Anteil der Spielergehälter. Spanne 0–0,05 */
  BONUS_EXTRA: 0.02,
  /** Freie Sponsorenflächen: Anteil des erwarteten Erlöses, der im schlechten Fall fehlt */
  FREE_SLOTS_DOWN: 0.5,

  // ── Strukturrisiken (Mehrjahresbild, Obergrenze; E24, E45a) ──────────────────
  /** Abstieg (nur bei Saisonziel Klassenerhalt): Anteil des Einnahmenrückgangs, der in der Folgesaison anfällt */
  RELEGATION_SHARE: 0.5,
  /** Auslaufender Sponsorvertrag: Ersatz im schlechten Fall nur zu diesem Anteil (E45a) */
  SPONSOR_REPLACE_BAD: 0.6,
  /** Mäzen-Ausstieg droht unter dieser Stimmung: der Zuschuss fällt im Mehrjahresbild weg */
  PATRON_RISK_MOOD: 40,

  // ── Korridor und Verwendung (E7, E8, E25, E41) ──────────────────────────────
  /** Aufbau des Polsters unter der Untergrenze: Anteil der Lücke je Saison (Vorbild Tilgung 34 %) */
  BUILD_RATE: 0.34,
  /** Einmalgeld über der Obergrenze wird über so viele Saisons verteilt */
  ONE_OFF_YEARS: 3,
  /** Eingeplante Playoff-Runde (E25, ab Saisonziel Viertelfinale): Heimspiele der Mindestzahl einer Serie */
  SAFE_PLAYOFF_HOMES: 2,

  // ── Eskalation (E11, E32, E41) ─────────────────────────────────────────────
  /**
   * Vertrauen, das eine Finanzkrise kostet: einmal beim ersten Eintritt in Stufe 2, zurück gibt es denselben Betrag, wenn der Verein wieder in keiner
   * Stufe ist (A-152). Ersetzt die monatlichen Abzüge für Minus und Kreditlinie (E40d/E45d). Spanne 0–10
   */
  TRUST_ENTER_STAGE2: 5,
  /** Abstand zwischen Ein- und Ausstieg einer Stufe: Anteil am Umsatz */
  HYSTERESIS: 0.02,
  /** Notausgang (E10): Abfindung verhandelt bzw. erzwungen (Anteil der Restkosten), Verlust an Glaubwürdigkeit */
  RELEASE_FEE_NEGOTIATED: 0.5, RELEASE_FEE_FORCED: 0.8,
  CRED_NEGOTIATED: 0.03, CRED_FORCED: 0.12,
  /** Glaubwürdigkeit erholt sich je Monat um diesen Betrag Richtung Startwert */
  CRED_RECOVER: 0.004,
  /** Notausgang: höchstens so viele Auflösungen je Monat */
  RELEASE_MAX_MONTH: 2,

  // ── Saisonziel (E35, E42) ──────────────────────────────────────────────────
  /** Monat, mit dessen Abschluss das endgültige Ziel feststeht (Deadline Day 31.08.) */
  GOAL_MONTH: '08',
  /** K-22 L35: Vertrauen je Stufe, die das endgültige Ziel unter dem Planziel vom Saisonende liegt (so viel wie ein knapp verfehltes Saisonziel). Spanne 2–6 */
  PLAN_MISS: 3,

  // ── Vertrauen, Anspruch, Aufträge (Baustein 4: E4, E6, E31, E33, E34, E37, E44) ─────────────────────────────
  /** Auftrag des Vorstands, wenn das Vertrauen nach der Saisonbilanz unter dieser Schwelle liegt (über dem Ultimatum 35); erfüllt +, verfehlt − */
  TASK_BELOW: 45, TASK_WIN: 12, TASK_LOSS: 6,
  /** Auftrag „Eigengewächse“: so viele eigene Talente in der Aufstellung; „Fanbasis“: so viele Punkte mehr; „Ausbau“: Halle im Schnitt so voll */
  TASK_HOMEGROWN: 2, TASK_FANBASE: 1, TASK_STADIUM_FILL: 0.95,
  /** Zurücksetzer (E31, E33): Vertrauen so viele Monate in Folge unter der Schwelle → Wechsel an der Vereinsspitze, Vertrauen auf RESET_TO */
  RESET_BELOW: 30, RESET_MONTHS: 12, RESET_TO: 50,
  /** Planungsnote (E4): Planung mehr als PLAN_TOL Plätze der Pyramide unter dem Anspruch kostet je Jahr in Folge PLAN_PER_YEAR (höchstens PLAN_MAX_YEARS Jahre) */
  PLAN_TOL: 3, PLAN_PER_YEAR: 2, PLAN_MAX_YEARS: 3,
  /** Anspruch passt sich je Saison um diesen Anteil an den tatsächlichen Platz an (etwa zehn Jahre) */
  CLAIM_ADAPT: 0.1,
};

/**
 * Feinschliff der KI-Vereinsführung: Abstiegsklauseln der Startwelt, Prämien nach Erfolgschance. Prüfen: `pnpm simlab --welten 3 --saisons 15 --spiele wuerfel`. (P-09 F1–F5)
 */
export const FINE = {
  /** F2: Startwelt – so viele schwächste Vereine je Liga geben ihren so vielen teuersten Spielern eine Abstiegsklausel (Matthias: 6–7 Vereine, 10 Spieler) */
  START_CLAUSE_CLUBS: 7, START_CLAUSE_PLAYERS: 10,
  /**
   * F5: Erfolgsprämien. Spieler werten eine Prämie mit Erfolgschance × RISK (unsicher, nie voll). Die KI tauscht mit Einmalgeld und Ziel ab
   * Halbfinale SHARE des Gehalts gegen eine Prämie gleichen Werts für den Spieler; Meisterprämie ab Titelchance TITLE_FROM, sonst Finalprämie.
   * Erwartete Kosten für den Verein = Gehaltsverzicht ÷ RISK (bei 0,6 also 1,67-fach) – das nimmt Einmalgeld aus dem Spiel. Spannen RISK 0,4–0,8, SHARE 0,05–0,2
   */
  BONUS_RISK: 0.6, BONUS_SHARE: 0.1, BONUS_TITLE_FROM: 0.1,
  /**
   * Erfolgschance nach Stärkerang in der Liga bzw. Staffel (1 = stärkster), gemessen in Lauf S4-L1 (480 Saisons) und geglättet (E4.12, E4.24);
   * Summe Titel = 1, Finale = 2. Spielen mehrere Staffeln um einen Titel, teilt `successChance` durch ihre Zahl
   */
  TITLE_CHANCE: [0.3, 0.19, 0.12, 0.09, 0.07, 0.06, 0.05, 0.04, 0.03, 0.02, 0.02, 0.01] as number[],
  FINAL_CHANCE: [0.46, 0.36, 0.24, 0.21, 0.18, 0.14, 0.11, 0.09, 0.08, 0.05, 0.05, 0.02, 0.01] as number[],
  /** Hauptrunde unter den ersten sechs nach Stärkerang, gemessen in Liga 1 und 2 (S5-geld, 176 Saisons) und geglättet; Summe 6 */
  TOP6_CHANCE: [0.9, 0.8, 0.75, 0.65, 0.6, 0.55, 0.5, 0.4, 0.3, 0.25, 0.15, 0.1, 0.05, 0.05] as number[],
  /**
   * Chance, die Playoffs zu erreichen (erste Runde nach den Pre-Playoffs; Playdowns zählen nicht), nach Stärkerang in der Liga. Bewertet die
   * Playoff-Prämie für den Spieler (× BONUS_RISK). Gemessen in Lauf S4-L1 (alle Ligen nah beieinander, weil überall 8 Vereine je Liga bzw.
   * Staffel weiterkommen – deshalb nicht durch die Zahl der Staffeln geteilt), geglättet: fällt mit dem Rang, auf 0,05 gerundet.
   * Summe ≈ 8. Ränge ohne Eintrag: 0 (A-59)
   */
  PLAYOFF_CHANCE: [0.95, 0.9, 0.85, 0.85, 0.75, 0.7, 0.65, 0.6, 0.5, 0.4, 0.35, 0.25, 0.2, 0.1] as number[],
};

export type KnowledgeArea = 'player' | 'income' | 'youth' | 'strength';

/** P-09 Baustein 5 (Wissen, `base/knowledge.ts`): Grundgenauigkeit (Streuung ohne zuständige Rolle, Anteil) und Verkleinerung durch bestes Personal (Wert 200 → × (1 − CUT)). Starke KI (E50 b, T-08): alle SD auf 0 als Simlab-Variante. Spanne SD 0–0,3, CUT 0–1. */
export const KNOWLEDGE: Record<KnowledgeArea, { SD: number; CUT: number; roles: StaffRole[]; rating: 'scouting' | 'business' | 'development' | 'tactics' }> = {
  player: { SD: 0.08, CUT: 0.7, roles: ['scout', 'sportsDirector'], rating: 'scouting' },
  income: { SD: 0.06, CUT: 0.7, roles: ['manager'], rating: 'business' },
  youth: { SD: 0.25, CUT: 0.6, roles: ['youthCoach'], rating: 'development' },
  strength: { SD: 0.03, CUT: 0.7, roles: ['headCoach'], rating: 'tactics' },
};

/** Fenster der Planungspunkte in Tagen (Herbst ab 01.10., Winter ab 05.01., Vorplanung ab 15.10.); mit K-22 beginnt Phase I des Plans ab PLAN_FROM, gezogen über PLAN_DAYS */
export const LEAD_DATES = { AUTUMN_DAYS: 45, WINTER_DAYS: 40, PRE_DAYS: 50, PLAN_FROM: '10-01', PLAN_DAYS: 31 };

/**
 * Instrumente der Leitlinien (E12, E28, E40f): Werte je Stufe der Leitlinie (Listen: Stufe 0 · 1 · 2), vorläufig, Eichung nach der
 * Gesamtmessung (E50). Genutzt in `lead/squad.ts`, `club/marketAi.ts` (Bieten, Verträge, Anträge), `market/offers.ts` (Ersatzlizenz B-12).
 * Spanne: Anteile 0–1; Listen steigen mit der Stufe (MAX_CONTRACT fällt: flexibler = kleinere Einzelverträge).
 */
export const SQUAD = {
  /** Zahlungsbereitschaft: Aufschlag auf den Marktpreis (Obergrenze im Bieterwettstreit) und Zahl der Nachbesserungen je Stufe */
  PAY_FACTOR: [0, 0.5, 1] as number[], // × SALARY_MARKET.BID_MAX
  RAISES: [1, 2, 3] as number[],
  /** Absicherung: höchster Anteil eines Einzelvertrags am Rahmen je Stufe (fest · normal · flexibel) */
  MAX_CONTRACT: [0.2, 0.175, 0.15] as number[],
  /**
   * Vorplanung (E3.45 A): Anteil des geschätzten Rahmens der nächsten Saison, den die KI vor dem Sommer bindet, je Stufe der Absicherung
   * (fest · normal · flexibel); der Rest wird im Sommer mit dem echten Rahmen vergeben. 1 = kein Puffer. Spanne 0,75–1
   */
  PRE_SHARE: [0.95, 0.9, 0.85] as number[],
  /**
   * Gehalt bei Abstieg (E3.45 B): Kürzung laut Klausel, die die KI in Verträgen über die laufende Saison hinaus vereinbart, je Stufe der
   * Absicherung; der Spieler verlangt dafür einen Ausgleich (`clauseValue`). 0 = nutzt die Klausel nicht. Spanne 0–0,3
   */
  RELEGATION_CUT: [0.1, 0.2, 0.3] as number[],
  /**
   * Der Rahmen gilt auch für die Mindestbesetzung der neuen Saison (E3.50): In der Vorplanung kauft die KI ihre ersten Plätze nur, wenn für jeden
   * weiteren offenen Pflichtplatz SLOT_RESERVE × Durchschnittsanteil übrig bleibt; beim Auffüllen im Saisonwechsel gilt der erwartete Rahmen der
   * neuen Liga statt des alten. Was dann fehlt, füllen Nachwuchsspieler. false = Pflichtplätze ohne Preisgrenze, Auffüllen mit dem alten Rahmen.
   * In der laufenden Saison bleibt Ersatz unter der Mindestbesetzung immer erlaubt (P-09 E40h). Spanne SLOT_RESERVE 0,3–1
   */
  FRAME_FOR_MIN: true,
  SLOT_RESERVE: 0.6,
  /** Klauseln „Gehalt bei Auf-/Abstieg“ gelten auch für Verträge, die vor dem Saisonwechsel für die neue Saison geschlossen wurden (E3.45 B); false = nur für laufende */
  LEVEL_PAY_NEXT: true,
  /** Kaderbreite: Zuschlag auf das Soll (F, D) je Stufe; Mindestbesetzung bei Stufe 0 */
  DEPTH_EXTRA: 1,
  /** Antrag „sportliche Chance“: Platz höchstens so weit vom Zielplatz der nächsten Stufe; Kandidat mindestens so viel besser als der Schwächste */
  REQUEST_REACH: 2, REQUEST_MARGIN: 1.5,
  /** Antrag „Ersatz“: Stammspieler (Top-N der Gruppe nach Stärke) fällt mindestens so viele Tage aus */
  REQUEST_STARTERS: { F: 9, D: 4, G: 1 } as Record<'F' | 'D' | 'G', number>, REQUEST_OUT_DAYS: 30,
  /** Ersatz für einen Abgang in der Saison (K-22 L57): höchstens so viele Anzeige-Punkte schwächer, so viele Anfragen je Woche. Spanne 1–2,5 / 1–5 */
  REPLACE_WITHIN: 1.5, REPLACE_TRIES: 3,
  /** Eiszeit für Junge (E28): Vorsprung bei der Aufstellung für Spieler bis YOUNG_AGE je Stufe des Zeithorizonts (Auswahlwert-Punkte) */
  YOUNG_AGE: 22, YOUNG_BONUS: [0, 4, 10] as number[],
};

/**
 * Gewichte (Jetzt-Wert, Zukunftswert) je Stufe des Zeithorizonts (jetzt · ausgewogen · Zukunft): Bewertung der Kandidaten
 * (`lead/value.ts`) und Wert eines Akademie-Ertrags (`youth.ts`). Spanne: je Paar Summe 1; Zukunftsanteil steigt mit der Stufe und
 * ist bei Stufe 2 größer 0 (`youth.ts` teilt dadurch).
 */
export const HORIZON_WEIGHT: [number, number][] = [[1, 0], [0.65, 0.35], [0.35, 0.65]];

/**
 * Wachstum in `lead/value.ts` (erwartete Stärke in zwei Jahren): Anteil der Lücke zum Potenzial je Jahr bis YOUNG_UNTIL;
 * Abbau ab DECLINE_FROM je Jahr (Anteil der Stärke). Spanne: YOUNG_UNTIL < DECLINE_FROM, Anteile 0–1.
 */
export const GROWTH = { YOUNG_UNTIL: 25, SHARE_PER_YEAR_LEFT: 1 / 6, DECLINE_FROM: 31, DECLINE: 0.02 };

/**
 * P-12 b7 Topf der Vereinsführung für bezahlte Mannschaftsmaßnahmen (Matthias 14.12.2026): Anteil am Umsatz je Saison nach Vereinstyp
 * (Mäzen ungeduldig, Konzern vorsichtig); nur KI, nur ohne Eskalation (Stufe 0). Ausgegeben = gebuchte Termine der Saison. Spanne 0–3 %.
 */
export const TEAM_FUND: Record<ClubProfile, number> = { patron: 0.015, tradition: 0.01, corporate: 0.0075, promoted: 0.005, development: 0.005 };
