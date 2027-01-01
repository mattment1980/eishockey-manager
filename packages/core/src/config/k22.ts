import type { ClubProfile, Situation } from '@ehm/schema';

/** Stellschrauben für Paket K-22 KI-Überarbeitung (Leitfaden `docs/ki-ueberarbeitung-leitfaden.md`) */

/**
 * Basispreis und Abgang (K-22 Schritt 1). Der Basispreis je Segment (`Market.salaryPrices`) ist die Forderung des Spielers; er folgt langsam
 * den echten Abschlüssen. Prüfen: pnpm check:params market, danach Langlauf in T-14 Schicht 5.
 */
export const BASE_PRICE = {
  /** Anteil der mittleren Abweichung der Abschlüsse vom Basispreis, um den er sich in 12 Monaten bewegt (L5). Spanne 0,2–0,8 */
  YEAR_SHARE: 0.5,
  /** So viele Abschlüsse tragen die Anpassung voll; sind es weniger, zählen Nachbarstärken bis WIDEN_MAX mit, danach anteilig. Spanne 5–20 */
  FULL_DEALS: 8, WIDEN_MAX: 1.5,
  /** Untergrenze der Forderung ohne Angebot als Anteil am Basispreis (L3: −25 %); der kleinste Basispreis ergibt daraus das Mindestgehalt (L6) */
  FLOOR: 0.75,
  /** Spieler mit auslaufendem Vertrag senken ihre Forderung ohne Angebot ab diesem Monat (3 = März: bis zum Vertragsende am Boden). Spanne 1–6 */
  EXPIRING_FROM_MONTH: 3,
  /**
   * Vereinslose am Boden verlassen den Markt frühestens in einem dieser Monate (je Spieler gezogen): Wer zum Saisonstart keinen Verein hat, wartet
   * nicht den Winter über. Je später, desto mehr Ersatz für Verletzte und desto mehr Spieler setzen eine Saison aus (A-98)
   */
  LEAVE_MONTHS: [9, 10] as number[],
  /** Ab diesem Alter Karriereende, darunter Ausland (L4). Spanne 29–33 */
  RETIRE_AGE: 31,
  /** Rückkehr aus dem Ausland frühestens nach 1 bis so vielen Jahren (gezogen); danach nicht mehr */
  ABROAD_MAX_YEARS: 3,
  /** Rückkehr und Nachschub: Abschlüsse bis zu so vielen Stärkepunkten entfernt zählen als vergleichbar. Spanne 0,5–1,5 */
  SIGNAL_WIDTH: 0.75,
};

/** Gewichte für das Saisonziel (K-22 L34): Rang nach Anspruch, Spielerbudget und Kaderstärke; je Zeile Summe 1. Spanne je Wert 0,1–0,7 */
export type GoalWeights = { CLAIM: number; MONEY: number; SQUAD: number };
export const GOAL_WEIGHTS = {
  /** Planziel (Oktober, Saisonende, Mitte August): Der Kader lässt sich noch ändern – Anspruch und Geld zählen am meisten */
  PLAN: { CLAIM: 0.4, MONEY: 0.4, SQUAD: 0.2 } as GoalWeights,
  /** vorläufiges Ziel am 1. August und endgültiges Ende August: vor allem der Kader, der steht */
  FINAL: { CLAIM: 0.2, MONEY: 0.2, SQUAD: 0.6 } as GoalWeights,
};

/**
 * Geld über dem Mindestkader nach Lage des Vereins (K-22 L44): Anteile für Kader, Halle und Geschäftsstelle, Nachwuchs; je Zeile Summe 1. Findet ein Topf
 * nichts Lohnendes, geht sein Geld in den Kader. „survive“ füllt vorher die Reserve. Spanne je Wert 0–1
 */
