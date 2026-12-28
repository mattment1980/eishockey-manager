/**
 * Stellschrauben Vereinsprestige und Vereinsgelände (P-23, Konzept `docs/p23-vereinsprestige.md`, Entscheidungen V1–V28 und B1–B10).
 * Startwerte vom 15./16.12.2026, Eichung in T-14. Keine Wirkung auf die Spielmechanik: Die Werte steuern nur Geld (Bausumme, Unterhalt)
 * und Vertrauen der Vereinsführung. Genutzt in: core/arena/grounds/*, core/lead/prestige.ts, core/season/hall.ts, core/club/groundsAi.ts.
 * Prüfen: pnpm vitest run tests/arena/grounds.test.ts; Wirkung über viele Saisons nur im Messlauf (Schritt 8).
 */

export const GROUNDS = {
  // --- Erwartung der Vereinsführung (lead/prestige.ts) ---
  /** Erwartung zu Spielbeginn und für Vereine ohne Wert (V23: es ist noch niemand Meister geworden). Spanne 0–25 */
  CLAIM_START: 0,
  /** Anteil, um den die Erwartung je Saison Richtung Saisonwert rückt (V5; 0,2 = ein Titel aus dem Mittelfeld hebt um 12). Spanne 0,1–0,35 */
  CLAIM_ADAPT: 0.2,
  /** Saisonwert: Punkte bei Siegquote 1 der Hauptrunde (V4, B4; Ligaschnitt 50 % = halber Wert). Spanne 30–70 */
  SEASON_WIN: 50,
  /** Saisonwert: Punkte je erreichter Playoff-Stufe 0–5 (Klassenerhalt, Pre-Playoffs, Viertel-, Halbfinale, Finale, Meister; Abstieg = 0, B5) (V4) */
  SEASON_PLAYOFF: [0, 5, 15, 25, 35, 50],
  /** Faktor auf den Saisonwert je Ligaebene 1, 2, 3 …; fehlende Ebene = letzter Wert (V6: in Liga 2 und 3 so gut wie kein Anspruch). Spanne 0–1 */
  LEAGUE_FACTOR: [1, 0.1, 0],

  // --- Prestige (arena/grounds/prestige.ts) ---
  /** Grundausstattung bei allen Auflagen der Ligaebene `BASE_LEVEL`, anteilig bei fehlenden (V7, B1). Spanne 15–35 */
  BASE_POINTS: 25,
  BASE_LEVEL: 1,
  /** Halle: VIP-Bereich bzw. Komfort ab dieser Stufe zählt mit `HALL_POINTS` Punkten (V17; Presseraum zählt nicht) */
  HALL_FROM: 3,
  HALL_POINTS: 2,

  // --- Preise und Bauzeit (arena/grounds/build.ts) ---
  /** Preis je Prestige-Punkt nach Stufe 1–6 des Bauschritts in € (V9: vorn günstig, hinten teuer). Spanne je ±50 % */
  POINT_PRICE: [100_000, 150_000, 250_000, 350_000, 450_000, 550_000],
  /** Statuen: Preis der ersten in €, jede weitere teurer um `STATUE_STEP` (V9); Punkte je Statue, Zahl der Sockel (V14) */
  STATUE_PRICE: 300_000,
  STATUE_STEP: 200_000,
  STATUE_POINTS: 2,
  STATUE_SOCKETS: 5,
  /** Bauzeit in Monaten nach Stufe 1–6 (V10); Statue und Renovierung (V21). Spanne 1–8 */
  BUILD_MONTHS: [2, 2, 3, 4, 5, 6],
  STATUE_MONTHS: 2,
  RENOVATE_MONTHS: 2,
  /** Voraussetzungen: Kunstsammlung ab dieser Stufe des Verwaltungsgebäudes (B2); Statuen ab dieser Stufe des Museums (V16) */
  ART_NEEDS_OFFICE: 1,
  STATUE_NEEDS_MUSEUM: 3,

  // --- Unterhalt, Verfall, Renovierung (arena/grounds/money.ts, decay.ts) ---
  /** Unterhalt je Saison als Anteil der Bausumme (V11; Halle weiter `VENUE.UPKEEP_SHARE`). Spanne 0,06–0,2 */
  UPKEEP_SHARE: 0.12,
  /** Prestige-Anteil nach 0, 1, 2, 3, 4+ vollen Verfallsjahren ohne Unterhalt (V20: Gepflegt, Vernachlässigt, Verfällt, Baufällig, Ruine) */
  DECAY: [1, 0.9, 0.7, 0.4, 0],
  /** Monate ohne Unterhalt je Verfallsstufe (B3) */
  DECAY_MONTHS: 12,
  /** Anzeige „Neu“ so viele Monate nach dem letzten Bauschritt, solange nichts verfallen ist (V20) */
  NEW_MONTHS: 12,
  /** Renovierung = aufgelaufener Unterhalt × Aufschlag (V21: +50 %); aufgelaufen höchstens bis Bausumme × `RENOVATE_CAP` ÷ Aufschlag */
  RENOVATE_MARKUP: 1.5,
  RENOVATE_CAP: 0.72,

  // --- Vertrauen (lead/prestige.ts) ---
  /** Rückstand (Erwartung − Prestige) bis hierher frei; darüber `TRUST_PER_YEAR` je Jahr in Folge, höchstens `TRUST_MAX_YEARS` gezählt (V12) */
  TRUST_TOL: 10,
  TRUST_PER_YEAR: 2,
  TRUST_MAX_YEARS: 3,

  // --- KI (club/groundsAi.ts); „Geld übrig“ und Reserve aus AI_VENUE.SPARE / AI_VENUE.RESERVE ---
  /** Höchstens so viele Bauschritte je Sommer (V19). Spanne 1–5 */
  AI_MAX_ORDERS: 3,

  // --- Ruhmeshalle (season/hall.ts) ---
  /** Legende: mehr als so viele Saisons für den Verein (V15, B9). Spanne 8–15 */
  LEGEND_SEASONS: 10,
  /** Sichtbar ab Museumsstufe: Pokale, Trikots der Legenden, Bestenlisten (V15; geführt wird immer) */
  SHOW_TROPHIES: 1,
  SHOW_JERSEYS: 3,
  SHOW_RECORDS: 4,
  /** Bestenlisten: gezeigte und gespeicherte Plätze je Liste (B8; gespeichert mehr, damit Aufsteiger in die Liste nicht fehlen) */
  RECORDS_SHOW: 10,
  RECORDS_KEEP: 25,
};
