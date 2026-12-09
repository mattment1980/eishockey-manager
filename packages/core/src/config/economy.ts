/**
 * Stellschrauben: Wirtschaft (Grundwerte).
 * Genutzt in: economy.ts.
 * Prüfen nach Änderung: pnpm check:params economy (zusätzlich: pnpm simlab --welten 3 --saisons 4 --spiele wuerfel).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const E = {
  MEDIA_PER_CLUB: 240_000,
  ARENA_PER_SEAT: 1.6,
  /** Hallenmiete je Liga (Anteil von ARENA_PER_SEAT): tiefere Ligen spielen in städtischen Hallen mit vergünstigter Eismiete (30.11.2026; Halle+Spieltag lag in der Oberliga bei 25 % des Aufwands, real ≈ 13 %). Spanne 0,4–1 */
  ARENA_LEAGUE: { 1: 1, 2: 0.85, 3: 0.6, 4: 0.5 } as Record<number, number>,
  /**
   * W-14 (02.12.2026): Miete je Platz steigt mit der Hallengröße (große Arenen gehören Betreibergesellschaften).
   * Faktor = (Plätze / ARENA_SIZE_REF) ^ ARENA_SIZE_EXP, mindestens 1 (kleinere Hallen wie vorher); 0 = aus. Spanne 0–0,6
   */
  ARENA_SIZE_REF: 6_000,
  ARENA_SIZE_EXP: 0.45,
  /** Reisen: nur noch Rückfallwert ohne Verein; seit S-02b echte Entfernung je Paarung (config/business.ts TRAVEL) */
  TRAVEL_PER_GAME: 5_500,
  /** Erwarteter Zusatzerlös (Playoffs, Zuschauerschwankung), um den die Sponsoren niedriger geplant werden */
  EXPECTED_PLAYOFF_SHARE: 150_000,
};

/**
 * Kostenposten der Vereine (costs.ts, Entscheidung Matthias 30.11.2026: kein Restposten „Verwaltung“, jeder Posten mit echtem Treiber;
 * Vorbild: reale GuV eines DEL2-Vereins, Projekt `kostenstruktur.md`). Mit der Liga skalieren nur Lizenz/Verband/Schiedsrichter und Reisen (Entfernung).
 */
/**
 * M-06 Aufsteiger (Matthias 02.12.2026): Sponsoren und Medien wachsen nach einem Aufstieg stufenweise in die neue Liga hinein.
 * Anteil des Sprungs (neue minus alte Liga) im 1., 2. … Jahr nach dem Aufstieg; danach voll. [] = sofort voll (vorher).
 * Wirkt auf Ligabasis des Marktwerts (Sponsoren) und Medieneinnahmen. Prüfen: Langzeit-Test „Aufsteiger hält die Klasse“ (Ziel 40–60 %).
 */
export const PROMOTION = {
  /** 35 / 70 % (Langzeit-Varianten 02.12.2026: 50/75 → Liga 1 hält 70 %, 35/70 → 63 %, vorher 81 %) */
  PHASE: [0.35, 0.7] as number[],
};

