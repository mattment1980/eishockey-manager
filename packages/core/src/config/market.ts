/**
 * Stellschrauben: Markt, Verträge, Gehälter, Staff.
 * Genutzt in: club/marketAi.ts, base/marketLabels.ts, market/valuation.ts, staff.ts.
 * Prüfen nach Änderung: pnpm check:params market (zusätzlich: pnpm sim seasons 10 und pnpm simlab --welten 3 --saisons 4 --spiele wuerfel).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */
import type { Perks, StaffRole, TraitId } from '@ehm/schema';

/** Sollkader der KI-Vereine je Positionsgruppe: 25 wie in der Startwelt (30.11.2026, vorher 13/8/2 = 23 – Kader schrumpften auf ≈ 24) */
export const TARGET = { F: 14, D: 9, G: 2 } as const;

/** Mindestbesetzung zum Spieltag je Positionsgruppe (vier Sturmreihen, drei Verteidigerpaare, zwei Torhüter): so viele braucht eine
 *  Aufstellung; Kaderprüfung beim Import und Dauerprüfung im Labor, Auffüllen des Manager-Vereins im Saisonwechsel. Regel, kein Balancing */
export const ROSTER_MIN = { F: 12, D: 6, G: 2 } as const;

/** Abzug für Angebote aus einer Liga, deren Entwicklungsgrenze der Spieler schon erreicht hat */
export const CAP_WISH = 0.3;
/**
 * Loyalität von Eigengewächsen (Wunsch Matthias 03.12.2026): Wer beim Ausbildungsverein verlängert und dort noch nicht an der
 * Entwicklungsgrenze der Liga steht, bleibt um diesen Anteil günstiger als ein fremder Spieler gleicher Stärke. Spanne 0,1–0,25
 */
export const HOMEGROWN_DISCOUNT = 0.17;

/** Nebenleistungen im Vertrag: Kosten je Stufe in € im Jahr (Stufe 0 = keine). Spanne je Stufe 0–30.000 € */
export const PERK_COST: Record<keyof Perks, number[]> = {
  housing: [0, 9_000, 15_000, 24_000],
  car: [0, 4_000, 7_000, 12_000],
  flights: [0, 2_500, 5_000, 7_500],
  family: [0, 5_000, 10_000],
  extras: [0, 3_000, 6_000],
};

/** Höchstzahl je Rolle in einem Verein */
export const ROLE_LIMIT: Record<StaffRole, number> = {
  headCoach: 1, assistantCoach: 2, goalieCoach: 1, youthCoach: 3, scout: 3, manager: 1, doctor: 1, physio: 1, athleticsCoach: 1, sponsorManager: 1, equipmentManager: 1, sportsDirector: 1, psychologist: 1,
};

/**
 * Staff beim Weltaufbau (Entscheidung Matthias 30.11.2026: Staff wird nach Können bezahlt, nicht nach Liga):
 * Qualität intern nach Etat = BASE + PER_DOUBLING × log2(Etat / 1 Mio €), begrenzt MIN–MAX, Streuung ± SPREAD.
 * Etat 1,8 Mio ≈ 70 · 4 Mio ≈ 91 · 14 Mio ≈ 124 · 25 Mio ≈ 139.
 */
/** Staff nach Etat (Weltaufbau) und Gehalt nach Können. BASE 50 und SALARY_POWER 2,5 (30.11.2026, vorher 55/1,8): kleine Vereine haben Teilzeit-/Halbprofi-Staff, der deutlich billiger ist – Staff kostete in der Oberliga ein Drittel des Gehaltsrahmens */
/** Staff-Qualität nach Gehaltsrahmen (P-06; Rahmen ≈ 45 % des früheren Etats, daher 450.000 = früher 1 Mio. Etat): BASE bei FRAME_REF €, je Verdopplung PER_DOUBLING; Streuung SPREAD; Gehaltskurve SALARY_POWER */
export const STAFF_QUALITY = { BASE: 50, PER_DOUBLING: 18, MIN: 40, MAX: 150, SPREAD: 10, SALARY_POWER: 2.5, FRAME_REF: 450_000 };
/** P-12 b7 (Matthias 14.12.2026): steilere Gehaltskurve je Rolle statt SALARY_POWER – gute Psychologen sind rar und teuer. Spanne 2,5–4,5 */
export const SALARY_POWER_ROLE: Partial<Record<StaffRole, number>> = { psychologist: 3.5 };
/**
 * Freie Leute auf dem Staff-Markt, zum Spielstart erzeugt und jeden Sommer aufgefüllt (`data/generator.ts ensureStaff`): PER_ROLE je Rolle mit Güte
 * BASE + STEP je Person (intern 1–200). HEAD_COACHES (E3.55): so viele freie Cheftrainer, die über PER_ROLE hinaus gleichmäßig verteilt über HEAD_RANGE.
 * Spannen PER_ROLE 3–8, HEAD_COACHES 4–30.
 */
export const STAFF_POOL = { PER_ROLE: 4, BASE: 60, STEP: 22, HEAD_COACHES: 20, HEAD_RANGE: [30, 150] as [number, number] };

