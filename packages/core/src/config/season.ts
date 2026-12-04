/**
 * Stellschrauben: Saisonbetrieb (Testspiele, Nachrichten).
 * Genutzt in: news.ts, testGames.ts.
 * Prüfen nach Änderung: pnpm check:params season.
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */
import { C } from './engine.ts';

export const TEST = {
  MIN: 4,
  /** höchstens so viele Testspiele (Z-2b: 5, Matthias) */
  MAX: 5,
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

/**
 * Personalnot (S-16, Matthias 01.12.2026): Fehlen nach „KI stellt auf“ noch Spieler, spielt das Team mit drei Sturmreihen;
 * was dann noch fehlt (auch ein Torhüter), füllt der Nachwuchs mit Platzhaltern – je Spiel neu, nie im Kader.
 * Stärke (Anzeige 1–20) zufällig im Bereich je Nachwuchs-Investition des Vereins.
 */
export const SHORTAGE = {
  /** Stärke der Nachwuchs-Platzhalter je Investition: [von, bis] */
  TEMP_STRENGTH: { low: [3, 4], normal: [4, 5], high: [5, 7] } as Record<'low' | 'normal' | 'high', [number, number]>,
};

/**
 * Aufstiegslizenz (S-18, Entscheidung Matthias 01.12.2026): geprüft, sobald der Wettbewerb entschieden ist.
 * Bedingungen: hochgerechneter Kontostand zum Saisonende ≥ MIN_BALANCE und Gehälter (inkl. Nebenleistungen, Staff) höchstens Gehaltsrahmen × (1 + MAX_OVERRUN).
 * Ohne Lizenz steigt der nächste Verein mit Lizenz auf (Reihenfolge: Playoff-Runde, dann Hauptrunde).
 */
export const LICENCE = {
  MIN_BALANCE: 0,
  /** erlaubte Überschreitung des Gehaltsrahmens (Vorstand mahnt ab 5 %). Spanne 0–0,1 */
  MAX_OVERRUN: 0.05,
};

/** Sommerpause (Z-2b) */
export const SUMMER = {
  /** Urlaubspost: ab so vielen Tagen am Stück gibt es statt einzelner Fenster eine Zusammenfassung aller Meldungen (Spanne 7–21) */
  AWAY_DAYS: 14,
  /** Z-3: Frist für Exit-Gespräche und Sommerpläne – so viele Tage nach den Gesprächen fliegt die Mannschaft in den Urlaub (Spanne 3–14) */
  TALK_DAYS: 7,
  /** Z-3: Frist der Kadereinteilung U17/U20 nach dem Saisonwechsel am 01.08. (MM-TT) */
  YOUTH_DEADLINE: '08-10',
};

/** L-03 Three Stars: Moral-Plus für den 1. Stern eines Spiels (Punkte 0–100). Spanne 0–3 */
export const THREE_STARS = { MORALE_FIRST: 1 };
