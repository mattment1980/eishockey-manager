/**
 * Stellschrauben: Wirtschaft (Grundwerte).
 * Genutzt in: economy.ts.
 * Prüfen nach Änderung: pnpm check:params economy (zusätzlich: npx tsx scripts/econ-check.ts 4 2026).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const E = {
  MEDIA_PER_CLUB: 240_000,
  ARENA_PER_SEAT: 3.2,
  TRAVEL_PER_GAME: 5_500,
  /** Erwarteter Zusatzerlös (Playoffs, Zuschauerschwankung), um den die Sponsoren niedriger geplant werden */
  EXPECTED_PLAYOFF_SHARE: 150_000,
};

/** Saisonplanung der Finanzen und monatliches Vorstandsvertrauen (economy.ts) */
export const PLAN = {
  /** Verwaltung mindestens dieser Anteil am Etat */
  ADMIN_MIN: 0.08,
  /** Sponsoreneinnahmen (Planwert) mindestens dieser Anteil am Etat */
  SPONSORS_MIN: 0.15,
  /** Gehaltsrahmen mindestens dieser Anteil am Etat (sonst aktuelle Gehälter) */
  SALARY_BUDGET_MIN: 0.68,
  /** Zielplatz je Saisonziel – Abweichung wirkt monatlich auf das Vorstandsvertrauen */
  GOAL_PLACE: { title: 2, semifinal: 3, quarterfinal: 6, prePlayoffs: 10, survival: 12 } as const,
  /** Vertrauen je Platz über/unter dem Ziel und Monat, höchstens ± */
  TRUST_PER_PLACE: 0.5, TRUST_PLACE_MAX: 3,
  /** Gehaltsrahmen überzogen: Abzug je 100 % Überziehung (× Anteil), höchstens */
  TRUST_OVERSPEND: 40, TRUST_OVERSPEND_MAX: 4,
};

/**
 * Schulden und ihre Folgen (budget.ts, economy.ts, market/offers.ts) – Wunsch Matthias 30.11.2026: „muss weh tun“.
 * Stufen: 1 Konto < 0 → Zinsen + Vertrauen · 2 unter Kreditlinie → Transfersperre · 3 Saisonende < 0 → Fehlbetrag mindert den Etat
 * der neuen Saison · 4 Saisonbilanz unter RESTRUCTURE_FROM → Sanierungsauflage (restructuring.ts): Gehälter bis zum Saisonwechsel
 * unter das Ziel senken (kostenlose Vertragsauflösungen), sonst Zwangsabstieg bzw. in der untersten Profiliga Insolvenz (Entscheidung Matthias 30.11.2026).
 * Prüfen: pnpm check:params economy (zusätzlich npx tsx scripts/econ-check.ts 4 2026).
 */
export const DEBT = {
  /** Überziehungszinsen pro Jahr (monatlich anteilig auf den negativen Kontostand). Spanne 0,04–0,15 */
  INTEREST_YEAR: 0.08,
  /** Vertrauen je Monat mit negativem Konto bzw. unter der Kreditlinie */
  TRUST_NEGATIVE: 2,
  TRUST_BELOW_LINE: 4,
  /** Kreditlinie als Anteil am Etat je Vereinstyp; darunter Transfersperre. Spanne 0,03–0,2 */
  CREDIT_LINE: { corporate: 0.06, patron: 0.12, tradition: 0.1, development: 0.08, promoted: 0.08 } as Record<'corporate' | 'patron' | 'tradition' | 'development' | 'promoted', number>,
  /** Anteil des Fehlbetrags am Saisonende, um den der Etat der neuen Saison sinkt (Sanierung). Spanne 0,5–1 */
  CARRY_SHARE: 1,
  /** Etat sinkt höchstens um diesen Anteil */
  CARRY_MAX: 0.25,
  /** Sanierungsauflage ab Kontostand unter diesem Anteil am Etat (Saisonbilanz Anfang Mai). Spanne 0,1–0,3 */
  RESTRUCTURE_FROM: 0.15,
  /** Sanierungsziel: Gehälter der neuen Saison um (Minus in % des Etats × Faktor) unter den Gehaltsrahmen, mindestens/höchstens */
  CUT_PER_DEBT: 1, CUT_MIN: 0.1, CUT_MAX: 0.35,
  /** Bereitschaft zur kostenlosen Auflösung: Grundwert + Faktor × (Marktgehalt / aktuelles Gehalt − 1); Alter ab 31 −, Spanne 0,05–0,95 */
  ACCEPT_BASE: 0.45, ACCEPT_MARKET: 0.8, ACCEPT_AGE: 0.08,
  /** Vorstandsvertrauen nach Zwangsabstieg (Manager bleibt im Amt) */
  TRUST_FORCED_DOWN: 25,
  /** Saisonbilanz: Finanznote höchstens … bei Saisonende < 0 bzw. im Sanierungsfall */
  GRADE_CAP_NEGATIVE: -1,
  GRADE_CAP_RESTRUCTURE: -2,
};


