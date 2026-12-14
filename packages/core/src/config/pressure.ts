/**
 * Bedrängnis im Abschluss: Der Verteidiger, der den Schützen deckt (`K08_COVER`), senkt dessen Torchance;
 * ein technisch starker Schütze hält dagegen. Prototyp hinter Schalter, Standard aus. (T-12 B21)
 */

/** Schalter des Prototyps; im Code nur über `pressureOn()` (engine/k08/pressure.ts) lesen. Aus = Spiel bitgleich. (T-12 B21) */
export const B21_SWITCH = { pressure: false };

export const PRESS = {
  /** Form des Faktors: 'exp' = exp(−K·d/20), nach oben offen; 'logistic' = 2 / (1 + exp(K·d/20)), zwischen 0 und 2, bei d = 0 genau 1. (T-12 B21) */
  FORM: 'exp' as 'exp' | 'logistic',
  /** Stärke der Bedrängnis, d = Verteidiger − Schütze. 0 = keine Wirkung; Prüfbereich exp 0–0,3 (Duell Schütze–Torhüter K_G = 0,07), logistisch 0–2. (T-12 B21) */
  K: 1,
  /** Werte des deckenden Verteidigers (Summe 1): Stellungsspiel, Stockarbeit, Antizipation. (T-12 B21) */
  DEF_W: { defPositioning: 0.4, stickChecking: 0.3, anticipation: 0.3 },
  /** Werte des Schützen gegen die Bedrängnis (Summe 1): Scheibenführung, Wendigkeit. (T-12 B21) */
  ATT_W: { puckHandling: 0.5, agility: 0.5 },
};