export const SURPLUS_SHARE: Record<Situation, { SQUAD: number; INVEST: number; YOUTH: number }> = {
  winNow: { SQUAD: 0.7, INVEST: 0.2, YOUTH: 0.1 },
  winTomorrow: { SQUAD: 0.3, INVEST: 0.2, YOUTH: 0.5 },
  build: { SQUAD: 0.3, INVEST: 0.5, YOUTH: 0.2 },
  survive: { SQUAD: 1, INVEST: 0, YOUTH: 0 },
  dynasty: { SQUAD: 1, INVEST: 0, YOUTH: 0 },
};

/** Dynastie (K-22 L46) */
export const DYNASTY = {
  /** So viele Titel in so vielen Jahren, bis der Vorstand sie ausruft; fehlt = nie. Spanne 1–3 / 1–5 */
  START: { patron: { TITLES: 1, YEARS: 1 }, tradition: { TITLES: 2, YEARS: 3 }, corporate: { TITLES: 2, YEARS: 3 } } as Partial<Record<ClubProfile, { TITLES: number; YEARS: number }>>,
  /** Stil: Spreizung des Platzplans (über 1 = Stars, darunter = Breite bis in die vierte Reihe) und fester Bietertyp (0 nüchtern, 1 normal, 2 hitzig) */
  SPREAD: { patron: 1.3, tradition: 1, corporate: 0.7 } as Partial<Record<ClubProfile, number>>,
  BID: { patron: 2, tradition: 1, corporate: 0 } as Partial<Record<ClubProfile, number>>,
  /** Vertrauen, wenn der Titel ausbleibt: Grundwert, Zuschlag je weiterem Titel, Obergrenze. Spanne 2–6 / 1–3 / 8–15 */
  TRUST: 4, TRUST_PER_TITLE: 2, TRUST_MAX: 12,
  /** Erreichte Stufe, unter der sie endet (4 = Finale) */
  FINAL_LEVEL: 4,
};

/** Talente ohne Vertrag (K-22 L27): Wer bis Ende August keinen Verein findet, hört mit dem Profisport auf */
export const TALENT_EXIT = {
  /** gilt bis zu diesem Saisonalter (Ende der U20); Ältere verlassen den Markt nach BASE_PRICE. Spanne 18–21 */
  MAX_AGE: 20,
  /** Talente ab so vielen echten Sternen bleiben auch ohne Vertrag auf dem Markt. Spanne 4–5 */
  KEEP_STARS: 5,
  /** Monat, mit dessen Beginn sie gehen */
  MONTH: '09',
};

/** Jugendspieler, die am 1. August die Lücken im Kader füllen (A-99, A-100) */
export const YOUTH_FILL = {
  /**
   * Stärke je Rang (Anzeige) gegen die U20 der eigenen Akademie, bester zuerst; danach gilt der letzte Wert. Abgelesen an 27 U20-Mannschaften: zwei bis
   * drei Talente auf Spitzenniveau, dann fallend
   */
  CURVE: [1.6, 1.1, 0.7, 0.4, 0.3, 0.1, -0.1, -0.1, -0.3, -0.4, -0.5, -0.6, -0.7, -0.8, -0.9, -1, -1.1, -1.2, -1.4, -1.5] as number[],
  /** Torhüter: Abstand vom ersten zum zweiten und weiter (Anzeige). Spanne 0,5–1,5 */
  GOALIE_STEP: 1,
  /** Bis zu diesem Alter belegen eigene Spieler mit Fördervertrag die ersten Ränge – der Verein bekommt sein bestes Talent nicht zweimal */
  MAX_AGE: 20,
  /** Laufzeit in Saisons */
  YEARS: 2,
  /** Ein ersetzter Jugendspieler bleibt ab dieser Stärke (Anzeige) am Markt, sonst nur mit `TALENT_EXIT.KEEP_STARS` Sternen. Spanne 7,5–9,5 */
  STAY_FROM: 8.5,
};

