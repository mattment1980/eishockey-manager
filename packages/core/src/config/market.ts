/**
 * Stellschrauben: Markt, Verträge, Gehälter, Staff.
 * Genutzt in: market/ai.ts, market/labels.ts, market/valuation.ts, staff.ts.
 * Prüfen nach Änderung: pnpm check:params market (zusätzlich: pnpm sim seasons 10 und pnpm simlab --welten 3 --saisons 4 --spiele wuerfel).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */
import type { Perks, StaffRole } from '@ehm/schema';

/** Sollkader der KI-Vereine je Positionsgruppe: 25 wie in der Startwelt (30.11.2026, vorher 13/8/2 = 23 – Kader schrumpften auf ≈ 24) */
export const TARGET = { F: 14, D: 9, G: 2 } as const;

/** Abzug für Angebote aus einer Liga, deren Entwicklungsgrenze der Spieler schon erreicht hat */
export const CAP_WISH = 0.3;
/**
 * Loyalität von Eigengewächsen (Wunsch Matthias 03.12.2026): Wer beim Ausbildungsverein verlängert und dort noch nicht an der
 * Entwicklungsgrenze der Liga steht, bleibt um diesen Anteil günstiger als ein fremder Spieler gleicher Stärke. Spanne 0,1–0,25
 */
export const HOMEGROWN_DISCOUNT = 0.17;

export const PERK_COST: Record<keyof Perks, number[]> = {
  housing: [0, 9_000, 15_000, 24_000],
  car: [0, 4_000, 7_000, 12_000],
  flights: [0, 2_500, 5_000, 7_500],
  family: [0, 5_000, 10_000],
  extras: [0, 3_000, 6_000],
};

/** Höchstzahl je Rolle in einem Verein */
export const ROLE_LIMIT: Record<StaffRole, number> = {
  headCoach: 1, assistantCoach: 2, goalieCoach: 1, youthCoach: 3, scout: 3, manager: 1, doctor: 1, physio: 1, athleticsCoach: 1, sponsorManager: 1, equipmentManager: 1, sportsDirector: 1,
};

/**
 * Staff beim Weltaufbau (Entscheidung Matthias 30.11.2026: Staff wird nach Können bezahlt, nicht nach Liga):
 * Qualität intern nach Etat = BASE + PER_DOUBLING × log2(Etat / 1 Mio €), begrenzt MIN–MAX, Streuung ± SPREAD.
 * Etat 1,8 Mio ≈ 70 · 4 Mio ≈ 91 · 14 Mio ≈ 124 · 25 Mio ≈ 139.
 */
/** Staff nach Etat (Weltaufbau) und Gehalt nach Können. BASE 50 und SALARY_POWER 2,5 (30.11.2026, vorher 55/1,8): kleine Vereine haben Teilzeit-/Halbprofi-Staff, der deutlich billiger ist – Staff kostete in der Oberliga ein Drittel des Gehaltsrahmens */
/** Staff-Qualität nach Gehaltsrahmen (P-06; Rahmen ≈ 45 % des früheren Etats, daher 450.000 = früher 1 Mio. Etat): BASE bei FRAME_REF €, je Verdopplung PER_DOUBLING; Streuung SPREAD; Gehaltskurve SALARY_POWER */
export const STAFF_QUALITY = { BASE: 50, PER_DOUBLING: 18, MIN: 40, MAX: 150, SPREAD: 10, SALARY_POWER: 2.5, FRAME_REF: 450_000 };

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
  /** Abstiegsgefahr: ab diesem Monat der Saison (2 = Februar) auf den letzten DANGER_PLACES Plätzen → neue Verträge nur als Ligavertrag */
  DANGER_FROM_MONTH: 2, DANGER_PLACES: 3,
};

/** Erwartete Rolle nach Rang in der Positionsgruppe der Liga (Anteil besserer Spieler) */
export const ROLE_SHARE = { STAR: 0.12, TOP: 0.38, REGULAR: 0.75, PROSPECT: 0.5, PROSPECT_AGE: 20 };