/** Vorsicht der KI am Transfermarkt (market/ai.ts) */
export const AI_MONEY = {
  /** Hochgerechnetes Saisonende unter 0: Gehaltsspielraum um den Fehlbetrag × Faktor kürzen */
  SHORTFALL_FACTOR: 1.5,
  /** Kein Aufrüsten (Upgrade-Transfers), wenn die Hochrechnung unter diesem Anteil am Etat liegt */
  UPGRADE_MIN_OUTLOOK: 0.02,
  /** Ein einzelner Vertrag darf höchstens diesen Anteil am Gehaltsrahmen kosten. Spanne 0,08–0,2 */
  MAX_CONTRACT_SHARE: 0.12,
  /** Freier Gehaltsrahmen macht gute Spieler attraktiver: Gehalt zählt bei der Auswahl nur × 1/(1 + ROOM_VALUE × Anteil frei) */
  ROOM_VALUE: 3,
  /** Aufrüsten in der Kaderplanung: zusätzliche Spieler je 10 % freiem Rahmen über 15 %, höchstens */
  UPGRADES_MAX: 3,
};

/** Saisonkalkulation (budget.ts): Annahmen mit je fünf Stufen */
export const CALC = {
  /** Zuschauer-Annahme: Faktor auf die erwarteten Zuschauer je Heimspiel */
  ATTENDANCE: { veryCautious: 0.85, cautious: 0.93, realistic: 1, optimistic: 1.06, veryOptimistic: 1.12 },
  /** Playoff-Annahme: erwartete zusätzliche Heimspiele (je Serie gut 2,5) */
  PLAYOFFS: { none: 0, prePlayoffs: 1.5, quarterfinal: 3, semifinal: 5.5, final: 8 },
  /** Prämien-Annahme: Faktor auf die erwarteten Punkteprämien */
  BONUS: { veryLow: 0.5, low: 0.75, normal: 1, high: 1.3, veryHigh: 1.6 },
  /** Transferreserve als Anteil am Etat */
  RESERVE: { none: 0, small: 0.025, medium: 0.05, large: 0.1, veryLarge: 0.15 },
  /** Erwartete Sponsorenboni und Angebote für freie Flächen während der Saison (Anteil am Grundbetrag; gemessen 15–40 %). Spanne 0–0,25 */
  SPONSOR_EXTRA: 0.15,
  /** Vorschlag der Playoff-Annahme nach Saisonziel des Vorstands */
  PLAYOFFS_BY_GOAL: { title: 'semifinal', semifinal: 'quarterfinal', quarterfinal: 'quarterfinal', prePlayoffs: 'prePlayoffs', survival: 'none' } as const,
  /** Erwartete Scorerpunkte je Spiel (Prämien-Schätzung) nach Positionsgruppe */
  PPG: { F: 0.5, D: 0.3, G: 0 },
};

/**
 * Marktwert eines Vereins (marketValue.ts) = Ligabasis × Standort × Vereinstyp × Fanbasis × Erfolg × Image.
 * Grundlage aller Sponsorenangebote (≈ Sponsoring-Potenzial pro Saison) – Entscheidung Matthias 30.11.2026: Einnahmen bestimmen den Etat.
 * Prüfen: npx tsx scripts/wirtschaft-check.ts 6 2026.
 */
