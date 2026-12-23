/**
 * Schalter und Stellschrauben für Paket K-22 KI-Überarbeitung (Leitfaden `docs/ki-ueberarbeitung-leitfaden.md`).
 * Aus = Spiel wie vor K-22. Im Code nur über `k22Prices()` lesen; nach dem Deploy werden die Schalter abgebaut.
 */
export const K22 = {
  /** Schritt 1: Preise aus einzelnen Verhandlungen (L2 bis L6) statt monatlicher Preisformel */
  PRICES: true,
};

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
  /** Vereinslose am Boden verlassen den Markt frühestens in einem dieser Monate (je Spieler gezogen) – vorher Ersatz für Verletzte */
  LEAVE_MONTHS: [11, 12, 1] as number[],
  /** Ab diesem Alter Karriereende, darunter Ausland (L4). Spanne 29–33 */
  RETIRE_AGE: 31,
  /** Rückkehr aus dem Ausland frühestens nach 1 bis so vielen Jahren (gezogen); danach nicht mehr */
  ABROAD_MAX_YEARS: 3,
  /** Rückkehr und Nachschub: Abschlüsse bis zu so vielen Stärkepunkten entfernt zählen als vergleichbar. Spanne 0,5–1,5 */
  SIGNAL_WIDTH: 0.75,
};
