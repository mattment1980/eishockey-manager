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
  /** Stärke der Platzhalter ohne K-18 (Anzeige, [von, bis]); mit K-18 kommt sie aus der U20 der eigenen Akademie. Spanne 3–6 */
  TEMP_STRENGTH: [4, 5] as [number, number],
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

/** Regeln der Schicht „Saison und Liga“ (T-14 S4), aus = bisherige Regel */
export const LEAGUE_T14 = {
  /** Saisonbilanz: Playoff-Erfolg zählt nach gespielter Runde (erste Playoff-Runde = Stufe 2) statt nach dem Namen der Runde – das Achtelfinale der Liga 3 zählt (E4.11) */
  ROUND_LEVEL: true,
  /** Nachrücker beim Aufstieg: Meister, zweiter Finalist, dann Punkte je Spiel der Hauptrunde; der sportliche Absteiger nie (E4.16) */
  PROMO_BY_POINTS: true,
};

/** Sommerpause (Z-2b) */
export const SUMMER = {
  /** Urlaubspost: ab so vielen Tagen am Stück gibt es statt einzelner Fenster eine Zusammenfassung aller Meldungen (Spanne 7–21) */
  AWAY_DAYS: 14,
  /** Z-3: Frist für Exit-Gespräche und Sommerpläne – so viele Tage nach den Gesprächen fliegt die Mannschaft in den Urlaub (Spanne 3–14) */
  TALK_DAYS: 7,
  /** Z-3: Frist der Kadereinteilung U17/U20 nach dem Saisonwechsel am 01.08. (MM-TT) */
  YOUTH_DEADLINE: '08-10',
  /** Urlaub: Form behält diesen Anteil ihres Abstands zu 50 (normal); 0 = alle starten bei 50, 1 = Form bleibt. Spanne 0–1 */
  VAC_FORM_KEEP: 0.4,
  /** Urlaub: Moral = (Moral × VAC_MORALE_WEIGHT + VAC_MORALE_TARGET) ÷ (VAC_MORALE_WEIGHT + 1). Gewicht 0–5, Ziel 40–70 */
  VAC_MORALE_WEIGHT: 2, VAC_MORALE_TARGET: 60,
  /** Urlaub: Eingespieltheit über VAC_FAM_FROM behält diesen Anteil ihres Überschusses (darunter bleibt sie). Spanne 0–1 / 30–70 */
  VAC_FAM_KEEP: 0.7, VAC_FAM_FROM: 50,
  /** Trainingsphase: Chemie der Reihen wächst um CAMP_CHEM_RATE × Intensität des Abstands zu CAMP_CHEM_TARGET. Spanne 0–0,4 / 70–100 */
  CAMP_CHEM_RATE: 0.18, CAMP_CHEM_TARGET: 88,
  /** Trainingsphase: Lernschritt der Systeme = Lerntempo des Vereins × CAMP_LEARN × Intensität, höchstens CAMP_LEARN_MAX. Spanne 1–8 / 0,2–1 */
  CAMP_LEARN: 4, CAMP_LEARN_MAX: 0.5,
  /** Trainingsphase: Form behält diesen Anteil ihres Abstands zu 50, dazu Zufall ± CAMP_FORM_NOISE ÷ 2. Spanne 0–1 / 0–20 */
  CAMP_FORM_KEEP: 0.5, CAMP_FORM_NOISE: 10,
  /** Saisonwechsel (Sommer-Ausgleich): Moral = (Moral × CHANGE_MORALE_WEIGHT + CHANGE_MORALE_TARGET) ÷ (CHANGE_MORALE_WEIGHT + 1), gerundet. Gewicht 0–5, Ziel 40–70 */
  CHANGE_MORALE_WEIGHT: 1, CHANGE_MORALE_TARGET: 60,
  /** Intensität der Trainingsphasen (0–1): Trainingsauftakt, Trainingslager (KI-Pauschale), Vorbereitungsspiele */
  CAMP_INTENSITY: { KICKOFF: 0.3, CAMP: 1, PRESEASON: 0.6 },
};

/** Ehrungen zum Saisonende: Moral (Punkte 0–100) und Fans. Spannen Moral 0–10, Fans 0–5 */
export const AWARDS = {
  /** Auszeichnung oder All-Star-Team */
  MORALE_AWARD: 4,
  /** Sieger der Fanwahl: Moral und Fanstimmung */
  MORALE_FAN_VOTE: 5, FANS_FAN_VOTE: 1,
  /** Verabschiedung mit Ehrenrunde: Fans und Moral der Mannschaft, für Legenden höher */
  FAREWELL_FANS: 1, FAREWELL_FANS_LEGEND: 2.5, FAREWELL_MORALE: 0.3, FAREWELL_MORALE_LEGEND: 1,
};

/** L-03 Three Stars: Moral-Plus für den 1. Stern eines Spiels (Punkte 0–100). Spanne 0–3 */
export const THREE_STARS = { MORALE_FIRST: 1 };

/**
 * Halle eines Aufsteigers aus der Regionalliga (E4.23; vorher 1.500–2.300 Plätze): MIN bis MIN + STEPS × 100 Plätze. Die Halle trägt Einnahmen,
 * Gehaltsrahmen und Kader des Neulings; unter 1.700 Plätzen blieb er im Schnitt unter 0,7 Punkten je Spiel. Spannen MIN 1.500–2.400, STEPS 4–10
 */
export const NEWCOMER_HALL = { MIN: 2000, STEPS: 8 };

/** Kaderstärke eines Neulings auf der Skala der Vereinsvorlagen: BASE ± SPREAD (die schwächsten Vereine der Startwelt haben 88–91) */
export const NEWCOMER_BASE = { BASE: 90, SPREAD: 3 };