/** Reihen und Paare des Platzplans; FX, DX, G2 = Ergänzung */
export type PlanLine = 'F1' | 'F2' | 'F3' | 'F4' | 'FX' | 'D1' | 'D2' | 'D3' | 'DX' | 'G1' | 'G2';

/**
 * Platzplan (K-22 Schritt 2, `lead/slotPlan.ts`): Stärke je Platz aus Planziel und Profil. Angaben in Anzeige-Punkten (1–20).
 */
export const SLOT_PLAN = {
  /** Abstand der Reihe zur Mannschaftsstärke im ausgewogenen Profil – abgelesen an der Startwelt (drei Welten, Ligen fast gleich) */
  OFFSET: { F1: 1, F2: 0.1, F3: -1, F4: -2, FX: -2.5, D1: 1.1, D2: 0.3, D3: -1, DX: -1.8, G1: 0.6, G2: -2 } as Record<PlanLine, number>,
  /** Spreizung je Vereinstyp (L12): über 1 = Stars, unter 1 = Breite. Spanne 0,5–1,4 */
  SPREAD: { patron: 1.3, corporate: 1, tradition: 1, development: 0.7, promoted: 0.7 } as Record<ClubProfile, number>,
  /** „von“ und „bis“ eines Platzes: Basispreis eines so viele Punkte schwächeren bzw. stärkeren Spielers. Spanne 0,3–0,8 */
  RANGE: 0.5,
  /** So viel darf der Platzplan unter der nötigen Stärke liegen und gilt noch als erreicht (Rundung). Spanne 0–0,1 */
  REACH_TOLERANCE: 0.05,
  /** Mindestkader (L43): so viel stärker als der heutige Schnitt der Zielplätze, weil im Sommer alle aufrüsten. Spanne 0–0,5 */
  GOAL_BUFFER: 0.2,
  /** Maximum aus dem Geld (L45): höchster Aufschlag auf die nötige Stärke, der geprüft wird, und Genauigkeit */
  LIFT_MAX: 8, LIFT_STEP: 0.1,
  /** Phase III: endgültiger Plan ab diesem Tag (Monat-Tag), wenn Dauerkarten und Sponsoren feststehen */
  FINAL_FROM: '08-15',
  /** Angebote je Verein und Woche höchstens; Fehlversuche je Platz. Spanne 5–30, 2–6 */
  OFFERS_WEEK: 25, TRIES: 4,
  /** Nachbessern: Schrittweite als Anteil am Angebot, bis der Verein vorne liegt oder sein Höchstgebot erreicht (L47). Spanne 0,03–0,1 */
  RAISE: 0.07,
  /** Bietertypen (L41, L47) nüchtern · normal · hitzig: Faktor auf den Spielraum aus dem Schätzfehler (L85, `club/bidLimit.ts`). Spanne 0,6–1,4 */
  BID_SHARE: [0.8, 1, 1.2] as number[],
  /**
   * Letztes Gebot (L51) je Bietertyp (nüchtern · normal · hitzig) und Stand (klar vorne · vorne · knapp · hinten · klar hinten): Anteil der Luft bis zum
   * Höchstgebot, den der Verein drauflegt; null = steigt aus. Vorläufige Werte aus dem Test des Prüf-Chats. Spanne 0–1
   */
  FINAL_RAISE: [[0, 0, 0.25, 0.5, null], [0, 0, 0.5, 1, 1], [0, 0.25, 0.75, 1, 1]] as (number | null)[][],
  /**
   * Ab diesem Tag (Monat-Tag) füllt der Verein Plätze unter der Mindestbesetzung mit dem besten Bezahlbaren, statt weiter zu warten (L38), und passt den
   * Platzplan ans Restgeld an (A-100). Früher kauft er zu teuer: Forderungen fallen von März bis Juli. Spanne 06-15 bis 07-15
   */
  MUST_FROM: '07-01',
  /** Reihenfolge am Markt (L7): 1 = Gerüst, 2 = Breite, 3 = Ergänzung */
  TIER: { F1: 1, D1: 1, G1: 1, F2: 1, D2: 1, F3: 2, D3: 2, F4: 2, FX: 3, DX: 3, G2: 3 } as Record<PlanLine, 1 | 2 | 3>,
  /** Reicht das Geld auch für den Klassenerhalt nicht, plant der Verein schrittweise schwächer (Schritt, tiefster Abschlag) */
  WEAKER_STEP: 0.25, WEAKER_MAX: 4,
};

