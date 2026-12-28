/**
 * Stellschrauben: Kondition und Frische (P-25, Konzept `docs/p25-fitness-belastung.md`).
 * Kondition (0–100) = Höchstniveau über Wochen, Frische (0–100 %) = Erholung über Tage; Fitness der Engine = Kondition × Frische / 100.
 * Genutzt in: base/playerState.ts (Grundniveau, Startwerte), training/ (Tempo, Ziel – ab Schritt 2).
 * Alle Werte sind Startwerte für den Messlauf (Bauanleitung Abschnitt 11). Prüfen nach Änderung: pnpm check:params load.
 */
export const LOAD = {
  /**
   * Grundniveau der Kondition ohne Training aus der Ausdauer (Anzeige 1–20): BASE_MIN bei Ausdauer 1, BASE_MIN + BASE_SPAN bei
   * Ausdauer 20, dazwischen linear. Hohe Ausdauer = höheres Niveau bei gleichem Training. Spanne BASE_MIN 45–65, BASE_SPAN 10–30 (P-25 F12)
   */
  BASE_MIN: 55,
  BASE_SPAN: 20,
  /** Grundniveau der Kondition für Torhüter, für alle gleich (ihre Ausdauer ist ein Füllwert); Spanne 55–75 (P-25 F27 b) */
  BASE_GOALIE: 65,
  /** Untergrenze der Kondition; Spanne 20–50 (P-25 Schritt 1) */
  COND_MIN: 30,
  /**
   * Startwerte neuer Spieler: Kondition = Grundniveau + START_ABOVE_BASE ± START_SPREAD (Stand eines Spielers im normalen
   * Trainingsbetrieb, Halten ≈ +10), Frische zwischen START_FRESH_MIN und 100 %. Spanne START_ABOVE_BASE 0–20, START_SPREAD 0–5,
   * START_FRESH_MIN 80–100 (P-25 Schritt 1)
   */
  START_ABOVE_BASE: 10,
  START_SPREAD: 2,
  START_FRESH_MIN: 95,
  /** Roter Bereich der Frische: darunter heißt ein Spieler „erschöpft“; Spanne 70–85 (P-25 F34 b) */
  FRESH_RED: 78,

  /**
   * Kondition läuft täglich zum Ziel: K += Tempo × (Ziel − K). Tempo nach Athletiktrainer (Wert 1 → 20, linear; ohne Trainer wie
   * Wert 1; der Kraftraum verstärkt): Aufbau COND_UP, Abbau COND_DOWN (guter Trainer baut schneller auf und hält die Reserve länger).
   * Mitte 0,05 = halber Weg nach 2 Wochen, 0,033 = nach 3 Wochen. Spanne 0,01–0,1 (P-25 F13, F33)
   */
  COND_UP: [0.035, 0.065] as [number, number],
  COND_DOWN: [0.045, 0.02] as [number, number],
  /** Tempo ohne Verein (Vereinslose): Aufbau / Abbau; Spanne 0,01–0,1 (P-25 F13) */
  COND_UP_FREE: 0.05, COND_DOWN_FREE: 0.033,
  /**
   * Ziel der Kondition = Grundniveau + Punkte der Woche, höchstens + TARGET_CAP. Punkte je Einheit nach Intensität
   * (harte Einheiten zählen überproportional) und je vollem Spiel der letzten 7 Tage. Spanne je Wert 0–10, TARGET_CAP 10–30 (P-25 F22)
   */
  POINTS: { hard: 7, medium: 2, light: 0.5, recovery: 0 } as Record<'hard' | 'medium' | 'light' | 'recovery', number>,
  GAME_POINTS: 2,
  TARGET_CAP: 20,
  /** Eiszeit (Minuten), ab der ein Einsatz als volles Spiel zählt: Stürmer, Verteidiger (Schnitt eines aufgestellten Spielers), Torhüter; Spanne 10–30 bzw. 60 (P-25 F22) */
  GAME_FULL_F: 16, GAME_FULL_D: 20, GAME_FULL_G: 60,
  /** Einheit mit Schwerpunkt Athletik: Punkte × Faktor; Spanne 1–2 (P-25 F8) */
  ATHLETICS: 1.5,
  /** Einzeltraining „Kondition“: Zuschlag auf das eigene Ziel (innerhalb TARGET_CAP); Spanne 0–15 (P-25 F13) */
  INDIVIDUAL: 8,
  /** Urlaub: Ziel = Grundniveau + VACATION_MAX × Professionalität / 200 (Profis trainieren privat); Spanne 0–15 (P-25 F13) */
  VACATION_MAX: 8,
  /** Verletzt oder angeschlagen ohne Einsatz und ohne Aufbau: Ziel = Grundniveau − Wert; Spanne 0–20 (P-25 F13) */
  INJURED_BELOW: 10,
  /** Aufbau mit Physio oder Spezialklinik: Ziel = Grundniveau + Wert (Niveau „Halten“), mit dem Aufbau-Tempo des Vereins; Spanne 0–20 (P-25 F13) */
  REHAB_ABOVE: 10,

  /**
   * Frische: Erholung je Tag als Anteil des Rückstands auf 100 % (vor Kondition, Physio, Wochenbelastung); Spanne 0,1–0,3.
   * 0,23 nach dem Rauchtest (eine Liga, eine Saison): 2 Spiele je Woche ≈ 91 %, 3 Spiele ≈ 86 %, Vielspieler ≈ 84 %, Fitness ≈ 69;
   * darunter bremst der Co-Trainer zu oft (0,20: jede sechste Woche). (P-25 F14)
   */
  FRESH_RECOVER: 0.23,
  /** Kondition statt Ausdauer: Erholung × RECOVER_K, Verbrauch (Spiel und Training) × DRAIN_K, linear über K_BAND (Kondition), außerhalb begrenzt; Spanne Faktoren 0,5–1,5 (P-25 F14) */
  K_BAND: [55, 95] as [number, number],
  RECOVER_K: [0.75, 1.25] as [number, number],
  DRAIN_K: [1.1, 0.9] as [number, number],
  /** Physio: Faktor auf die Erholung bei Wert 1 / 20 (linear, Wert 10 ≈ 1), unbesetzt NONE; der Medizinbereich verstärkt; Spanne 0,7–1,3 (P-25 F27 a) */
  PHYSIO: { NONE: 0.8, MIN: 0.85, MAX: 1.15 },

  /**
   * Bremse des Co-Trainers: Liegt die mittlere Frische der aufgestellten Spieler unter dem Wert, setzt er die Woche eine Phase
   * sanfter (Aufbau → Halten, Halten → Zuspitzen); sichtbar und vom Manager zurücknehmbar. Spanne 70–90 (P-25 F29)
   */
  BRAKE: { build: 78, hold: 80 } as Partial<Record<'build' | 'hold' | 'peak' | 'recover', number>>,
  /**
   * Rotation: Vorgabe der Teamregel (Frische in %) – unter `dose` Kandidat für „dosiert“, unter `rest` für „Pause“; einstellbar
   * zwischen ROTATION_MIN und ROTATION_MAX. Die Schwellen benennen nur Kandidaten. (P-25 F16)
   */
  ROTATION: { dose: 84, rest: 78 },
  ROTATION_MIN: 70, ROTATION_MAX: 95,
  /**
   * Stärkeprüfung der Rotation: Der Co-Trainer schont einen Kandidaten nur, wenn der Ersatz (Pause) bzw. der Tauschpartner eine Reihe
   * tiefer (dosiert) nach seiner Schätzung höchstens so viele Stärkepunkte (Anzeige 1–20) schwächer ist als der Müde heute.
   * Größer = er rotiert öfter; Spanne 0–1,5 (P-25 F35)
   */
  ROTATION_GAP: 0.3,
  /**
   * KI: Jedes so vielte Hauptrundenspiel beginnt der Ersatztorhüter, unabhängig von der Frische; 0 = nie. Mit Pausen und Ausfällen spielt der Erste
   * in Liga 1 rund 68 % der Spiele (DEL 2024/25: 65 %, je Verein 48–87 %). Spanne 3–10 (A-136)
   */
  BACKUP_EVERY: 4 as number,
  /** Saisonplan: Ab diesem Wert (1–20) legt der Co-Trainer die Phasen nach dem echten Spielplan (spielfreie Wochen = Aufbau), darunter nach Schablone; Spanne 1–20 (P-25 F6) */
  PLAN_GOOD_FROM: 10,
  /** Saisonplan: so viele Wochen vor den Playoffs beginnt das Zuspitzen; Spanne 1–4 (P-25 F6) */
  PEAK_WEEKS: 2,
  /** Saisonplan: so viele Wochen vor dem ersten Saisonspiel gilt „Aufbau“ (Vorbereitung); Spanne 4–10 (P-25 F6) */
  PREP_WEEKS: 8,
  /**
   * Leistungsdiagnostik: Preis je Saison in Euro für Stufe 1 / 2 / 3 (fest, monatlich anteilig gebucht). Mit ihr plant der Co-Trainer
   * nach der Vorausschau der Frische über so viele Wochen wie die Stufe – Bremse und Rotation greifen früher. Spanne je Preis 0–300 000 (P-25 F17, F34 b)
   */
  DIAGNOSTICS_COST: [25000, 60000, 120000],
  /**
   * Kurz-Trainingslager in der Saison: Preis je Tag bei 4 Mio. € Umsatz, sonst nach Größe des Vereins (`moneyScale`, A-90), Dauer MIN–MAX Tage, höchstens PER_SEASON je Saison, nur in einer Pause
   * von mindestens FREE_DAYS spielfreien Tagen in Folge. Stärke = Stärke des Sommerlagers nach Dauer × Tage / 7. (P-25 F25, F34)
   */
  SHORT_CAMP: { COST_PER_DAY: 10000, MIN_DAYS: 2, MAX_DAYS: 4, PER_SEASON: 2, FREE_DAYS: 4 },
  /** Ereignisse: Beträge der Wirkung „fitness“ treffen die Frische × Faktor (die Frische wirkt nur mit dem Anteil der Kondition auf die Fitness); Spanne 1–1,6 (P-25 F14) */
  EVENT_FRESH: 1.35,

  /** Höhentraining: Der Deckel des Ziels steigt um diesen Wert bei einer vollen Lagerwoche (anteilig nach Lagertagen); Spanne 0–10 (P-25 Schritt 5, Matthias 15.12.2026) */
  ALTITUDE_CAP: 5,
  /**
   * KI: Geld für Belastungssteuerung aus dem Etat, vor der Saison nach Saisonziel – Stufe der Leistungsdiagnostik und Zahl der
   * Kurz-Trainingslager (je AI_CAMP_DAYS Tage). Bezahlt wird nur, was über der Untergrenze des Kontokorridors Platz hat, und nur
   * ohne Eskalation. (P-25 F18)
   */
  // Diagnostik: KI kauft sie nicht (Matthias 16.12.2026) – im Messlauf ohne Wirkung auf Fitness, roten Bereich und Verletzte,
  // weil die Bremse bei normaler Belastung fast nie greift; Spanne je Ziel 0–3. Vorher 3 / 3 / 2 / 1 / 0.
  AI_DIAGNOSTICS: { title: 0, semifinal: 0, quarterfinal: 0, prePlayoffs: 0, survival: 0 } as Record<string, number>,
  AI_CAMPS: { title: 2, semifinal: 2, quarterfinal: 1, prePlayoffs: 0, survival: 0 } as Record<string, number>,
  AI_CAMP_DAYS: 4,
  /** KI bucht „Regeneration“ statt „Teambuilding“, wenn die erwartete Frische vor dem nächsten Spiel unter diesem Wert liegt oder die Playoffs anstehen; Spanne 80–95 */
  AI_CAMP_REGEN_BELOW: 88,
  /** KI: Spezialklinik nur für Spieler unter den besten … Feldspielern des Kaders (Stammspieler) bzw. den ersten Torhüter; aus dem Topf der Vereinsführung */
  AI_CLINIC_TOP: 10,
  /** Rückstand in der Kondition: Aufgestellte Spieler, die um mehr als diesen Wert unter dem Schnitt der Aufgestellten liegen, bekommen bei der KI Einzeltraining „Kondition“; beim Manager kommt die Meldung „Kondition im Keller“; Spanne 5–20 (P-25 F18) */
  BEHIND_GAP: 10,

};

