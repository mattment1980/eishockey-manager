/**
 * Stellschrauben: Events (Termine, Zufallsereignisse, Stimmung).
 * Genutzt in: events.ts.
 * Prüfen nach Änderung: pnpm check:params events (zusätzlich: pnpm simlab --welten 3 --saisons 4 --spiele wuerfel).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const EVT = {
  /**
   * P-08 (Matthias 07.12.2026): Geldbeträge der Ereignisse wachsen mit der Größe des Vereins – Betrag × Umsatz der Vorsaison ÷ MONEY_REF,
   * begrenzt MONEY_MIN–MONEY_MAX (vorher fester Betrag: in Liga 3 1,6 % des Umsatzes, in Liga 1 0,2 %). Spanne REF 2–6 Mio.
   */
  MONEY_REF: 4_000_000, MONEY_MIN: 0.3, MONEY_MAX: 3,
  /** Erwartete Nettokosten der Ereignisse je Saison als Anteil am Umsatz – fließen in die Planung (Etat, Saisonkalkulation). Spanne 0–0,02 */
  PLAN_SHARE: 0.008,
  /** Abstand zwischen Zufallsereignissen in Tagen (frühestens / spätestens) */
  MIN_GAP: 12,
  MAX_GAP: 24,
  /** Abnutzung: jede Wiederholung in den letzten 4 Wochen senkt die Wirkung */
  WEAR: 0.6,
  /** „Spiel der Saison“: Formschub im Spiel, danach Delle */
  GOS_FORM: 12,
  GOS_MORALE_AFTER: -4,
  GOS_FITNESS_AFTER: -5,
  /** KI-Vereine: Anteil der Zufallsereignisse, in denen sie die Standardantwort wählen (sonst eine andere) */
  AI_FALLBACK: 0.5,
  /** KI-Vereine: Wahrscheinlichkeit für einen Termin ohne besonderen Anlass */
  AI_TERMIN_CHANCE: 0.1,
  /** KI-Vereine: Werbedreh für offene Sponsoren-Pflichttermine (höchstens alle 6 Wochen) */
  AI_PROMO_CHANCE: 0.15,
  /** Fanstimmung pendelt nach jedem Spiel um diesen Anteil zur Mitte zurück */
  FANS_REVERT: 0.05,
};