/** Tatsächliche Rolle im Verein: Anzahl besserer Mitspieler, bis zu der star/top/regular/depth gilt */
export const ROLE_SLOTS = { F: [2, 6, 9, 12], D: [1, 3, 5, 6], G: [0, 1, 1, 2] };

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
  /**
   * Abstiegsklausel (`clauseValue`): Wert für den Spieler = RELEGATION_BASE + RELEGATION_PER_RISK × Abstiegsrisiko (Anteil am Nutzen).
   * P-09 E38 (Schalter `P09.B0`): ohne Grundwert, nur nach Risiko – für sichere Vereine dann kein Rabatt ohne Preis.
   * RELEGATION_BASE gilt nur mit Schalter „alt“. Spanne PER_RISK 0,1–0,3.
   */
  RELEGATION_BASE: 0.03,
  RELEGATION_PER_RISK: 0.15,
  /** P-09 E15 (Schalter `P09.B5`): Faktor auf den Wert der Abstiegsklausel nach Alter – Junge schätzen die Freiheit, Ältere die Sicherheit */
  CLAUSE_YOUNG_UNTIL: 24, CLAUSE_YOUNG: 1.5, CLAUSE_OLD_FROM: 30, CLAUSE_OLD: 0.5,
};

/**
 * Marktpreise je Leistungsklasse (market/prices.ts): Angebot und Nachfrage. Jeden Sommer wird der Preis-Index der Klasse
 * (1 = Liga-1-Niveau, 2 = Liga-2-Niveau, 3 = Oberliga-Niveau) an das Verhältnis Gehaltsrahmen ÷ Gehälter der Liga angepasst:
 * viel freies Geld → Preise steigen, zu wenig → Preise fallen. Ein Spieler gleicher Stärke kostet überall gleich viel.
 */
export const MARKET_PRICE = {
  /** angestrebte Auslastung des Gehaltsrahmens: 0,95 (30.11.2026, vorher 0,9) – die KI gibt den Rahmen jetzt bis auf ≈ 5 % aus (Aufrüsten während der Saison und beim Saisonwechsel) */
  TARGET: 0.95,
  /** Anpassung je Prozentpunkt Abweichung (× 0,01), höchstens ± MAX_STEP je Sommer; Index begrenzt MIN–MAX */
  SENS: 1, MAX_STEP: 0.12, MIN: 0.6, MAX: 1.8,
  /**
   * Rückkehr zum Grundniveau 1,0 je Sommer (Anteil der Abweichung): der Markt außerhalb der Liga hält die Preise fest.
   * W-11 (01.12.2026, vorher 0): Index driftete in 10 Saisons auf 1,32 (Liga 1) bzw. 0,68 (Liga 2). Spanne 0,1–0,4
   */
  REVERT: 0.25,
};

/**
 * Knappheitsmarkt (market/scarcity.ts, Konzept Matthias 30.11.2026): Zuschlag oder Abschlag auf die Gehaltsforderung in der Spitze.
 * Zellen = Stärkeband × Positionsgruppe × Deutsch/Import. Angebot = vereinslose und auslaufende Spieler der Zelle,
 * Nachfrage = Vereine, die einen Spieler des Bandes bezahlen können und dort noch Bedarf haben.
 * Einmal je Transferfenster (Start der Kaderplanung, Saisonwechsel); sichtbar nur über Nachrichten.
 * Prüfen: pnpm check:params market und pnpm simlab --welten 3 --saisons 4 --spiele wuerfel und pnpm simlab verein plan.
 */