/**
 * Vereinstreue (A-112): Ohne sie holt die KI jeden Sommer einen halben neuen Kader. Drei Gründe, den eigenen Spieler zu halten: die eingespielte
 * Reihe, der Irrtum der eigenen Scouts bei Fremden und längere Verträge
 */
export const LOYAL = {
  /**
   * Stärkepunkte (0–200) je Punkt Reihenchemie, die beim Abgang verloren ginge: Chemie der ganzen Mannschaft +25 ≈ +0,25 Stärke (Schicht 3), ein Spieler
   * trägt zwei von drei Paaren einer von vier Reihen, der Vorsprung hält im Schnitt knapp die halbe Saison. Spanne 0–0,3
   */
  SETTLED: 0.1,
  /** Anteil Zweijahresverträge, wo Alter oder Vorsicht dagegen sprechen; ab OLD_FROM bis OLD_UNTIL gilt er auch bei mittlerer Absicherung. Spanne 0–1 */
  TWO_SHARE: 0.5, OLD_FROM: 31, OLD_UNTIL: 33,
  /**
   * Welchen Teil des größtmöglichen Irrtums seiner Scouts ein Verein bei fremden Spielern abzieht, nach Risikofreude des Vorstands. Wer aus Hunderten die
   * scheinbar Besten wählt, greift vor allem zu Überschätzten: 0,37 gleicht das im Schnitt aus, darunter bleibt Leichtsinn, darüber Misstrauen. Spanne 0–0,8
   */
  CAUTION: { bold: 0.2, mid: 0.37, careful: 0.5 } as Record<'careful' | 'mid' | 'bold', number>,
};

/** Schalter B-66: Die KI sucht, plant und ersetzt nach Position statt nur nach Sturm, Abwehr und Tor. Gelesen nur über `positionsOn` */
export const SEATS = { ON: true };
/** Schalter O-151: Höchstgebot aus Spielraum und Plan B (L85) statt nach Mehrwert (L47, L63). Gelesen nur über `bidRuleOn` */
export const BID_RULE = { ON: true };
/** Schalter K1: Eigene Spieler für die Breite dürfen verlängert werden, auch wenn das Gerüst noch offen ist (L86). Gelesen nur über `ownDepthOn` */
export const OWN_DEPTH = { ON: true };
/** Schalter K2: Finanzkraft gibt beim normalen Mitbieten nur einen Zuschlag, keinen Abzug (L87). Gelesen nur über `powerBonusOn` */
export const POWER_BONUS = { ON: true };
/**
 * Letzte Runde (L88): Der Verein legt auf sein eigenes Gebot höchstens seinen Spielraum in Euro (`roomPay`, L85) statt der Luft bis zum Höchstgebot (`FINAL_RAISE`).
 * `SHARE` = Anteil am Spielraum je Bietertyp (nüchtern · normal · hitzig) und Stand (klar vorne · vorne · knapp · hinten · klar hinten), null = steigt aus. Der
 * Bietertyp steckt schon im Spielraum und ändert hier nur den Ausstieg. Spanne 0–1. Schalter `ON`, gelesen nur über `finalRoomOn`
 */
export const FINAL_ROOM = { ON: true, SHARE: [[0, 0, 0.5, 1, null], [0, 0, 0.5, 1, 1], [0, 0, 0.5, 1, 1]] as (number | null)[][] };