export const MARKET_VALUE = {
  /** Sponsoring-Potenzial eines durchschnittlichen Vereins je Ligaebene (€/Saison) */
  LEAGUE_BASE: { 1: 6_000_000, 2: 1_600_000, 3: 430_000, 4: 120_000 } as Record<number, number>,
  /** Standort je Einwohnerklasse (A > 500.000 … E < 40.000) */
  CITY: { A: 1.35, B: 1.15, C: 1.0, D: 0.87, E: 0.76 } as Record<'A' | 'B' | 'C' | 'D' | 'E', number>,
  /** Spreizung der Standorte: 1 = wie CITY, 0 = alle gleich, 1,5 = stärker. Spanne 0–2 (Wunsch Matthias: leicht änderbar) */
  SPREAD: 1,
  /** Vereinstyp (Tradition höher, Entscheidung Matthias) */
  TYPE: { tradition: 1.12, corporate: 1.08, patron: 1.0, development: 0.92, promoted: 0.88 } as Record<'tradition' | 'corporate' | 'patron' | 'development' | 'promoted', number>,
  /** Fanbasis: Faktor = 1 + (Fanbasis − 50) × FANS (Fanbasis 0–100) */
  FANS: 0.005,
  /** Erfolg der letzten Saisons (neueste zuerst), Gewicht je Saison; Faktor = 1 + (Ø-Platzierung relativ − 0,5) × SUCCESS */
  SUCCESS_WEIGHTS: [0.5, 0.3, 0.2],
  SUCCESS: 0.35,
  /**
   * Anzeige nur qualitativ (Entscheidung Matthias 30.11.2026: Marktwert nicht offen zeigen):
   * Stufe nach Marktwert ÷ Ligabasis, Untergrenzen von „sehr hoch“ bis „niedrig“ (darunter „sehr niedrig“).
   */
  RATING: [1.45, 1.2, 1.0, 0.85, 0.7],
  /** Ein Faktor gilt als Stärke/Schwäche ab dieser Abweichung von 1 */
  FACTOR_NEUTRAL: 0.04,
  /** Fanbasis: zusätzlich je Punkt gewichteter Fan-Loyalität über/unter 50 */
  FANS_LOYALTY: 0.003,
  /** Ruf nach Zwangsabstieg/Insolvenz: neue Angebote × STAIN für STAIN_SEASONS Saisons */
  STAIN: 0.7, STAIN_SEASONS: 2,
};

/**
 * Geldgeber je Vereinstyp (D3, backers.ts). Anteile am Etat der Saison.
 * Mäzen „spürbar“ (Entscheidung Matthias): fester Zuschuss 10–15 %, Bitte einmal je Saison, Ausstieg unter Stimmung 20.
 */
export const BACKER = {
  /** Mäzen: jährlicher Zuschuss = Durchschnittsetat der Liga × GRANT × (0,75 + Stimmung/200), Stimmung 0–100 (Start 60) */
  PATRON_GRANT: 0.11,
  /** Mäzen um Geld bitten: Betrag, Grundchance, Stimmungskosten bei Ja / Nein */
  PATRON_ASK: 0.07, PATRON_ASK_CHANCE: 0.35, PATRON_ASK_COST: 12, PATRON_ASK_REFUSE: 6,
  /** Mäzen-Stimmung: je Saison nach Ziel (±), Rückkehr zur Mitte, Ausstieg darunter */
  PATRON_MOOD_GOAL: 10, PATRON_MOOD_DRIFT: 0.2, PATRON_QUIT_BELOW: 20, PATRON_START: 60,
  /** Konzernzuschuss: Betrag, Chance (sinkt mit geringem Vertrauen), Vertrauenskosten */
  CORP_GRANT: 0.08, CORP_CHANCE: 0.8, CORP_TRUST_COST: 8,
  /** Spendenaufruf (Traditionsverein, nur im Minus): € je Fanbasis-Punkt × Loyalität der treuen Fans / 50 × Etatfaktor der Liga */
  DONATION_PER_FAN: 1800, DONATION_MOOD: -3,
  /** Toleranter Vorstand (Ausbildung, Aufsteiger): Vertrauensverlust durch Schulden × */
  TOLERANT: 0.5,
};

/** Etat aus erwarteten Einnahmen (economy.ts beginSeasonFinances) */
export const BUDGET_PLAN = {
  /** Zielergebnis als Anteil der erwarteten Einnahmen (Etat = Einnahmen × (1 − Ziel)). Spanne 0–0,05 */
  TARGET: 0.01,
  /** Verwaltung & Betrieb mindestens dieser Anteil am Etat (sonst: Etat − Gehälter − Halle − Reisen). Spanne 0,08–0,18 */
  ADMIN_SHARE: 0.12,
  /** Gehaltsrahmen (Spieler, Nebenleistungen, Staff) = Etat − Verwaltung − Halle − Reisen, aber höchstens dieser Anteil am Etat */
  SALARY_MAX_SHARE: 0.72,
  /** Freie Sponsorenflächen zu Saisonbeginn: erwarteter Anteil des Marktwerts, der noch hereinkommt */
  FREE_SLOT_EXPECT: 0.5,
};
