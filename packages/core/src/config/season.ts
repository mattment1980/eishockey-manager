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

/**
 * Three Stars nach dem Spiel (threeStars.ts). Punkte je Aktion; Torhüter und Verteidiger sollen echte Chancen haben.
 * Richtwert: zwei Tore ≈ 6, starke Torhüterleistung (30 Paraden, Fangquote 94 %) ≈ 6. Spanne je Wert etwa ±50 %.
 * Wirkt nur auf die Anzeige (keine Moral, keine Wertung) – Prüfen: pnpm check:params season.
 */
export const STARS = {
  GOAL: 3,
  ASSIST: 2,
  /** Siegtor (Tor, das den Endstand des Siegers über die Tore des Verlierers hebt) */
  WINNER: 1.5,
  PLUS_MINUS: 0.5,
  SHOT_ON_GOAL: 0.2,
  BLOCK: 0.3,
  HIT: 0.1,
  TAKEAWAY: 0.2,
  /** Torhüter: je Parade, dazu Fangquote über dem Bezugswert × Faktor (erst ab MIN_SHOTS Schüssen) */
  SAVE: 0.15,
  SV_BASE: 0.9,
  SV_FACTOR: 20,
  MIN_SHOTS: 10,
  SHUTOUT: 3,
  GOALIE_WIN: 1,
};

/**
 * Vorbericht vor dem Spiel (matchPreview.ts). Rolle „Favorit“ ab diesem Unterschied der Kaderstärke (Skala 0–200, Anzeige /10);
 * darunter „offen“. Spanne 3–10.
 */
export const PREVIEW = {
  FAVORITE_GAP: 5,
  /** Spitzenspiel: beide Teams in den ersten … Plätzen */
  TOP_GAME_PLACES: 3,
};