export const COSTS = {
  /** Sozialabgaben & Versicherung (Berufsgenossenschaft, Unfall, Invalidität) auf Gehälter Spieler und Staff. Real DEL2 ≈ 0,32. Spanne 0,15–0,35 */
  SOCIAL: 0.25,
  /** Nachwuchs je Saison: Anteil am Umsatz der Vorsaison (P-06, vorher am Etat) × Vereinstyp (30.11.2026, vorher 6.500 € je Fanbasis-Punkt – traf kleine Vereine mit 16 % des Aufwands). Spanne 0,04–0,1 */
  YOUTH_SHARE: 0.07,
  /** Mindestbetrag der Jugendarbeit als Anteil am Kostenziel (P-06): darunter keine neuen Talente im Sommer. Spanne 0,4–0,8 */
  YOUTH_MIN: 0.6,
  /** Talentsperre (P-06) an: unter dem Mindestbetrag bzw. bei Konto im Minus kein neuer Jahrgang. Aus = alle Vereine bekommen Talente (Labor-Gegenprobe, Matthias 07.12.2026) */
  YOUTH_GATE: true,
  /**
   * KI-Vereine zahlen mindestens den Nachwuchs-Richtwert (Anteil am Umsatz × Typ × Investitionsstufe) wie vor S-02b – außer bei Konto im Minus (P-06).
   * S-02b wollte ihn abschaffen; Langzeit-Test 03.12.2026 (3 Welten × 10 Saisons): ohne ihn fließt das Geld in Gehälter, Personalanteil Liga 1
   * 66 % statt 59 %, Sanierungsfälle 6,0 statt 4,0 je Sommer. Mit Ligaumlage, Lizenzauflagen und Überschuss in die Akademie (3 × 10, 04.12.2026):
   * an 4,3 Sanierungsfälle / 2,3 Insolvenzen, aus 5,7 / 2,7, Personalanteil Liga 1 58 % statt 65 % → vorerst an, Entscheidung Matthias offen
   */
  AI_YOUTH_FLOOR: true,
  YOUTH_PROFILE: { tradition: 1.05, corporate: 0.95, patron: 0.85, development: 1.4, promoted: 0.75 } as Record<'tradition' | 'corporate' | 'patron' | 'development' | 'promoted', number>,
  /**
   * Spieltagsbetrieb je Heimspiel (Eis, Energie, Sanitäter, Einlass): Grundbetrag + je Zuschauer; Derby/Playoffs × HIGH_RISK.
   * S-02b (03.12.2026): 2,5 → 1,5 je Zuschauer – Security ist jetzt eigener Posten (config/business.ts SECURITY.PER_FAN 1,0)
   */
  GAMEDAY_BASE: 1_000, GAMEDAY_PER_FAN: 1.5, HIGH_RISK: 1.25,
  /** Ticketing-Gebühren des Online-Anbieters auf Ticketeinnahmen. S-02b (Matthias 03.12.2026): 0,035 → 0,02. Spanne 0,015–0,04 */
  TICKET_FEE: 0.02,
  /** Ausrüstung je Kaderspieler und Saison: Grundbetrag + Anteil des Gehalts (Profis verbrauchen mehr Material als Halbprofis); Stufe und Ausrüster-Anteil in config/business.ts EQUIPMENT */
  EQUIP_PER_PLAYER: 2_500, EQUIP_SALARY_SHARE: 0.025,
  /** Medizin & Reha je verletztem Spieler und Monat; guter Physio spart bis zu PHYSIO_SAVE (Wert 20) */
  MEDICAL_PER_INJURED: 2_500, PHYSIO_SAVE: 0.3,
  /**
   * Liga-Lizenzgebühr (Lizenz, Verband, Liga) je Saison – feste Beträge je Ligaebene; Schiedsrichter je Heimspiel.
   * P-06 (Matthias 07.12.2026): die frühere Ligaumlage (2 / 1 / 0,5 % der Einnahmen) ist hier als fester Betrag enthalten
   * (Ø-Einnahmen je Liga bei Weltstart × Satz: +250.000 / +40.000 / +10.000). Spanne je Liga ×0,5–1,5
   */
  LICENSE: { 1: 550_000, 2: 120_000, 3: 40_000 } as Record<number, number>,
  REFEREE: { 1: 6_000, 2: 2_800, 3: 1_200 } as Record<number, number>,
  /* Geschäftsstelle und Marketing: seit S-02b vier Abteilungen mit eigenen Kostentreibern (config/business.ts) */
};

/**
 * Investitionen in Nachwuchs und Marketing (Entscheidung Matthias 30.11.2026: KI-Vereine mit Überschuss investieren; Mensch wählt selbst).
 * Kosten: Faktor auf COSTS.YOUTH_* bzw. COSTS.MARKETING_SHARE. Wirkung: Nachwuchs → Qualität (intern) und Größe des Jahrgangs;
 * Marketing → Loyalität aller Fansegmente je Saison (wirkt über die Fanbasis auf Zuschauer und Ansehen bei Sponsoren).
 */
