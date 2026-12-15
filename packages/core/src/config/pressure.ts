/**
 * Bedrängnis im Abschluss (T-12 B21, P-26): Der Verteidiger, der den Schützen deckt (`K08_COVER`), senkt dessen Torchance;
 * ein technisch starker Schütze hält dagegen. Wirkt nur mit P-26 (`p26On()`).
 */
export const PRESS = {
  /**
   * Stärke der Bedrängnis: Torchance × exp(−K × (Verteidiger − Schütze) / 20), im Maßstab von `K_G`. 0 = keine Wirkung.
   * Spanne 0–0,3; über ≈ 0,3 hebt die Streuung der Duelle die Tore wieder. Prototyp 0,14; im Paket mit K_G-Ausgleich 0,12 → Abnahmetest 50,4 % (T-12 B21, P-26 E15)
   */
  K: 0.12,
  /** Werte des deckenden Verteidigers (Summe 1, je 0–1): Stellungsspiel, Stockarbeit, Antizipation (T-12 B21) */
  DEF_W: { defPositioning: 0.4, stickChecking: 0.3, anticipation: 0.3 } as Record<string, number>,
  /** Werte des Schützen gegen die Bedrängnis (Summe 1, je 0–1): Scheibenführung, Wendigkeit (T-12 B21) */
  ATT_W: { puckHandling: 0.5, agility: 0.5 } as Record<string, number>,
};