export const SCARCITY = {
  /** Untergrenzen der Bänder (Anzeige-Stärke): top = 12,5–14, elite = ab 14 */
  BANDS: { top: 12.5, elite: 14 },
  /** Faktor = SENS × ((Nachfrage + 1) / (Angebot + 1) − 1), begrenzt MIN–MAX. Spanne SENS 0,1–0,5 */
  SENS: 0.25, MIN: -0.15, MAX: 0.6,
  /** Bedarf eines Vereins: so viele Spieler ab dem Band je Positionsgruppe hätte er gern */
  WANT: { top: { F: 6, D: 4, G: 1 }, elite: { F: 3, D: 2, G: 1 } },
  /** Bezahlbar: freier Gehaltsrahmen für die Saison ≥ übliches Gehalt des Bandes × AFFORD */
  AFFORD: 1,
  /** Nachricht ab so viel Zuschlag (bzw. Abschlag); höchstens NEWS_MAX Nachrichten je Fenster */
  NEWS_FROM: 0.2, NEWS_DROP_FROM: -0.1, NEWS_MAX: 3,
  /** Fenster: Start der Kaderplanung (Monat 11 der laufenden Saison) */
  PLANNING_MONTH: 11,
};

/**
 * Gehaltsmarkt (P-08, Konzept und Festlegungen Matthias 07.12.2026, docs/entscheidungen.md): Gehälter entstehen auf einem Markt
 * aus Angebot und Nachfrage je Segment (Stärke in 0,5er Schritten × Positionsgruppe × Inland/Ausland × Alter), monatlich gebildet.
 * Die Tabelle SALARY liefert nur die Startpreise. Prüfen: pnpm check:params market und Langlauf (pnpm simlab, inflation-check).
 */
export const SALARY_MARKET = {
  /** Breite eines Stärkebandes (Anzeige) und Grenzen der Segmente */
  BAND: 0.5, MIN: 3, MAX: 18,
  /** Altersgruppen: jung bis YOUNG_MAX, beste Jahre bis PRIME_MAX, danach alt */
  YOUNG_MAX: 23, PRIME_MAX: 30,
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
  /** Zuschlag junger Spieler je Anzeigepunkt Potenzial über der Stärke. Spanne 0–0,1 */
  POTENTIAL_PREMIUM: 0.06,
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
  /** Erst ab diesem Alter verlassen Vereinslose am Bodenwert die Welt (Jüngere suchen weiter in der Nähe). Spanne 18–22 */
  LEAVE_FROM_AGE: 19,
  /**
   * Hebel 1 (Matthias 07.12.2026): Zahlungsbereitschaft nach freiem Geld – die KI bietet Marktpreis × (1 + BID_MAX × Spielraum / BID_ROOM_FULL),
   * Spielraum = freier Gehaltsrahmen ÷ Rahmen (0 bei negativer Hochrechnung oder Transfersperre). 0 = immer Marktpreis. Spanne BID_MAX 0–0,3
   */
  BID_MAX: 0.2, BID_ROOM_FULL: 0.25,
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

/**
 * Vereinslose (S-17/W-11, Matthias 01.12.2026): Markt außerhalb der Blase.
 * Vereinslose wechseln mit einer kleinen Chance je Woche ins Ausland oder in andere Ligen und verschwinden aus der Welt
 * (market/abroad.ts). Ohne das stauten sich starke Ausländer über Jahre (≈ 200 mit Stärke ≥ 11 nach 5 Saisons).
 * Prüfen: npx tsx scripts/fa-check.ts 2026 5
 */
export const FREE_AGENTS = {
  /** Grundchance je Woche. Spanne 0,01–0,05 (0,02 ≈ 50 % Verbleib nach einem halben Jahr) */
  LEAVE_WEEK: 0.02,
  /** Faktor für Ausländer (haben andere Märkte), für starke Spieler (ab STRONG_FROM, Anzeige) und ab AGE_FROM Jahren */
  IMPORT: 1.5, STRONG_FROM: 11, STRONG: 1.5, AGE_FROM: 30, AGE: 1.3,
  /** Jüngere bleiben (suchen in der Nähe einen Verein); höchstens so viel Chance je Woche */
  MIN_AGE: 22, MAX_WEEK: 0.08,
  /** Saisonwechsel: Polster an Vereinslosen über den freien Kaderplätzen (vorher fest 160). Spanne 80–200 */
  POOL_BUFFER: 120,
};