export const INVEST = {
  COST: { low: 0.65, normal: 1, high: 2 } as Record<'low' | 'normal' | 'high', number>,
  YOUTH_QUALITY: { low: -4, normal: 0, high: 5 } as Record<'low' | 'normal' | 'high', number>,
  YOUTH_SIZE: { low: -1, normal: 0, high: 1 } as Record<'low' | 'normal' | 'high', number>,
  MARKETING_LOYALTY: { low: -1.5, normal: 0, high: 2 } as Record<'low' | 'normal' | 'high', number>,
  /** W-14 (02.12.2026, Idee Matthias): Marketing wirkt auch auf die Fanbasis (Punkte je Saisonwechsel). Spanne 0–1,5 */
  MARKETING_FANBASE: { low: -0.6, normal: 0, high: 0.6 } as Record<'low' | 'normal' | 'high', number>,
  /** W-14: Marketing kostet in großen Städten mehr (Faktor auf die Marketingkosten je Einwohnerklasse) */
  MARKETING_CITY: { A: 1.6, B: 1.3, C: 1.0, D: 0.85, E: 0.75 } as Record<'A' | 'B' | 'C' | 'D' | 'E', number>,
  /** KI: „hoch“, wenn der Gehaltsrahmen zu weniger als AI_HIGH_BELOW genutzt würde (Überschuss), „niedrig“ bei Konto im Minus */
  AI_HIGH_BELOW: 0.95,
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
 * der neuen Saison · 4 Saisonbilanz im Minus und Ausblick auf die neue Saison mit den bestehenden Verträgen ebenfalls im Minus
 * (P-06, nextSeasonOutlook) → Sanierungsauflage (restructuring.ts): Gehälter bis zum Saisonwechsel
 * unter das Ziel senken (kostenlose Vertragsauflösungen), sonst Zwangsabstieg bzw. in der untersten Profiliga Insolvenz (Entscheidung Matthias 30.11.2026).
 * Prüfen: pnpm check:params economy (zusätzlich pnpm simlab --welten 3 --saisons 4 --spiele wuerfel).
 */
export const DEBT = {
  /** Überziehungszinsen pro Jahr (monatlich anteilig auf den negativen Kontostand). Spanne 0,04–0,15 */
  INTEREST_YEAR: 0.08,
  /** Vertrauen je Monat mit negativem Konto bzw. unter der Kreditlinie */
  TRUST_NEGATIVE: 2,
  TRUST_BELOW_LINE: 4,
  /** Kreditlinie als Anteil am Umsatz der Vorsaison (P-06) je Vereinstyp; darunter Transfersperre. Spanne 0,03–0,2 */
  CREDIT_LINE: { corporate: 0.06, patron: 0.12, tradition: 0.1, development: 0.08, promoted: 0.08 } as Record<'corporate' | 'patron' | 'tradition' | 'development' | 'promoted', number>,
  /**
   * Tilgungsrate: Anteil der Schulden (Kontostand im Minus), um den der Etat der neuen Saison sinkt. P-08 (Matthias 07.12.2026): Tilgung in Raten
   * über etwa drei Saisons statt des ganzen Fehlbetrags auf einmal (der Rahmen fiel sonst unter die laufenden Verträge). Vorher 1. Spanne 0,25–1
   */
  CARRY_SHARE: 0.34,
  /** Etat sinkt höchstens um diesen Anteil am Umsatz der Vorsaison (P-06) */
  CARRY_MAX: 0.25,
  /** Sanierungsziel: Gehälter der neuen Saison um (Minus in % des Umsatzes der Vorsaison × Faktor) unter den Gehaltsrahmen, mindestens/höchstens */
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
  /** Kein Aufrüsten (Upgrade-Transfers), wenn die Hochrechnung unter diesem Anteil am Umsatz liegt (P-06) */
  UPGRADE_MIN_OUTLOOK: 0.02,
  /** Ein einzelner Vertrag darf höchstens diesen Anteil am Gehaltsrahmen kosten. Spanne 0,08–0,2 */
  MAX_CONTRACT_SHARE: 0.12,
  /** Freier Gehaltsrahmen macht gute Spieler attraktiver: Gehalt zählt bei der Auswahl nur × 1/(1 + ROOM_VALUE × Anteil frei) */
  ROOM_VALUE: 3,
  /** Aufrüsten: zusätzliche Spieler je UPGRADE_STEP freiem Rahmen über UPGRADE_FROM_ROOM, höchstens */
  UPGRADES_MAX: 5, UPGRADE_STEP: 0.05,
  /**
   * Aufrüsten ab so viel freiem Rahmen; neuer Spieler mindestens so viel besser (intern) als der schwächste der Position.
   * 0,04 (30.11.2026, vorher 0,1 und nur in der Kaderplanung): KI-Vereine ließen ≈ 10 % des Rahmens liegen (Ergebnisse +4 bis +9 %).
   * Jetzt auch während der Saison (nur Vereinslose) und beim Saisonwechsel. Spanne 0,02–0,1
   */
  UPGRADE_FROM_ROOM: 0.04, UPGRADE_MARGIN: 10,
  /** Aufrüsten nur bis zu dieser Kadergröße (Liga-Höchstgrenze maxRoster gilt zusätzlich). Spanne 25–28 */
  ROSTER_CAP: 27,
  /**
   * Notbremse während der Saison (W-10, 01.12.2026, Idee Matthias): Hochrechnung des Kontostands unter −CUT_FROM × Umsatz (P-06) →
   * KI löst je Monat bis zu CUT_MAX Verträge auf (schlechtestes Preis-Leistungs-Verhältnis zuerst). Abfindung = RELEASE_FEE × Restkosten.
   * Mindestbesetzung CUT_KEEP bleibt. Nur September bis Februar. Spanne CUT_FROM 0,02–0,1, RELEASE_FEE 0,3–0,8
   */
  CUT_FROM: 0.04, CUT_MAX: 2, RELEASE_FEE: 0.5, CUT_KEEP: { F: 13, D: 8, G: 2 },
  /** P-08 (Matthias 07.12.2026): Saisonbeginn – höchstens so viele Auflösungen je Verein, bis die Gehälter in den neuen Rahmen passen (data/transition.ts shedToFrame). Spanne 2–10 */
  SHED_MAX: 6,
  /**
   * Reserve (P-08, Matthias 07.12.2026): Polster als Anteil am Umsatz der Vorsaison je Vereinstyp. Aufschläge auf den Marktpreis,
   * Aufrüsten und der Nachwuchs-Mindestbetrag nur aus Geld über der Reserve (Hochrechnung des Kontostands zum Saisonende). Spanne 0–0,3
   */
  RESERVE: { corporate: 0.1, patron: 0.1, tradition: 0.1, development: 0.1, promoted: 0.1 } as Record<'corporate' | 'patron' | 'tradition' | 'development' | 'promoted', number>,
  /**
   * Sanierung während der Saison (P-08): Hochrechnung zum Saisonende unter −RESCUE_FROM × Umsatz → einmal je Saison Notprogramm im Betrieb
   * (Geschäftsstelle wie im Minus) und Bitte um Gehaltsverzicht: jeder Spieler verzichtet bis Saisonende auf WAIVER_SHARE seines Gehalts,
   * wenn er zustimmt (Chance WAIVER_BASE + Moral/Treue); Zustimmung kostet WAIVER_MORALE, Ablehnung nichts. Spanne WAIVER_SHARE 0,05–0,25
   */
  RESCUE_FROM: 0.02, WAIVER_SHARE: 0.15, WAIVER_BASE: 0.45, WAIVER_MORALE: 4,
  /**
   * Angebot darf den freien Rahmen um diesen Anteil überschreiten (vorher fest 0,1). In Ligen mit Aufstieg 0 (S-18:
   * Aufstiegslizenz nur bis 5 % über dem Rahmen – KI-Vereine überzogen im Mittel um 0–4 %, ein Viertel um mehr als 5 %).
   */
  OVERBID: 0.1, OVERBID_PROMOTION: 0,
  /**
   * Tausch bei vollem Kader (W-13, 01.12.2026): ab SWAP_FROM_ROOM freiem Rahmen darf die KI SWAP_EXTRA Spieler über ROSTER_CAP
   * verpflichten und löst danach den Schwächsten der Positionsgruppe gegen Abfindung (RELEASE_FEE) auf. Vorher blieb in Liga 1
   * ≈ 8 % des Rahmens liegen (Kader voll), der Preis-Index stieg. Spanne SWAP_FROM_ROOM 0,03–0,15
   */
  SWAP_FROM_ROOM: 0.06, SWAP_EXTRA: 1,
};

/** Saisonkalkulation (budget.ts): Annahmen mit je fünf Stufen */
export const CALC = {
  /** Zuschauer-Annahme: Faktor auf die erwarteten Zuschauer je Heimspiel */
  ATTENDANCE: { veryCautious: 0.85, cautious: 0.93, realistic: 1, optimistic: 1.06, veryOptimistic: 1.12 },
  /** Playoff-Annahme: erwartete zusätzliche Heimspiele (je Serie gut 2,5) */
  /** gemessen (Wirtschaft D3+): im Schnitt ≈ 7 Heimspiele nach der Hauptrunde je Verein (Pre-Playoffs, Playoffs, Playdowns) – Werte ≈ 80 % davon */
  PLAYOFFS: { none: 0, prePlayoffs: 3.5, quarterfinal: 5, semifinal: 7.5, final: 10 },
  /** zusätzlich bei „keine Playoffs“, wenn die Liga Playdowns spielt (nur dort gibt es für die Schwächsten Heimspiele nach der Hauptrunde) */
  PLAYDOWNS: 2.5,
  /**
   * P-08 (Matthias 07.12.2026): Wahrscheinlichkeit, das Saisonziel nach der Hauptrunde tatsächlich zu erreichen – die Planung der Playoff-
   * Heimspiele (Etat und Hochrechnung der KI) rechnet nur diesen Anteil ein. Diagnose: Liga 3 plante 287 T€ Playoff-Einnahmen und erzielte 157 T€,
   * Vereine im unteren Drittel planten 195 T€ und erzielten 49 T€. Spanne je Ziel 0,3–1
   * P-08 (07.12.2026) aus der Diagnose 4×12 geeicht: Ist ÷ Plan je Ziel (Titel 0,66, Halbfinale 0,76, Viertelfinale 0,66, Pre-Playoffs ≈ 1) – Plan = erwartete Heimspiele nach Kaderrang
   */
  PLAYOFF_REACH: { title: 0.63, semifinal: 0.68, quarterfinal: 0.53, prePlayoffs: 0.45, survival: 1 } as Record<string, number>,
  /**
   * Ein Heimspiel nach der Hauptrunde bringt so viel Ticket- und Catering-Umsatz wie dieser Faktor × ein normales Heimspiel
   * (gemessen 1,64–1,85 mit dem früheren Skript `playoff-check`; heute `pnpm simlab verein plan`, W-07 30.11.2026; vorher geplant: nur Tickets × 1,15, ohne Catering und Zusatzkosten). Spanne 1,3–2
   */
  PLAYOFF_GAME: 1.4,
  /** Prämien-Annahme: Faktor auf die erwarteten Punkteprämien */
  BONUS: { veryLow: 0.5, low: 0.75, normal: 1, high: 1.3, veryHigh: 1.6 },
  /** Transferreserve als Anteil am Etat */
  RESERVE: { none: 0, small: 0.025, medium: 0.05, large: 0.1, veryLarge: 0.15 },
  /**
   * Etatplanung näher an die Wirklichkeit (S-02b, Matthias 03.12.2026): Ticket- und Catering-Einnahmen lagen jedes Jahr über dem Plan
   * (Liga 1 ≈ +10 %, Liga 2/3 ≈ +5 %) – Faktor auf die Erwartung in der Etatplanung (nicht in der Anzeige der Saisonkalkulation).
   * Geldfluss-Test: in Liga 2/3 führte schon +3 % zu mehr Vereinen tief im Minus → nur Liga 1. Spanne 1–1,15
   */
  // K-13 1e: neutral – die Zuschauerplanung lernt aus der Vorsaison (`ClubStadium.planUplift`)
  PLAN_TICKETS: { 1: 1, 2: 1, 3: 1 } as Record<number, number>,
  /** Erwartete Sponsorenboni und Angebote für freie Flächen während der Saison (Anteil am Grundbetrag; gemessen 15–40 %). Spanne 0–0,25 */
  SPONSOR_EXTRA: 0.15,
  /**
   * P-09 F3 (O-29): Sponsorenboni nach Saisonziel – gemessen 09.12.2026 (2 Welten × 6 Saisons, Ist ÷ Plan je Ziel: Klassenerhalt 0,96,
   * Pre-Playoffs 1,00, Viertelfinale 1,04, Halbfinale 1,09, Titel 1,12). Spanne je Wert ±0,05
   */
  SPONSOR_EXTRA_BY_GOAL: { survival: 0.1, prePlayoffs: 0.15, quarterfinal: 0.19, semifinal: 0.25, title: 0.29 } as Record<string, number>,
  /** Vorschlag der Playoff-Annahme nach Saisonziel des Vorstands */
  PLAYOFFS_BY_GOAL: { title: 'semifinal', semifinal: 'quarterfinal', quarterfinal: 'quarterfinal', prePlayoffs: 'prePlayoffs', survival: 'none' } as const,
  /** Erwartete Scorerpunkte je Spiel (Prämien-Schätzung) nach Positionsgruppe */
  PPG: { F: 0.5, D: 0.3, G: 0 },
};

/**
 * Marktwert eines Vereins (marketValue.ts) = Ligabasis × Standort × Vereinstyp × Fanbasis × Erfolg × Image.
 * Grundlage aller Sponsorenangebote (≈ Sponsoring-Potenzial pro Saison) – Entscheidung Matthias 30.11.2026: Einnahmen bestimmen den Etat.
 * Prüfen: pnpm simlab --welten 3 --saisons 4 --spiele wuerfel und pnpm simlab verein plan.
 */
export const MARKET_VALUE = {
  /** Sponsoring-Potenzial eines durchschnittlichen Vereins je Ligaebene (€/Saison) */
  LEAGUE_BASE: { 1: 4_400_000, 2: 1_600_000, 3: 520_000, 4: 120_000 } as Record<number, number>,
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
  /**
   * Mäzen mit eigenem Vermögen (P-06, Matthias 07.12.2026): Stufe je Verein fest (Anteil der Vereine je Stufe), daraus in € je Einheit
   * Etatfaktor der Liga (Liga 1 = 2,6, Liga 2 = 1, Liga 3 = 0,45): fester Zuschuss je Saison (GRANT × (0,75 + Stimmung/200)) und
   * Obergrenze aller Bitten in zwölf Monaten (CAP). Bis FREE × Obergrenze × (0,5 + Stimmung/100) je Bitte gibt er ohne großen Ärger.
   * Ø Zuschuss wie zuvor (11 % des Ligaschnitts). Spanne GRANT ×0,5–2, CAP ×0,5–2
   */
  WEALTH: {
    millionaire: { label: 'Millionär', share: 0.4, GRANT: 300_000, CAP: 180_000 },
    multimillionaire: { label: 'Multimillionär', share: 0.4, GRANT: 500_000, CAP: 350_000 },
    billionaire: { label: 'Milliardär', share: 0.2, GRANT: 900_000, CAP: 800_000 },
  },
  /** Bitte an den Mäzen: Anteil der Obergrenze ohne großen Ärger; Stimmungskosten innerhalb (Grund + je Anteil an der Schwelle), Ablehnung darüber */
  PATRON_FREE: 0.5, PATRON_ASK_BASE: 3, PATRON_ASK_COST: 9, PATRON_ASK_REFUSE: 15,
  /** Mäzen-Stimmung: je Saison nach Ziel (±), Rückkehr zur Mitte, Ausstieg darunter */
  PATRON_MOOD_GOAL: 10, PATRON_MOOD_DRIFT: 0.2, PATRON_QUIT_BELOW: 20, PATRON_START: 60,
  /** Konzernzuschuss: Betrag als Anteil am Umsatz der Vorsaison (P-06), Chance (sinkt mit geringem Vertrauen), Vertrauenskosten.
   *  K-13 1c (B-08, Matthias 08.12.2026): 8 → 15 Vertrauen, × CORP_REPEAT, wenn schon in der Vorsaison beantragt – kein fester Jahresbonus mehr */
  CORP_GRANT: 0.08, CORP_CHANCE: 0.8, CORP_TRUST_COST: 15, CORP_REPEAT: 2,
  /** Spendenaufruf (Traditionsverein, nur im Minus): € je Fanbasis-Punkt × Loyalität der treuen Fans / 50 × Etatfaktor der Liga */
  DONATION_PER_FAN: 1800, DONATION_MOOD: -3,
  /** Toleranter Vorstand (Ausbildung, Aufsteiger): Vertrauensverlust durch Schulden × */
  TOLERANT: 0.5,
};

/** Etat aus erwarteten Einnahmen (economy.ts beginSeasonFinances) */
export const BUDGET_PLAN = {
  /** Zielergebnis als Anteil der erwarteten Einnahmen (Etat = Einnahmen × (1 − Ziel)). Spanne 0–0,05; W-10 (01.12.2026) 0,01 → 0 (Puffer und Notbremse heben den Schnitt) */
  TARGET: 0,
  /** Verwaltung & Betrieb mindestens dieser Anteil am Etat (sonst: Etat − Gehälter − Halle − Reisen). Spanne 0,08–0,18 */
  ADMIN_SHARE: 0.12,
  /** Gehaltsrahmen (Spieler, Nebenleistungen, Staff) = Etat − Verwaltung − Halle − Reisen, aber höchstens dieser Anteil am Etat */
  SALARY_MAX_SHARE: 0.72,
  /** Freie Sponsorenflächen zu Saisonbeginn: erwarteter Anteil des Marktwerts, der noch hereinkommt. S-02b geprüft: 0,7 erhöht die Fälle tief im Minus in Liga 2/3 – bleibt 0,5 */
  FREE_SLOT_EXPECT: 0.5,
  /**
   * Überschuss in den Folge-Etat (W-07, Entscheidung Matthias 30.11.2026) – Gegenstück zur Etatkürzung nach einem Minus:
   * vom Kontostand über SURPLUS_RESERVE × erwartete Einnahmen fließt SURPLUS_SHARE in den Etat der neuen Saison.
   * Gilt ab der zweiten Saison für alle Vereine. Spanne SHARE 0–1, RESERVE 0–0,2
   * P-08 (Matthias 07.12.2026): SHARE 0,5 → 0 – die Regel hat wegen eines Fehlers im Saisonwechsel nie gewirkt (die gute Wirtschaft in Liga 1/2
   * lief ohne sie); nach der Fehlerbehebung vorerst aus, ob wir sie wollen, entscheiden wir getrennt
   */
  SURPLUS_SHARE: 0, SURPLUS_RESERVE: 0.05,
  /**
   * Vorsicht bei Playoff-Einnahmen (W-07): Der Etat rechnet nur diesen Anteil der erwarteten Playoff-Einnahmen ein – wer früh ausscheidet,
   * rutscht nicht gleich ins Minus; was mehr hereinkommt, fließt über SURPLUS_* im Folgejahr in den Etat. Spanne 0,4–1
   */
  // K-13 1e (K-14 E9): neutral – die Erreichens-Chance ist geeicht (CALC.PLAYOFF_REACH), Vorsicht gehört künftig in den Stresstest
  PLAYOFF_CAUTION: 1,
  /**
   * Puffer bei dünner Kasse (W-10, 01.12.2026): Kontostand unter RESERVE_FROM × erwartete Einnahmen → Zielergebnis RESERVE_TARGET statt TARGET.
   * Ergebnisse streuen je Saison stark (10 %-Wert ≈ −12 % der Einnahmen); wer kein Polster hat, plant vorsichtiger. Spanne FROM 0–0,2, TARGET 0,02–0,08
   */
  RESERVE_FROM: 0.1, RESERVE_TARGET: 0.03,
};