/** P-12 b7: Anteil der KI-Vereine mit Psychologe je Liga-Stufe (nicht bei knapper Kasse), wie Sportdirektor (`DIRECTOR.AI_SHARE`) */
export const PSYCH_STAFF = { AI_SHARE: { 1: 0.5, 2: 0.25, 3: 0.1, 4: 0 } as Record<number, number> };

/** Rabatt je zusätzlichem Vertragsjahr (Sicherheit ist dem Staff etwas wert) */
export const STAFF_TERM_DISCOUNT = 0.03;

/**
 * Gehaltsforderung (Jahresgehalt in €, vor dem Gehaltsfaktor der Liga). Stärke intern 1–200 (Anzeige ÷ 10).
 * Import = Ausländer: höheres Grundniveau. Prüfen: pnpm simlab (Gehaltsrahmen ausgeschöpft), pnpm sim seasons.
 */
export const SALARY = {
  /** Import: Gehalt bei Stärke 95 (Anzeige 9,5) und Zuschlag je Stärkepunkt darüber */
  IMPORT_BASE: 62_000, IMPORT_REF: 95, IMPORT_PER_POINT: 2_700,
  /** Inländer: Gehalt bei Stärke 75 (Anzeige 7,5) und Zuschlag je Stärkepunkt darüber */
  LOCAL_BASE: 30_000, LOCAL_REF: 75, LOCAL_PER_POINT: 2_000,
  /** unter 24 Jahren: Aufschlag je Punkt Potenzial über der aktuellen Stärke */
  POTENTIAL_PER_POINT: 350,
  /** Altersfaktoren: unter 21, unter 24, ab 33, ab 35 Jahren (sonst 1) */
  AGE_U21: 0.75, AGE_U24: 0.9, AGE_33: 0.9, AGE_35: 0.75,
  /** Mindest- (× Ligafaktor bis 1) und Höchstgehalt vor Ligafaktor, Rundung */
  MIN: 12_000, MAX: 200_000, ROUND: 500,
  /**
   * Stars (Anzeige über 12,5): Gehaltsniveau steigt weiter um TOP_SLOPE je Stärkepunkt, höchstens Niveau Liga 1 × TOP_MAX
   * (Gehaltskurve oben steiler, Entscheidung Matthias 30.11.2026). Spanne TOP_SLOPE 0–0,4.
   */
  TOP_SLOPE: 0.45, TOP_MAX: 1.5,
  /** Torhüter: Startgehalt und Startpreis gegen Feldspieler gleicher Stärke – der erste Torhüter zählt gut doppelt so viel wie ein Stürmer der ersten Reihe (L64). Spanne 1–2,2 */
  GOALIE: 1.6,
  /**
   * Anker der Gehaltskurve (Anzeige-Stärke): bis [0] Oberliga-Niveau, bei [1] Zweitliga-Niveau, ab [2] Erstliga-Niveau.
   * Elite ist selten und teuer (Entscheidung Matthias 30.11.2026): unten günstig, oben steil – so kauft Geld oben weniger Stärke je Euro.
   */
  ANCHORS: [8.5, 10.5, 12.5] as [number, number, number],
  /** Unteres Ende günstiger (Oberliga-Niveau × LO_FACTOR): Halbprofis kosten wenig, kleine Vereine bekommen mehr Stärke je Euro. Spanne 0,5–1 */
  LO_FACTOR: 0.75,
  /** Mittelfeld (Anzeige 10–12,5): Anstieg von Niveau Liga 2 zu Liga 1 gekrümmt (1 = gerade, > 1 = Mittelbau günstiger) */
  MID_CURVE: 2,
  /** Weltaufbau: Startgehalt = Gehalt nach Stärke × Zufall (1 ± START_SPREAD) */
  START_SPREAD: 0.12,
  /** Weltaufbau: Kaderstärke so, dass der Kader (inkl. Nebenleistungen) diesen Anteil des Gehaltsrahmens (nach Staff) kostet.
   *  W-12 (01.12.2026) 0,95 → 0,99, dazu Nebenleistungen und zweiter Durchgang: Startkader 108–113 % → 96–98 % des Rahmens;
   *  Startstärke Liga 1/2/3 ≈ −0,15/−0,35/−0,4. Spanne 0,9–1 */
  FIT_SHARE: 0.99,
  /** T-08 F8 (O-32, Matthias 09.12.2026): Neulinge in Liga 3 starten mit Luft zum Rahmen – Kader kostet diesen Anteil (zwei Durchgänge).
   *  Vorher ein Durchgang mit FIT_SHARE: 110 % (Jahr 1) bis 131 % (Jahr 3) des Rahmens, Dauerminus, Hauptquelle der Insolvenzen. Spanne 0,85–0,99 */
  NEWCOMER_FIT_SHARE: 0.9,
  /** Ligavertrag als Standard in Liga 1 (Entscheidung Matthias 30.11.2026): Spieler ab diesem Gehaltsniveau nach Stärke (1 = Liga-2-Niveau) bekommen einen Vertrag, der nur in Liga 1 gilt */
  LEAGUE_CLAUSE_FROM: 1.3,
  /** Abstiegsgefahr: ab diesem Monat der Saison (11 = November, Beginn der Verhandlungen für die nächste Saison, L29) auf den letzten DANGER_PLACES Plätzen → neue Verträge nur als Ligavertrag. Spanne 10–12, 1–3 */
  DANGER_FROM_MONTH: 11, DANGER_PLACES: 3,
};