/**
 * Intensitäten des Co-Trainers je Belastungsphase nach Zahl der Spiele in der Woche (0, 1, 2, ab 3). „Halten“ ist die Tabelle
 * `COACH_INTENSITIES` (config/training.ts). Aufbau: viel hart; Zuspitzen: wenig Umfang; Erholen: fast nur Regeneration. (P-25 F6)
 */
type I = 'hard' | 'medium' | 'light' | 'recovery';
export const PHASE_INTENSITIES: Record<'build' | 'peak' | 'recover', Record<number, I[]>> = {
  build: { 0: ['hard', 'hard', 'hard'], 1: ['hard', 'hard', 'medium'], 2: ['hard', 'hard', 'recovery'], 3: ['hard', 'medium', 'recovery'] },
  // Zuspitzen bei zwei Spielen: locker / Regeneration / Regeneration – mit einer mittleren Einheit brachte die Phase kaum Frische (Rauchtest 15.12.2026)
  peak: { 0: ['medium', 'light', 'light'], 1: ['medium', 'light', 'recovery'], 2: ['light', 'recovery', 'recovery'], 3: ['light', 'recovery', 'recovery'] },
  recover: { 0: ['light', 'recovery', 'recovery'], 1: ['recovery', 'recovery', 'recovery'], 2: ['recovery', 'recovery', 'recovery'], 3: ['recovery', 'recovery', 'recovery'] },
};

/**
 * Kurz-Trainingslager: Wirkung je Art bei Stärke 1 (Aufbau wie `CAMP_VALUES` des Sommers, ohne Preis je Woche) – Reihenchemie,
 * Eingespieltheit, Frische (Punkte), Moral, Verletzungschance. Höhentraining zählt dazu über die Punkte der Einheiten für die Kondition
 * (`TRAIN.CAMP_HARD`). Startwerte aus dem Sommerlager, „Regeneration“ neu. (P-25 F25)
 */
export const SHORT_CAMP_VALUES: Record<'alps' | 'team' | 'regen', { chem: number; fam: number; fitness: number; morale: number; injury: number }> = {
  alps: { chem: 0.08, fam: 0.12, fitness: -4, morale: -0.5, injury: 0.35 },
  team: { chem: 0.3, fam: 0.04, fitness: -1, morale: 3, injury: 0 },
  regen: { chem: 0.05, fam: 0, fitness: 12, morale: 1, injury: 0 },
};
