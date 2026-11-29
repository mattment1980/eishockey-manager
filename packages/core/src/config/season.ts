/**
 * Stellschrauben: Saisonbetrieb (Testspiele, Nachrichten).
 * Genutzt in: news.ts, testGames.ts.
 * Prüfen nach Änderung: pnpm check:params season.
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */
import { C } from './engine.ts';

export const TEST = {
  MIN: 4,
  MAX: 6,
  /** Heimvorteil in Testspielen (halbe Halle, wenig Stimmung) */
  HOME_EDGE: C.HOME * 0.7,
  /** Auslastung bei Testspielen und Anteil des Ticketpreises */
  FILL: 0.35,
  PRICE: 0.5,
};

/** Länge des Nachrichten-Tickers */
export const NEWS_MAX = 120;