/** Erwartete Rolle nach Rang in der Positionsgruppe der Liga (Anteil besserer Spieler) */
export const ROLE_SHARE = { STAR: 0.12, TOP: 0.38, REGULAR: 0.75, PROSPECT: 0.5, PROSPECT_AGE: 20 };

/** Tatsächliche Rolle im Verein: Anzahl besserer Mitspieler, bis zu der star/top/regular/depth gilt */
export const ROLE_SLOTS = { F: [2, 6, 9, 12], D: [1, 3, 5, 6], G: [0, 1, 1, 2] };

/** Versprechen im Vertrag: Moralverlust je neu gebrochenem Versprechen (auch verpasste Playoffs beim Saisonwechsel) und je Versprechen „in Gefahr“ (Punkte 0–100). Spannen 5–30 / 0–5 */
export const PROMISE_MORALE = { BROKEN: 15, RISK: 2 };

/** Playoff-Versprechen im Vertrag: gehalten bis zu diesem Platz (letzter Pre-Playoff-Platz) */
export const PROMISE_PLAYOFF_PLACE = 10;

/** Nutzen eines Angebots aus Sicht des Spielers (market/valuation.ts, offerUtility) */
export const UTILITY = {
  /** Gewicht der tatsächlich zu erwartenden Rolle (Konkurrenz im Kader) gegenüber der erwarteten */
  ROLE_REALITY: 0.6,
  /** Ein versprochenes Rollen-Plus über der realistischen Rolle zählt nur zu diesem Anteil … */
  PROMISE_REALISM: 0.4,
  /** … und kostet je Stufe darüber hinaus Glaubwürdigkeit in der Verhandlung (ab 2 Stufen) */
  OVERPROMISE_PENALTY: 0.03,
  /** Glaubwürdigkeit eines Vereins ohne Vorgeschichte (0–1) */
  CREDIBILITY_START: 0.8,
  /** Zufällige Sympathie Spieler ↔ Verein (Spanne ±halber Wert) */
  NOISE: 0.2,
  /** Ansprüche sinken je Woche nach Ablauf der Entscheidungsfrist */
  DEADLINE_DROP_PER_WEEK: 0.06,
  /**
   * Abstieg verweigern (M-03, Matthias 01.12.2026): Ein Spieler, dessen Stärke zu seiner (höheren) aktuellen Liga passt, geht nur
   * für sehr viel Geld eine Liga tiefer. Zusätzlicher Abzug je Ligastufe unter max(aktuelle Liga, passende Liga), nach Alter:
   * bis MAX_AGE[0] DOWN[0], bis MAX_AGE[1] DOWN[1], danach 0 (wie vorher). Ziel: unter 30 Liga 2 erst ab ≈ ×3 Gehalt, Liga 3 ab ≈ ×5.
   * Gilt nicht für Vereinslose (sonst fände ein starker Vereinsloser in tieferen Ligen nie einen Verein).
   */
  STEP_DOWN_MAX_AGE: [29, 31] as const,
  STEP_DOWN: [1.3, 0.6] as const,
  /** Abstiegsklausel (`clauseValue`): Wert für den Spieler = RELEGATION_PER_RISK × Abstiegsrisiko (Anteil am Nutzen), ohne Grundwert. Spanne 0,1–0,3 (P-09 E38) */
  RELEGATION_PER_RISK: 0.15,
  /** Faktor auf den Wert der Abstiegsklausel nach Alter – Junge schätzen die Freiheit, Ältere die Sicherheit (P-09 E15) */
  CLAUSE_YOUNG_UNTIL: 24, CLAUSE_YOUNG: 1.5, CLAUSE_OLD_FROM: 30, CLAUSE_OLD: 0.5,
  /** Ausstiegsklausel: Wert für Spieler ab Anzeige-Stärke EXIT_STAR_FROM bzw. darunter (Anteil am Nutzen). Spanne 0–0,2 */
  EXIT_STAR_FROM: 12, EXIT_STAR: 0.1, EXIT_OTHER: 0.04,
  /** Gehalt bei Abstieg weniger wiegt schwerer als Gehalt bei Aufstieg mehr (Verlustscheu). Spanne 1–2 */
  RELEGATION_CUT_WEIGHT: 1.3,
  /** Ligavertrag: Grundabzug und Abzug je Wahrscheinlichkeit, dass der Vertrag nicht gilt; Reiz der höheren Liga je Sportwunsch */
  LEAGUE_CLAUSE_BASE: 0.04, LEAGUE_CLAUSE_INVALID: 0.18, LEAGUE_CLAUSE_HIGHER: 0.04,
  /** Punktprämie: erwartete Scorerpunkte je Anzeige-Punkt über BONUS_POINTS_FROM (Feldspieler) und Abschlag. Playoff-Prämie: nach Chance wie Titel/Finale (`FINE.PLAYOFF_CHANCE`, `FINE.BONUS_RISK`) */
  BONUS_POINTS_FROM: 6, BONUS_POINTS_PER: 4, BONUS_PER_POINT_RISK: 0.7,
  /** Gewicht der Rolle im Nutzen und Anteil der versprochenen Rolle, der zählt (× Glaubwürdigkeit) */
  ROLE_WEIGHT: 0.15, ROLE_PROMISED: 0.5,
  /** Gewünschte Vertragslaufzeit: ab SECURITY_OLD_FROM Jahre YEARS_OLD, bis SECURITY_YOUNG_UNTIL YEARS_YOUNG, sonst YEARS_MID */
  SECURITY_OLD_FROM: 30, SECURITY_YOUNG_UNTIL: 23, YEARS_OLD: 3, YEARS_YOUNG: 2, YEARS_MID: 2,
  /** Abzug je Jahr Abweichung von der Wunschlaufzeit; Zuschlag für Spieler ab SECURITY_LONG_FROM bei mindestens SECURITY_LONG_YEARS Jahren */
  SECURITY_PER_YEAR: 0.12, SECURITY_LONG_FROM: 32, SECURITY_LONG_YEARS: 2, SECURITY_LONG: 0.1,
  /** Einsatzversprechen: Playoffs Grundwert + je Sportwunsch; übrige Versprechen (× Glaubwürdigkeit) */
  PROMISE_PLAYOFFS: 0.04, PROMISE_PLAYOFFS_SPORT: 0.06, PROMISE_OTHER: 0.07,
  /** Anziehung durch die Fanbasis: (Fanbasis − FANS_REF) / 100 × FANS */
  FANS_REF: 50, FANS: 0.2,
  /** Passende Liga nach Gehaltsniveau der Stärke: ab FIT_L1 Liga 1, ab FIT_L2 Liga 2, sonst Liga 3 */
  FIT_L1: 1.5, FIT_L2: 0.8,
  /** Liga-Prestige: Abzug je Stufe unter der passenden Liga (Grundwert + je Sportwunsch), Zuschlag je Stufe darüber */
  PRESTIGE_DOWN: 0.12, PRESTIGE_DOWN_SPORT: 0.1, PRESTIGE_UP: 0.04,
  /** Über der Ligagrenze: Zusatzwunsch je Sportwunsch (zu CAP_WISH) */
  CAP_WISH_SPORT: 0.1,
  /** Treue zum eigenen Verein: Grundwert, Moral um MORALE_REF (je MORALE_DIV Punkte +1), Abzug je gebrochenem Versprechen */
  LOYALTY: 0.12, LOYALTY_MORALE_REF: 55, LOYALTY_MORALE_DIV: 250, LOYALTY_BROKEN: 0.1,
  /** Gewicht der sportlichen Stärke des Vereins (× Sportwunsch) */
  SPORT_WEIGHT: 0.5,
};

