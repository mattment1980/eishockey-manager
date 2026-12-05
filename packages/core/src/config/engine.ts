/**
 * Kalibrierungs-Parameter der Match-Engine.
 * Alle „Stellschrauben“ an einem Ort – werden per Massensimulation (sim-cli calibrate) justiert.
 * Prüfen nach Änderung: pnpm check:params engine (+ pnpm sim calibrate 10, Ergebnis in docs/kalibrierung.md).
 * Logit-Einheiten: +0,4 verschiebt z. B. 50 % → ca. 60 %.
 */
export const C = {
  /** Wirkung eines Unterschieds von 20 internen Punkten (= 2 Anzeigepunkte) in Logit (Zweikämpfe).
   *  Spanne 0,05–0,2; M-05 (01.12.2026) 0,15 → 0,06: +1 Stärkepunkt 70 → ≈ 61 % Siege (Ziel 60–63 %), +3 Punkte 93 → ≈ 80 %. */
  K: 0.06,
  /** Wirkung Schütze vs. Torhüter auf die Torwahrscheinlichkeit. Spanne 0,05–0,2; M-05: 0,15 → 0,06 */
  /** Block 1c: Torformel getrennt – K_SHOOTER auf Schütze − Torhüter (vorher K_SHOT 0,06), K_GOALIE auf Torhüter − Schnitt beider Torhüter
   *  des Spiels (ligaunabhängig: in schwächeren Ligen sind beide Seiten schwächer).
   *  Schärfere Phasen-Duelle (K_DUEL) heben die Stärkewirkung – ausgeglichen über den Schützen, der Torhüter bleibt wichtig (O-08) */
  K_SHOOTER: 0.03,
  K_GOALIE: 0.06,
  /** Tagesform je Team (Standardabweichung, Logit). Balancing B-6 (05.12.2026, Wunsch Matthias: mehr Überraschungen) 0,08 → 0,11:
   *  Siegchance bei +1 Stärke L1 63,6 → 62,9 %; 0,14 hebt die Kantersiege wieder (L3 8,3 %). Spanne 0–0,2 */
  DAY_FORM_SD: 0.11,
  /** Anteil der Tagesform, der auf Puckbesitz-Duelle wirkt (Rest wirkt auf den Abschluss) */
  DAY_FORM_POSSESSION: 0.35,
  /** Tagesform des Torhüters (Standardabweichung, Logit) */
  GOALIE_FORM_SD: 0.1,
  /**
   * Torhüterwechsel durch den Trainer (M-02, Matthias 01.12.2026): nach so vielen Gegentoren des Starters kommt der Backup –
   * einmal je Spiel, für KI und Manager gleich (zusätzlich zur Coaching-Regel „Torhüterwechsel“).
   * Bis Minute AUTO_PULL_EARLY_UNTIL schon ab AUTO_PULL_GA_EARLY, danach bis AUTO_PULL_LATE_UNTIL ab AUTO_PULL_GA_LATE; später kein Wechsel mehr.
   */
  AUTO_PULL_GA_EARLY: 5,
  AUTO_PULL_EARLY_UNTIL: 40,
  AUTO_PULL_GA_LATE: 6,
  AUTO_PULL_LATE_UNTIL: 50,

  // --- Personelle Überlegenheit (je zusätzlichem Feldspieler) ---
  ADV_BREAKOUT: 0.5,
  ADV_ENTRY: 0.45,
  ADV_TURNOVER: 0.5,
  ADV_SHOT_RATE: 0.45,
  ADV_QUALITY: 0.68,
  /** Mehr Raum im 3-gegen-3 (Schussrate und -qualität) */
  OT_OPEN_ICE: 1.3,

  /** Spielstandseffekt: Zuschlag/Abschlag auf die Schussrate im 3. Drittel */
  /** K-06 (05.12.2026) 0,3 → 0,4 mit SCORE_EFFECT_LEAD 0,55: Ein-Tor-Spiele L1/L2/L3 36/39/36 → 39/41/38 %, 3+ Tore Unterschied 44/42/46 → 40/38/42 % */
  SCORE_EFFECT_TRAIL: 0.4,
  /** B-6 (05.12.2026) 0,2 → 0,35: Ein-Tor-Spiele L1 39,0 → 41,8 %, 3+ Tore Unterschied 40,9 → 38,8 % (Spiel-Labor, 8.000 Spiele) */
  SCORE_EFFECT_LEAD: 0.55,
  /** Kantersieg (M-07): ab 4 Toren Vorsprung (2. und 3. Drittel) Abschlag auf die Schussrate des Führenden bzw. des Zurückliegenden.
   *  0 = keine Wirkung. Spanne 0–0,6; M-07 (02.12.2026) 0 → 0,3 / 0,15: 10+ Tore L1/L3 10,3 → 8,5 / 9,3 %, Tore/Spiel alle Ligen im Ziel */
  /** B-6 (05.12.2026) 0,3 / 0,15 → 0,5 / 0,3: zusammen mit MISS_BASE 10+ Tore L2/L3 −0,7 / −0,4 Punkte */
  BLOWOUT_LEAD: 0.5,
  BLOWOUT_TRAIL: 0.3,
  /** Bezug für Disziplin (Strafen), Ausdauer (Ermüdung) und Abpraller-Kontrolle des Torhüters: 0 = fester Wert 100
   *  (starke Ligen: weniger Strafen, weniger Ermüdung), 1 = Durchschnitt beider Kader im Spiel (ligaunabhängig). Spanne 0–1 */
  DISCIPLINE_REL: 0,
  STAMINA_REL: 0,
  REBOUND_REL: 0,

  /** Heimvorteil auf alle Duelle (Standard, wenn keine Zuschauer übergeben werden, z. B. CLI-Kalibrierung) */
  HOME: 0.04,
  /** Heimvorteil aus den Zuschauern (M12a): Grundwert + Menge (Auslastung 0–1) + Art (Stimmung 0–1) */
  HOME_BASE: 0.010,
  HOME_CROWD: 0.02,  // 0,025 → 0,02 (M-02, 01.12.2026: weniger Tagesform-Zufall → Heimvorteil wirkte stärker, Heimsiege 58 %)
  HOME_ATMOS: 0.017,

  // --- Zeitbedarf je Phase (Sekunden) ---
  T_FACEOFF: [1, 3],
  T_BREAKOUT: [4, 8],
  T_NEUTRAL: [3, 6],
  T_OFFENSE: [4, 8],

  // --- Breakout ---
  BREAKOUT_BASE: 0.75,
  /** Aufteilung bei misslungenem Breakout */
  BREAKOUT_FAIL: { chip: 0.47, turnover: 0.38, icing: 0.15 },

  // --- Neutrale Zone ---
  ENTRY_CONTROLLED_BASE: 0.55,
  DUMP_RECOVER_BASE: -0.55,

  // --- Angriffszone ---
  SHOT_PER_ACTION: 0.32,
  TURNOVER_BASE: 0.22,
  STOPPAGE_PER_ACTION: 0.035,

  // --- Schüsse: Torwahrscheinlichkeit bei Schuss aufs Tor (vor Skill-Effekt) ---
  // M-02 (01.12.2026): alle Grundwerte × 0,96 (Tore/Spiel Liga 1 ≈ 5,8, Liga 2 ≈ 6,2 wie DEL/DEL2)
  Q_SLOT: 0.12,
  Q_CIRCLE: 0.0557,
  Q_POINT: 0.026,
  Q_REBOUND: 0.23,
  Q_RUSH_BONUS: 0.04,
  Q_TURNOVER_BONUS: 0.05,
  BLOCK: { slot: 0.12, circle: 0.24, point: 0.38, rebound: 0.05 },
  /** Grundquote Fehlschüsse; 0,30 → 0,31 (Balancing Tore 02.12.2026, mit MISS_REL); B-6 (05.12.2026) 0,31 → 0,33:
   *  Paket mit SCORE_EFFECT_LEAD, BLOWOUT_*, DAY_FORM_SD: Tore L1/L2/L3 6,14/5,98/6,11 → 5,85/5,71/5,80, 10+ Tore 10,6/9,0/10,4 → 8,4/7,0/7,7 %.
   *  0,34 drückt Liga 2 unter das Torziel (5,7). K-06 (05.12.2026) 0,33 → 0,32 nach dem Taktik-Umbau: Tore L1/L2/L3 5,59/5,74/6,36 */
  MISS_BASE: 0.32,
  /** Wirkung der Schussgenauigkeit auf Fehlschüsse (je 50 Punkte über dem Bezug weniger Fehlschüsse). Spanne 0,05–0,2;
   *  0,14 → 0,10 (02.12.2026: mit Bezug Gegnerabwehr sonst zu viele Kantersiege und zu viel Stärkewirkung) */
  MISS_ACC: 0.1,
  /** Bezug der Schussgenauigkeit: 0 = fester Wert 100 (bessere Ligen treffen öfter das Tor → mehr Tore), 1 = Abwehr des Gegners
   *  (Schussblocken/Stellungsspiel; ligaunabhängig). Spanne 0–1; 0 → 1 (02.12.2026: Liga 1 hatte 9 % mehr Tore als Liga 2,
   *  Langzeit-Test Tore/Spiel L1/L2/L3 6,36/5,91/5,49 → 6,08/5,84/6,11) */
  MISS_REL: 1,
  REBOUND_BASE: 0.2,
  FREEZE: 0.55,

  // --- Strafen ---
  PENALTY_PER_DUEL: 0.015,
  PENALTY_LENGTH: 120,

  // --- Wechsel & Ermüdung ---
  SHIFT_F: 45,
  SHIFT_D: 50,
  ON_THE_FLY_CHANCE: 0.35,
  DRAIN: 0.85,
  RECOVER: 0.34,
  /** Leistungsfaktor bei Frische 0 (bei 100 = 1,0) */
  FATIGUE_FLOOR: 0.8,

  // --- Matchups (Erfolgsquote, ein Teil kommt aus der Trainerqualität) ---
  MATCHUP_HOME: 0.85,
  MATCHUP_AWAY: 0.45,
  MATCHUP_ON_THE_FLY: 0.3,

  // --- Taktik-Gleichgewicht (jede Spielweise hat Vor- und Nachteile) ---
  /** Forechecking: Erschwernis für den Spielaufbau des Gegners (Logit) */
  FORECHECK_BREAKOUT: { '1-2-2': 0, '2-1-2': 0.25, leftWingLock: -0.15, '1-3-1': -0.3 },
  INTENSITY_BREAKOUT: { passive: -0.25, normal: 0, aggressive: 0.15 },
  /** Körperspiel: Vorteil in Zweikämpfen um die Scheibe (Dump-in, freie Scheibe, Abpraller), Logit */
  PHYS_BATTLE: { fair: -0.1, normal: 0, hard: 0.2 },
  /** Tempo: Schussrate in der Angriffszone und Logit-Zuschlag auf eigene Scheibenverluste */
  TEMPO_SHOT: { high: 1.12, normal: 1, slow: 0.88 },
  TEMPO_TURNOVER: { high: 0.25, normal: 0, slow: -0.2 },
  /** Konterchance des Gegners nach sauberem Aufbau gegen aggressives Forechecking (Zuschlag) */
  AGGRESSIVE_RUSH_AGAINST: 0.12,
  /** Defensive Systeme verengen die Mitte: Anteil Slot-Schüsse des Gegners (Faktor) */
  FORECHECK_SLOT_AGAINST: { '1-2-2': 1, '2-1-2': 1, leftWingLock: 0.78, '1-3-1': 0.72 },
  /** Passives Forechecking: Konterchance des Gegners (Faktor) */
  PASSIVE_RUSH_AGAINST: 0.5,
  /** Konterchance nach sauberem Aufbau mit Steilpass (stretch) bzw. sonst */
  STRETCH_RUSH: 0.28,
  BASE_RUSH: 0.08,

  // --- Leeres Tor ---
  /** Chance auf einen Schuss aufs leere Tor nach erfolgreicher Befreiung */
  EMPTY_NET_ATTEMPT: 0.35,

  // --- Penaltyschießen ---
  SHOOTOUT_BASE: 0.33,
  SHOOTOUT_ROUNDS: 5,
  // Chemie & Charakter (M6b)
  /** Verschiebung der Tagesform je Punkt Teamklima über/unter 60 */
  CLIMATE_FORM: 0.002,
  /** Maximaler Effekt der Reihenchemie (±) */
  CHEM_EFFECT: 0.03,
  /** Wirkung je Punkt Form bzw. Moral über/unter 50 (Anteil an der Leistung) */
  FORM_EFFECT: 0.001,
  MORALE_EFFECT: 1 / 1500,
  /** Deckel für Form + Moral + Traits + Chemie (±) */
  CHARACTER_CAP: 0.08,
  // Fitness & Eingespieltheit
  /** Leistungsverlust je Prozentpunkt Fitness unter 100 (außerhalb des Charakter-Deckels); 0,003 → 0,0055 (M-01: bei 82 ≈ −10 %) */
  FITNESS_EFFECT: 0.0055,
  /** Maximaler Effekt der Taktik-Eingespieltheit des Teams (±) */
  FAMILIARITY_EFFECT: 0.025,
  /** Spieler auf fremder Position (Faktor auf die Leistung, siehe positionFit in ratings.ts) */
  POS_FIT_SIDE: 0.97,
  POS_FIT_C_TO_W: 0.96,
  POS_FIT_W_TO_C: 0.92,
  POS_FIT_CROSS: 0.85,

  // --- Block 1c (05.12.2026): Taktik muss zum Kader passen – Paarungen statt Zuschläge (Konzept im Projekt `taktik-konzept.md`) ---
  /** Schärfe der Phasen-Duelle (Aufbau, Einstieg, Zweikampf, Angriffsdrittel): Logit je 20 Punkte Unterschied der beteiligten
   *  Fähigkeiten. Vorher galt `K` (0,06) – Tempo, Technik, Kraft wirkten kaum. Spanne 0,06–0,4 */
  K_DUEL: 0.07,
  /** Beherrschung je Einstellung (0–100): unter MASTERY_FULL wirkt die eigene Wahl nur anteilig (bei MASTERY_LOW halb) und kostet
   *  zusätzlich MASTERY_PEN Logit in der Phase (linear von MASTERY_FULL bis 35); ab MASTERY_BONUS bis 100 bis zu +MASTERY_TOP Wirkung */
  MASTERY_LOW: 50,
  MASTERY_FULL: 65,
  MASTERY_BONUS: 80,
  MASTERY_TOP: 0.1,
  MASTERY_PEN: 0.08,
  /** Perfekt eingespielte Abwehrsysteme (forecheck, gap, defensiveZone) machen weniger Fehler: Logit zugunsten der Abwehr in Aufbau-,
   *  Einstiegs- und Angriffsdrittel-Duellen, linear von MASTERY_BONUS (0) bis 100 (voll). Wunsch Matthias 05.12.2026 (Außenseiter mit perfekter Trap). Spanne 0–0,5 */
  MASTERY_EDGE: 0.07,
  /** Beherrschung, wenn die Spieleingabe keine Eingespieltheit mitbringt (Testspiele ohne Verein) */
  MASTERY_NO_DATA: 75,

  // Aufbau (breakout) gegen Forechecking-System und -Intensität des Gegners (Logit, + hilft dem Aufbauenden)
  BO_BASE: { short: 0, d2d: 0, boards: 0.3, stretch: -0.15, carry: 0 },
  BO_VS_FC: {
    short: { '1-2-2': 0, '2-1-2': -0.1, leftWingLock: 0.05, '1-3-1': 0.05 },
    d2d: { '1-2-2': 0, '2-1-2': 0.2, leftWingLock: -0.2, '1-3-1': -0.25 },
    boards: { '1-2-2': 0, '2-1-2': 0.1, leftWingLock: -0.15, '1-3-1': -0.2 },
    stretch: { '1-2-2': 0, '2-1-2': 0.15, leftWingLock: -0.15, '1-3-1': -0.2 },
    carry: { '1-2-2': 0, '2-1-2': -0.05, leftWingLock: -0.2, '1-3-1': -0.25 },
  },
  BO_VS_INT: {
    short: { passive: 0.1, normal: 0, aggressive: -0.1 },
    d2d: { passive: 0, normal: 0, aggressive: 0.05 },
    boards: { passive: -0.05, normal: 0, aggressive: 0.15 },
    stretch: { passive: -0.15, normal: 0, aggressive: 0.15 },
    carry: { passive: 0.15, normal: 0, aggressive: -0.1 },
  },
  /** Fähigkeiten, die den jeweiligen Aufbau tragen (boards: Flügel, sonst Verteidiger + Center) */
  BO_W: {
    short: { passing: 0.6, hockeyIQ: 0.4 },
    d2d: { passing: 0.5, agility: 0.5 },
    boards: { strength: 0.6, workRate: 0.4 },
    stretch: { passing: 0.7, hockeyIQ: 0.3 },
    carry: { skating: 0.5, puckHandling: 0.5 },
  },
  /** Steilpass: Konter gelingt eher, wenn die Stürmer schneller sind als die gegnerischen Verteidiger (Faktor 0–2 auf die Konterchance) */
  STRETCH_SPEED: 1,

  // Einstieg ins Angriffsdrittel
  /** Trap (Neutralzonen-Falle) gegen kontrollierte Einstiege: Logit zugunsten der Abwehr; die Stürmer der Trap helfen mit */
  ENTRY_TRAP: { '1-2-2': 0, '2-1-2': -0.1, leftWingLock: 0.55, '1-3-1': 0.7 },
  /** Kontrolliert erzwingen (entry: controlled) kostet gegen jede Abwehr etwas (Logit zugunsten der Abwehr) – „auto“ wählt situativ */
  ENTRY_CTRL_COST: 0.15,
  ENTRY_GAP: { tight: 0.3, medium: 0, loose: -0.3 },
  /** Fähigkeiten der Abwehr gegen kontrollierte Einstiege (Trap: Verteidiger + Stürmer) */
  W_TRAP: { anticipation: 0.5, agility: 0.5 },
  /** Fähigkeiten im Einstieg ohne Trap: Stürmer mit Scheibe gegen Verteidiger; Forechecking gegen den Aufbau (Block 1c: auf 2–3 entscheidende Fähigkeiten zugespitzt) */
  W_CARRY: { skating: 0.5, puckHandling: 0.5 },
  W_GAP: { defPositioning: 0.5, skating: 0.3, stickChecking: 0.2 },
  W_FORECHECK: { workRate: 0.45, skating: 0.35, bodyChecking: 0.2 },
  /** Verteidiger, der einen Aufbau über die Bande stoppt (K-07) */
  W_BOARDS_D: { strength: 0.6, bodyChecking: 0.4 },
  /** Wer Pässe abfängt (Passweg-Verteidiger) und wer den Passempfänger deckt (K-07) */
  W_LANE: { anticipation: 0.5, stickChecking: 0.5 },
  W_RECEIVE: { agility: 0.5, puckHandling: 0.5 },
  W_COVER: { defPositioning: 0.6, skating: 0.4 },
  /** Konterchance des Gegners nach misslungenem kontrolliertem Einstieg (vorher 0,2) */
  ENTRY_FAIL_RUSH: 0.5,
  /** Dump & Chase gegen Trap bzw. engen Abstand (Logit zugunsten des Angreifers): Scheibe landet hinter der Abwehr */
  DUMP_VS_FC: { '1-2-2': 0, '2-1-2': 0, leftWingLock: 0.1, '1-3-1': 0.1 },
  DUMP_VS_GAP: { tight: 0.05, medium: 0, loose: -0.15 },
  W_DUMP_F: { skating: 0.5, strength: 0.5 },
  W_DUMP_D: { skating: 0.5, strength: 0.5 },
  /** Schussrate in der ersten Aktion nach zurückerobertem Dump (vorher 0,6) */
  DUMP_FIRST_SHOT: 0.75,

  // Angriffsdrittel (offensiveZone) gegen Abwehrform (defensiveZone)
  OZ_RATE: { cycle: 0.9, point: 1.25, slot: 1.0, netFront: 1.0 },
  /** Logit auf Scheibenverluste des Angreifers (+ = mehr Verluste) */
  OZ_TURN: {
    cycle: { zone: 0.05, man: -0.15, swarm: 0.15 },
    point: { zone: 0.05, man: 0.05, swarm: 0 },
    slot: { zone: 0.05, man: 0.1, swarm: 0.12 },
    netFront: { zone: 0, man: 0.15, swarm: 0.1 },
  },
  /** Faktor auf die Schussqualität */
  OZ_Q: {
    cycle: { zone: 1, man: 1.05, swarm: 0.95 },
    point: { zone: 1, man: 1.03, swarm: 1.1 },
    slot: { zone: 1.02, man: 1, swarm: 0.95 },
    netFront: { zone: 1.03, man: 0.92, swarm: 0.97 },
  },
  /** Fähigkeiten des Angreifers je Spielweise (netFront: nur Stürmer) und der Abwehr je Form */
  OZ_W: {
    cycle: { strength: 0.5, puckHandling: 0.5 },
    point: { passing: 0.5, hockeyIQ: 0.5 },
    slot: { passing: 0.5, agility: 0.5 },
    netFront: { strength: 0.6, bodyChecking: 0.4 },
  },
  DZ_W: {
    zone: { defPositioning: 0.6, stickChecking: 0.4 },
    man: { strength: 0.5, skating: 0.5 },
    swarm: { defPositioning: 0.5, shotBlocking: 0.5 },
  },
  /** netFront: Kraftduell Stürmer gegen Verteidiger vor dem Tor (± Anteil Schussqualität) und Strafen-Gewicht des Angreifers je Aktion */
  NF_Q: 0.12,

  // Abwehrarbeit (K-06, Matthias 05.12.2026): starke Defensivspieler verhindern Chancen und machen sie schlechter.
  /** Schärfe der Abwehr-Duelle im Angriffsdrittel (Logit je 20 Punkte Abwehr gegen Angreifer, Gruppen OZ_W/DZ_W) */
  K_DEF: 0.25,
  /** Weniger Abschlüsse: Faktor auf die Schussrate 1 − DEF_SHOT × Vorteil (Vorteil −1…+1). Spanne 0–1 */
  DEF_SHOT: 0.3,
  /** Schlechtere Positionen: Anteil Slot-Schüsse × exp(−DEF_SLOT × Vorteil). Spanne 0–1 */
  DEF_SLOT: 0.4,
  /** Bedrängnis beim Schuss: Abwehr auf dem Eis (Verteidiger doppelt) gegen den Schützen, Faktor 1 − DEF_PRESS × Vorteil auf die Qualität */
  DEF_PRESS: 0.15,
  W_PRESS: { defPositioning: 0.4, stickChecking: 0.35, strength: 0.25 },
  W_ESCAPE: { puckHandling: 0.4, agility: 0.35, composure: 0.25 },
  /** Schusskraft: Schüsse von der blauen Linie werden mit mehr Wucht gefährlicher (Qualität × 1 + POINT_POWER × (Schusskraft − Schnitt des Spiels) / 100) */
  POINT_POWER: 0.6,
  // K-07 Einzelduelle (05.12.2026): der Spieler, der die Situation trägt, gegen seinen zuständigen Gegenspieler
  /** Anteil der Mitspieler am Duellwert (Rest: der Spieler selbst). 0 = reines Einzelduell, 1 = alter Gruppen-Durchschnitt. Spanne 0–0,5 */
  SUPPORT: 0.25,
  /** Auswahl des Puckträgers nach Schlüsselfähigkeiten: Gewicht ∝ (Wert/100)^PICK_EXP. 0 = Zufall, höher = fast immer der Beste. Spanne 0–6 */
  PICK_EXP: 3,
  /** Führung: Führungsspieler auf dem Eis verhindern, dass eine klar zurückliegende Mannschaft aufgibt (Anteil von BLOWOUT_TRAIL, der je 20 Punkte
   *  Führung über dem Schnitt des Spiels wegfällt) */
  LEAD_RESIST: 0.5,
  /** Blocken: Faktor 1 + DEF_BLOCK × (Blockfähigkeit − Schnitt beider Mannschaften) / 100 (ligaunabhängig; vorher 0,7 + 0,6 × Fähigkeit/200) */
  DEF_BLOCK: 0.8,
  /** Passqualität: Spanne des Faktors 1 ± DEF_PASS (vorher 0,8–1,2) und Duellschärfe K_DUEL statt K */
  DEF_PASS: 0.3,
  NF_PENALTY: 0.3,
} as const;

/** Automatische Aufstellung durch den Co-Trainer (S-20, `autoMatchplan` und Ausfall-Ersatz in `lineup.ts`) */
export const LINEUP = {
  /** Fremde Position nur, wenn der Spieler dort (mit Positionsabzug) mindestens so viel besser ist als ein Spieler mit dieser Stammposition –
   *  in internen Punkten (10 = 1 Stärkepunkt der Anzeige). 20 = 2 Stärkepunkte (Matthias 01.12.2026); 0 = rein nach Stärke. Spanne 0–30 */
  OFF_POSITION_MARGIN: 20,
  /** Wie stark Fitness und Form/Moral in die Auswahl eingehen (Anteil an ihrer echten Wirkung im Spiel): 0 = nur Stärke, 1 = volle Wirkung.
   *  0,5 = leicht (Matthias 01.12.2026). Spanne 0–1 */
  CONDITION_WEIGHT: 0.5,
} as const;

