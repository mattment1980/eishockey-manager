/**
 * Stellschrauben: Sponsoring.
 * Genutzt in: marketing/sponsors/catalog.ts.
 * Prüfen nach Änderung: pnpm check:params sponsors (zusätzlich: pnpm simlab --welten 3 --saisons 4 --spiele wuerfel).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const SPON = {
  /**
   * Ligaklausel (P-06, Matthias 07.12.2026): Vorschlag des Partners je Typ; eine andere Klausel zu fordern kostet beim Verhandeln
   * so viel Spielraum wie CLAUSE_VALUE × Grundbetrag. Spanne 0,02–0,1
   */
  CLAUSE_BY_TYPE: { mittelstand: 'none', brauerei: 'none', autohaus: 'none', konzern: 'adjust', bank: 'adjust', startup: 'leagueOnly' } as Record<string, 'adjust' | 'leagueOnly' | 'none'>,
  CLAUSE_VALUE: 0.05,
  /** Wert eines Pflichttermins (Anteil am Grundbetrag) beim Verhandeln. W-16: 0,07 → 0,175 (weniger Termine, jeder zählt mehr). Spanne 0,05–0,3 */
  TERMIN_VALUE: 0.175,
  /** KI-Verhandlung: Anteil des Spielraums bis zur Schmerzgrenze, den KI-Vereine herausholen (auch für die Startverträge, K-13 1c) */
  AI_NEGOTIATE: 0.25,
  /** B-05 (K-13 1c, Matthias 08.12.2026): Zusätzliche Pflichttermine schaffen beim Verhandeln nur Spielraum, wenn der Partner Termine will (Anteil des halben Terminwerts) */
  EXTRA_TERMIN_TYPES: ['brauerei', 'autohaus'] as string[],
  /** Zufriedenheit: Abzug je fehlendem Pflichttermin am Saisonende. W-16: 12 → 30. Spanne 10–40 */
  MISSED_TERMIN: 30,
  /** Ausstieg bei Zufriedenheit unter */
  QUIT_BELOW: 15,
  /** Insolvenzrisiko eines Start-ups pro Monat */
  STARTUP_BANKRUPT: 0.012,
  /** Chance je Monat und freier Fläche auf ein Angebot während der Saison */
  MIDSEASON_OFFER: 0.35,
  /** Angebote während der Saison sind weniger wert */
  MIDSEASON_VALUE: 0.75,
  MAX_ROUNDS: 3,
};

/**
 * Sponsoren-Loyalität (D3, sponsors/loyalty.ts): wächst über die Jahre aus Zufriedenheit, je Partner-Typ unterschiedlich schnell.
 * Loyalität 0–100; neutral ≈ 30 (neuer Partner 20).
 */
export const SPON_LOYALTY = {
  /** Startwert neuer Partner */
  START: 20,
  /** Änderung je Saison = Tempo des Typs × (Zufriedenheit − PIVOT) × PER_POINT; begrenzt auf ±MAX_STEP */
  PIVOT: 45, PER_POINT: 0.35, MAX_STEP: 15,
  /** Tempo je Typ: Mittelständler bauen Treue schnell auf, Konzerne kaum. Spanne 0–1,5 */
  RATE: { mittelstand: 1.2, brauerei: 1, autohaus: 0.9, bank: 0.7, startup: 0.5, konzern: 0.3 } as Record<'mittelstand' | 'konzern' | 'brauerei' | 'autohaus' | 'bank' | 'startup', number>,
  /** Verlängerung: Aufschlag je Loyalitätspunkt über NEUTRAL (100 → +PREMIUM × 70/70). Spanne 0–0,4 */
  NEUTRAL: 30, PREMIUM: 0.2,
  /** Ausstiegsschwelle sinkt mit der Loyalität: QUIT_BELOW − Loyalität × FORGIVE */
  FORGIVE: 0.12,
  /** Ab dieser Loyalität bleibt ein Partner mit Ausstiegsklausel auch nach einem Abstieg */
  STAY_AFTER_RELEGATION: 60,
  /** Verlängerung angeboten ab Zufriedenheit (sinkt mit Loyalität × FORGIVE) */
  RENEW_FROM: 40,
};

/**
 * Sponsorenmanager (D3, Staff-Rolle `sponsorManager`, Wert „Vermarktung“ 1–20; Entscheidung Matthias: eigene Rolle neben dem Geschäftsführer).
 * Wirkt als Faktor „Sponsorenarbeit“ im Marktwert und in Verhandlungen.
 */
export const SPONSOR_WORK = {
  /** Marktwert-Faktor ohne Sponsorenmanager */
  NONE: 0.93,
  /** mit Sponsorenmanager: 1 + (Wert − PIVOT) × PER_POINT (Wert 20 ≈ +12 %, Wert 5 ≈ −6 %) */
  PIVOT: 10, PER_POINT: 0.012,
  /** Schmerzgrenze der Partner höher je Wertpunkt (wie Geschäftsführer, beide zählen) */
  LIMIT_PER_POINT: 0.005,
  /** Sommer: ab diesem Wert ein zusätzliches Angebot je freie Fläche */
  EXTRA_OFFER_FROM: 13,
  /** Anteil der KI-Vereine mit Sponsorenmanager bei Spielbeginn */
  AI_SHARE: 0.7,
};