/** Wünsche eines Spielers (market/valuation.ts, preferences): Grundgewichte, nach Alter und Eigenschaft verschoben */
export const PREFS = {
  BASE: { money: 1, role: 0.6, sport: 0.5, security: 0.3 },
  /** Familie: ab FAMILY_FROM Jahren mit Wahrscheinlichkeit FAMILY_CHANCE */
  FAMILY_FROM: 27, FAMILY_CHANCE: 0.6,
  /** Ab OLD_FROM: mehr Sicherheit und Geld */
  OLD_FROM: 30, OLD_SECURITY: 0.4, OLD_MONEY: 0.2,
  /** Bis YOUNG_UNTIL: mehr Rolle und Sport, weniger Geld */
  YOUNG_UNTIL: 23, YOUNG_ROLE: 0.5, YOUNG_SPORT: 0.2, YOUNG_MONEY: -0.2,
  /** Eigenschaften: Diva will Rolle, Teamplayer weniger, Egoist Geld, Big-Game-Spieler Sport */
  DIVA_ROLE: 0.6, TEAMPLAYER_ROLE: -0.3, EGOIST_MONEY: 0.3, BIGGAME_SPORT: 0.3,
};

/** Wert der Zusatzleistungen für den Spieler (market/valuation.ts, perceivedPerks) als Faktor auf die Kosten */
export const PERK_VALUE = {
  /** Wohnung und Flüge für Ausländer, Wohnung und Familie für Spieler mit Familie */
  IMPORT_HOUSING_FLIGHTS: 1.6, FAMILY_HOUSING_FAMILY: 1.5,
  /** Familienleistungen ohne Familie, Flüge für Inländer, Auto */
  FAMILY_WITHOUT: 0.3, FLIGHTS_LOCAL: 0.4, CAR: 1.1,
};

/** Auf-/Abstiegsaussicht aus Sicht des Spielers (market/valuation.ts, leagueOutlook): Platz der Kaderstärke (0 = stärkster) → Wahrscheinlichkeit */
export const OUTLOOK = {
  UP_TOP: 0.15, UP_NEAR: 0.35, DOWN_BOTTOM: 0.85, DOWN_NEAR: 0.65,
  /** Aufstieg: für die Stärksten (vor UP_TOP), die Verfolger (vor UP_NEAR), den Rest – gemessen in Lauf S4-L1 (E4.18; vorher 0,35 / 0,15 / 0,04) */
  UP: [0.18, 0.07, 0.03],
  /** Abstieg: für die Schwächsten (nach DOWN_BOTTOM), die Gefährdeten (nach DOWN_NEAR), den Rest */
  DOWN: [0.35, 0.15, 0.04],
};

/** Transferfenster des Gehaltsmarkts (market/window.ts): ab diesem Monat der laufenden Saison gilt der Markt für die nächste Saison */
export const TRANSFER_WINDOW = {
  PLANNING_MONTH: 11,
  /** Wechselschluss: so viele Tage vor dem letzten Hauptrundentag. Spanne 40–75 */
  DEADLINE_BEFORE_END: 58,
  /** Vorwarnung an den Manager so viele Tage vor dem Wechselschluss */
  WARN_DAYS: 14,
};

/**
 * Gehaltsmarkt (P-08, Konzept und Festlegungen Matthias 07.12.2026, docs/entscheidungen.md): Gehälter entstehen auf einem Markt
 * aus Angebot und Nachfrage je Segment (Stärke in 0,5er Schritten × Positionsgruppe × Inland/Ausland × Alter), monatlich gebildet.
 * Die Tabelle SALARY liefert nur die Startpreise. Prüfen: pnpm check:params market und Langlauf (pnpm simlab, inflation-check).
 */
export const SALARY_MARKET = {
  /** Breite eines Stärkebandes (Anzeige) und Grenzen der Segmente */
  BAND: 0.5, MIN: 3, MAX: 18,
  /** Altersgruppen: jung bis U23 der Regel (`YOUNG.AGE_U23`, Saisonalter), beste Jahre bis PRIME_MAX, danach alt */
  PRIME_MAX: 30,
  /** Repräsentatives Alter je Gruppe für die Startpreise aus der Tabelle */
  START_AGE: { j: 22, b: 27, a: 33 } as Record<'j' | 'b' | 'a', number>,
  /** Höchste Preisänderung je Segment und Monat (Festlegung 5 %) */
  STEP_MAX: 0.05,
  /** Druck aus Angeboten gegen verfügbare Spieler: SENS × (Angebote − Angebot) / (Angebote + Angebot + 1). Spanne 0,1–0,8 */
  SENS: 0.3,
  /** Zug zu den Abschlüssen: DEAL_PULL × (Ø Abschluss / Marktpreis − 1). Spanne 0,2–1 */
  DEAL_PULL: 0.6,
  /** Volle Wirkung ab so vielen Angeboten und Abschlüssen im Monat; ohne Aktivität bleibt der Preis (Festlegung). Spanne 2–10 */
  ACTIVITY_FULL: 4,
  /** Segmente ohne Aktivität übernehmen diesen Anteil der mittleren Änderung ihrer Nachbarn (Glättung). Spanne 0–1 */
  SMOOTH: 0.5,
  /**
   * Zuschlag junger Spieler als Vorschuss auf ihr Potenzial (B-13/B-14, Matthias 11.12.2026): Preis = Segmentpreis(Stärke) ×
   * (Segmentpreis(Potenzial) ÷ Segmentpreis(Stärke)) ^ POTENTIAL_EXP – steigt immer mit Stärke und Potenzial; 0 = kein Zuschlag, 1 = Preis des
   * Potenzials. 0,10 hält die Summe der Zuschläge auf dem Stand des früheren Zuschlags (6 % je Punkt Abstand), gemessen an 6 Weltständen. Spanne 0–0,25
   */
  POTENTIAL_EXP: 0.1,
  /**
   * Auslandspreis der Ausländer (Außenoption, als Ersatz für einen Auslandsmarkt ausdrücklich erlaubt): schneidet den deutschen
   * Marktpreis bei der Stärke, über der die obersten TOP_SHARE der Spieler der 1. Liga liegen (Testwert 15 %), und fällt bzw. steigt
   * je Anzeigepunkt um den Faktor exp(SLOPE) – steiler als der deutsche Preis, damit schwache Ausländer billiger sind. Spanne SLOPE 0,4–0,9
   */
  ABROAD_TOP_SHARE: 0.15, ABROAD_SLOPE: 0.6,
  /** Startpreis eines Segments aus den Verträgen der Startwelt erst ab so vielen Spielern (sonst Tabelle). Spanne 2–8 */
  START_MIN: 4,
  /** Vereinslose ohne Angebot: Forderung sinkt je Monat um ASK_DROP bis zum Bodenwert FLOOR × Marktpreis (Festlegung 5 % / 20 %) */
  ASK_DROP: 0.05, FLOOR: 0.8,
  /**
   * Zahlungsbereitschaft der KI: Marktpreis × (1 + BID_MAX × Faktor der Leitlinie „Bezahlung“, `SQUAD.PAY_FACTOR`); vorsichtige
   * Vereine (negative Hochrechnung, Transfersperre) bieten den Marktpreis. 0 = immer Marktpreis. Spanne 0–0,3 (P-08 Hebel 1)
   */
  BID_MAX: 0.2,
  /**
   * Hebel 2a: Wer schwächer ist als die untersten EARLY_EXIT_SHARE der Abschlüsse der letzten 12 Monate (je Positionsgruppe), hat keinen Markt
   * und senkt die Forderung um EARLY_EXIT_DROP je Monat (= ASK_DROP schaltet ab). Erst ab EARLY_EXIT_MIN Abschlüssen in der Gruppe
   */
  EARLY_EXIT_SHARE: 0.1, EARLY_EXIT_DROP: 0.1, EARLY_EXIT_MIN: 20,
  /** Hebel 2b: Nachschub im Sommer nach offenen Kaderplätzen je Liga minus passende Vereinslose (false = feste Anteile FRESH_LEVELS) */
  FRESH_BY_NEED: true,
  /** Passend zu einer Liga: Vereinslose bis zu so viel (intern, 10 = 1 Anzeigepunkt) um das Nachschub-Niveau der Liga */
  FRESH_BAND: 8,
};

/** Vereinslose (S-17): der frühere Zufallsabgang ins Ausland ist mit dem Gehaltsmarkt (P-08) entfallen; es bleibt der Nachschub */
export const FREE_AGENTS = {
  /** Saisonwechsel: Polster an Vereinslosen über den freien Kaderplätzen (vorher fest 160). Spanne 80–200 */
  POOL_BUFFER: 120,
};

/**
 * Wirkungen von Charakterzügen auf Vertrag und Wechsel (P-12 a4b, Entscheidungen Matthias 13.12.2026 im Zugkatalog `docs/p12-zugkatalog.md`).
 * Startwerte für die Kalibrierung (T-07). Ein neuer Zug mit Wirkung in diesem Bereich bekommt hier seine Zeile.
 */
/**
 * P-12 b6 Unruhe im Angebot (R18 (3), R25, Matthias 14.12.2026): Anteil = Ruhe/100 × W × Gewicht des Spielers.
 * Gewicht = 1 + (100 − Nervenstärke)/100 − max(0, Ego − 100)/EGO_DIV, begrenzt auf MIN–MAX, dann × Zug (Söldner, Karrierist, Vereinsmensch)
 * bzw. × SOCIAL ab Geselligkeit SOCIAL_FROM. Fremde Spieler liegen bis BLUR Punkte daneben, weniger bei bekanntem Verein (× (1 − Fanbasis/100)).
 * Spannen: W 0,05–0,3; BLUR 0–60.
 */
export const CALM_OFFER = {
  W: 0.15, EGO_DIV: 200, MIN: 0.2, MAX: 2,
  TRAITS: { soeldner: 0.3, karrierist: 0.6, vereinsmensch: 1.4 },
  SOCIAL: 1.4, SOCIAL_FROM: 140,
  BLUR: 40,
};

/** P-12 b6 Bester Freund (R17, Matthias 14.12.2026): Angebot eines Vereins, in dessen Kader der beste Freund steht, + VALUE (0,05–0,25);
 * × SOCIAL ab Geselligkeit SOCIAL_FROM, Söldner × SOELDNER. Bleiben beim Freund steckt schon in der Bindung. */
export const BEST_FRIEND_OFFER = { VALUE: 0.12, SOCIAL: 1.5, SOCIAL_FROM: 140, SOELDNER: 0.3 };

/**
 * P-12 b6 Auskunft im Verhandlungsfenster (R25): Zahl der genannten Prioritäten bzw. Gründe je Charakterstufe (1 = unbekannt … 5, `characterStage`; Index = Stufe);
 * ein Grund wird ab MENTION Nutzen genannt (0,01–0,1). Prioritäten ab PRIO_FROM des Grundgewichts; Familie, bester Freund mit festem Gewicht.
 */
export const OFFER_TALK = {
  PRIO_COUNT: [0, 0, 1, 2, 2, 3],
  REASON_COUNT: [0, 0, 1, 1, 2, 2],
  MENTION: 0.03,
  PRIO_FROM: 1.1, FAMILY: 1.3, FRIEND: 1.3,
};

/**
 * Wirkungen von Charakterzügen auf Markt und Vertrag (P-12 a4b, Zugkatalog `docs/p12-zugkatalog.md`): Zuschläge und Faktoren je Zug.
 * Spanne Zuschläge 0–0,5, Faktoren (LOYALTY, MONEY) 0–2; Jahre 0–2.
 */
export const MARKET_TRAITS = {
  /** Karrierist: Angebot eines größeren Vereins + STEP_UP je Liga höher und + SPORT × Vorsprung der sportlichen Stärke; Treue zum eigenen Verein × LOYALTY (0–1) */
  karrierist: { STEP_UP: 0.25, SPORT: 0.15, LOYALTY: 0.5 },
  /** Vereinsmensch: verlängert beim eigenen Verein um DISCOUNT günstiger (wie Eigengewächs-Rabatt; 0–0,2), Treue × LOYALTY (1–3) */
  vereinsmensch: { DISCOUNT: 0.1, LOYALTY: 2 },
  /** Söldner: Treue × LOYALTY (0–0,5), Geldgewicht × MONEY (1–1,6), Rolle × ROLE und Sport × SPORT (0–1) */
  soeldner: { LOYALTY: 0, MONEY: 1.3, ROLE: 0.3, SPORT: 0.5 },
  /** Heimweh (nur Importspieler): Angebote deutscher Vereine − STAY (0–0,5), Wunsch-Laufzeit WANT_YEARS. Moral: MORALE_MIDDLE.HOMESICK */
  heimweh: { STAY: 0.2, WANT_YEARS: 1 },
  /** Weltenbummler (nur Importspieler): Angebote + COME (0–0,4), Treue × LOYALTY (0–1) */
  weltenbummler: { COME: 0.15, LOYALTY: 0.5 },
  /** Familienmensch: hat immer Familie (zusätzlich zum Zufallswurf PREFS.FAMILY_*), Sicherheit + SECURITY (0–0,6), Wunsch-Laufzeit + YEARS (0–2) */
  familienmensch: { SECURITY: 0.3, YEARS: 1 },
  /** Diva: Starallüren – erwartet beim Vertrag PAY mehr Gehalt (0–0,25); Rampenlicht in der Engine `K08.TB_DIVA` */
  diva: { PAY: 0.1 },
};

/**
 * P-12 a8 Bindung an den Verein (R15): langsamer Wert 0–100. Je Spiel des Vereins läuft sie um RATE × (1 + Verträglichkeit − Ego, je über der
 * Mitte) Richtung Ziel = BASE + Heimat + Zugehörigkeit + Freunde + Trainer − gebrochene Versprechen + Fanliebling. Wirkung im Markt mit b6.
 */
export const BOND = {
  BASE: 40, START: 40,
  /** Ausbildungsverein (Eigengewächs) */
  HOME: 15,
  /** je Jahr im Verein, höchstens TENURE_MAX */
  TENURE_PER_YEAR: 4, TENURE_MAX: 20,
  /** je Freund im Kader (Beziehung ≥ REL.FRIEND), höchstens FRIENDS_MAX; Beziehung zum Cheftrainer × COACH */
  FRIEND: 3, FRIENDS_MAX: 12, COACH: 0.1,
  /** K-2 (Matthias 14.12.2026): je Feind im Kader (Beziehung ≤ REL.DISLIKE), höchstens ENEMIES_MAX – Gegenstück zu FRIEND. Spannen 1–6 / 6–20 */
  ENEMY: 3, ENEMIES_MAX: 12,
  /**
   * K-2 Ehrgeiz gegen sportliche Lage: je Platz hinter dem Zielplatz des Saisonziels (`PLAN.GOAL_PLACE`) − AMBITION × Ehrgeiz über der Mitte
   * (0 … 1, Mitte 100 = kein Abzug), höchstens AMBITION_MAX; erst ab AMBITION_FROM Hauptrundenspielen des Vereins. Spannen 2–15 / 10–30 / 5–15
   */
  AMBITION: 10, AMBITION_MAX: 20, AMBITION_FROM: 10,
  /**
   * K-2b Unruhe kostet Bindung (Matthias 14.12.2026): nur negative Ruhe des Vereins, Ziel + Ruhe × CALM × (1 + Reizbarkeit) × Zug
   * (CALM_TRAITS; ohne Zug 1). Ruhe −40 bei Durchschnitt (Reizbarkeit ≈ 0,3) ≈ −21. Spannen CALM 0,1–0,8 · Züge 0,3–2
   */
  CALM: 0.4, CALM_TRAITS: { vereinsmensch: 0.5, karrierist: 1.3 } as Partial<Record<TraitId, number>>,
  /** je gebrochenem Versprechen im laufenden Vertrag */
  BROKEN: 8,
  /** Fanliebling */
  FAN_FAVORITE: 10,
  /** Tempo je Spiel des Vereins (≈ 0,02: nach einer Saison rund zwei Drittel des Weges) */
  RATE: 0.02,
  /** K-2c (Matthias 14.12.2026): fällt die Bindung (Ziel unter Wert), × FALL – Vertrauen wächst langsam und zerbricht schnell. Spanne 1–4 */
  FALL: 2,
  /** P-12 b3a Wechselwunsch (Matthias 13.12.2026): Bindung unter WISH = will weg (abgeleitet, kein Speicherwert). Spanne 10–35 */
  WISH: 20,
  /** P-12 b6 Treue im Angebot (Matthias 14.12.2026): (Bindung − UTIL_ZERO) × UTIL_PER beim eigenen Verein; ersetzt Grundtreue, Moral und Eigengewächs-Rabatt.
   * KI-Gehaltsabschlag bei der Verlängerung: nur der Teil über START (Neuzugang), höchstens HOMEGROWN_DISCOUNT. Spannen 10–30 / 0,002–0,006 */
  UTIL_ZERO: 20, UTIL_PER: 0.004,
};

/**
 * P-12 a8 Fanliebling (R16, Matthias 13.12.2026): am Saisonende frühestens nach MIN_SEASONS Saisons im Verein, Chance je Saison
 * BASE + PERF × Anteil der Punkte am Vereinsbesten + HOMEGROWN + FIGHTER (Kämpfer oder Leader). Wirkung: Bindung (BOND.FAN_FAVORITE), Fanstimmung je Spiel, wenn er spielt (EVT.FAN_FAVORITE).
 */
export const FAN_FAV = { MIN_SEASONS: 3, BASE: 0.03, PERF: 0.12, HOMEGROWN: 0.05, FIGHTER: 0.05 };

/**
 * P-12 b5b Trainerwechsel (Matthias 14.12.2026): Gedächtnis der Entlassungen über YEARS Jahre rollierend. Gehaltsfaktor des neuen Cheftrainers
 * nach Zahl der Entlassungen in diesem Zeitraum (1., 2., 3., 4., ab 5.) – Ruf als Trainerschleuder; Motivationsschub „Neuer Besen“ (Moral-Stoß, flüchtig)
 * je Wechsel, ab dem dritten umgekehrt. Spieler mit Beziehung ab CLOSE zum alten Trainer bekommen keinen Schub. Feuerwehrmann × FIRE.
 * Neuer Trainer sieht die Kabine in den ersten SEE_WEEKS Wochen schlechter (Sichtbarkeitshürde + SEE_PENALTY).
 * TRUST (E3.55): Vertrauensvorschuss des Vorstands für den neuen Trainer – Anteil des Wegs zur Mitte (`BOARD_T14.SUMMER_MID`): BASE + PER je Punkt
 * Können (Anzeige 1–20) über dem Schnitt der Cheftrainer seiner Ligastufe, zwischen 0 und MAX, × REPEAT nach Zahl der Entlassungen in YEARS Jahren
 * (1., 2., danach 0); ersetzt ACT_BOARD. MAX 0 = aus. Spannen BASE 0–0,5, PER 0–0,25, MAX 0–1
 */
export const COACH_CHANGE = {
  YEARS: 3,
  /** Aufschlag klein, weil die Kabine den Ruf schon spürt (BOOST); Spanne je 1–1,6 (A-142) */
  SALARY: [1, 1, 1.1, 1.2, 1.3],
  /** Bis zum so vielten Wechsel in YEARS Jahren darf ein KI-Verein den neuen Trainer über die Kreditlinie bezahlen, danach nur vom Konto. Spanne 0–4 (A-142) */
  CREDIT_CHANGES: 2,
  BOOST: [6, 3, -2, -4],
  CLOSE: 60,
  FIRE: 1.5,
  /** Ein freier Cheftrainer sagt ab, wenn sein Können (Anzeige 1–20) so viel über dem Schnitt der Cheftrainer dieser Ligastufe liegt. Spanne 2–6 (O-91) */
  REFUSE_ABOVE: 4,
  SEE_WEEKS: 6, SEE_PENALTY: 20,
  /** Wechsel in der Krise (Vorstandsvertrauen unter CRISIS): Vorstand/Fans werten das als Handeln; zweiter Wechsel in einer Saison: Chaos */
  CRISIS: 40, ACT_BOARD: 3, ACT_FANS: 2, CHAOS_BOARD: -3,
  TRUST: { BASE: 1 / 6, PER: 1 / 6, MAX: 0.5, REPEAT: [1, 0.5] },
  /** Wechsel im Sommer (`COACH_FIRE.SUMMER`): gilt zum Saisonstart als neu, wenn er höchstens so viele Tage her ist. Spanne 150–210 */
  SUMMER_DAYS: 200,
};

/**
 * Bedenkzeit der Spieler. Offene Angebote verfallen mit dem Saisonwechsel am 1. August – deshalb entscheidet jeder vorher (K-22 L33).
 */
export const DECISION = {
  /** Tage bei auslaufendem Vertrag nach Stärke (ab 13, ab 11, darunter – Topspieler entscheiden früher), dazu bis zu SPREAD Tage je Spieler. Spanne 10–90 / 20–50 */
  DAYS: [20, 45, 75] as number[], SPREAD: 40,
  /** Vereinslose: Mindesttage und Streuung. Spanne 3–14 / 7–21 */
  FREE: 7, FREE_SPREAD: 14,
  /** Spätester Tag (Monat-Tag) vor dem Saisonwechsel; reicht die Zeit nicht für die volle Bedenkzeit, wird sie im gleichen Verhältnis kürzer. Danach bleibt eine Woche für Ersatz */
  LATEST: '07-24',
  /** Überzeugt am Stichtag kein Angebot, lässt er sich so viele Tage mehr Zeit. Spanne 14–28 */
  AGAIN: 21,
  /** Vor dem Stichtag sagt er zu, wenn das beste Angebot mindestens so attraktiv ist und so weit vor dem zweiten liegt (Nutzen, 0 = fair). Spanne 0,1–0,4 / 0,2–0,5 */
  CLEAR_FROM: 0.2, CLEAR_LEAD: 0.3,
  /** So viele Angebote braucht er dafür mindestens; darunter wartet er auf den Stichtag (K-22 L48). Spanne 1–3 */
  CLEAR_OFFERS: 2,
  /** Vorne oder hinten statt knapp ab diesem Abstand im Nutzen; klar vorne oder klar hinten ab CLEAR_LEAD (K-22 L50). Spanne 0,05–0,15 */
  AHEAD: 0.08,
  /** So viele Angebote bleiben in der letzten Runde vor dem Stichtag (K-22 L49). Spanne 2–4 */
  FINAL_CLUBS: 3,
};
