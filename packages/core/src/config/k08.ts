/**
 * Stellschrauben der Spiel-Engine K-08 (Zweikämpfe, Offensivpunkte, Spieluhr).
 * Stand: Feineinstellung Lauf m10 (Freigabe Matthias 06.12.2026), übernommen aus dem Prototyp `prototyp/k08/oz3.py`.
 * Skala der Werte wie im Spiel (0–200, 1 Anzeigepunkt = 10). Ein Duell: r = K·(Angreifer − Verteidiger)/20 + N(0,1) − Risiko + Zuschläge.
 * Ausgang: r ≥ T_BIG klar gewonnen, r ≥ 0 gewonnen, r ≥ T_CLEAR verloren, darunter klar verloren (Konter).
 * Prüfen nach Änderung: pnpm check:params engine, danach pnpm simlab spiel liga1 und pnpm simlab eichen.
 * Doku: docs/engine-k08.md.
 */
export const K08 = {
  // ---------------------------------------------------------------- Duell
  /** Duellschärfe: Wirkung von 20 Wertpunkten Unterschied in Standardabweichungen des Zufalls. Spanne 0,02–0,08; m10 0,03 (Stärkewirkung p1 64–66 %) */
  /**
   * P-22 T-9 (Matthias 13.12.2026, Variante A): 0,030 → 0,028. Welt-Lauf T-8 (8 × 3): Top 4 gegen Bottom 4 Liga 1 −2,7 Punkte,
   * Siegchance +1 Stärkepunkt −0,3 bis −1,3, Liga 2 −0,11 Tore. Das frühere Gegenargument (Saisonbeginn) entfällt seit T-8, weil die
   * Form für Starke und Schwache gleich ist.
   */
  K: 0.028,
  /**
   * Schwellen des Duells: klar gewonnen / verloren (Scheibe weg) / klar verloren (Konter). Spannen 0,8–1,2 / −1,2 … −0,7 / −2 … −1,4.
   * `T_CLEAR` **Heikel:** wirkt schief (×0,75 → +1,8 bis +2,3 Tore und +20–25 Punkte 10+-Spiele; ×1,25 → nur −1,0 bis −1,5); `THR` und `TSCALE` verstärken sich; −0,01 bei `THR` ≈ +0,11 Tore und +1 Punkt 10+-Spiele. Nur in kleinen Schritten, immer mit `simlab` über alle drei Ligen (T-12 B15).
   */
  T_BIG: 1.0, T_LOSE: -0.9, T_CLEAR: -1.7,
  /** Punkte bei klar gewonnenem Duell ×BIG_MULT (1,2–2) */
  BIG_MULT: 1.5,
  /** Punkteverlust nach verlorenem Duell ohne Scheibenverlust (1–5) */
  LOSE_PTS: 3,
  /** Nach so vielen gewonnenen Abwehrduellen ist der Angriff vorbei (2–4) */
  MAX_DEF_WINS: 3,
  /** Höchstzahl Szenen je Angriff (8–16) */
  MAX_SCENES: 12,
  /** Mismatch: Anteil der Szenen mit Prüfung (0,1–0,4), Zusatzpunkte (1–5) */
  MISM_RATE: 0.25, MISM_PTS: 3,
  /** Rolle: Anteil der Szenen, die der beste Rollenspieler trägt (0,5–0,9); Fehlbesetzung bei schwacher Eingespieltheit (0–0,3) */
  ROLE_TOP: 0.75, MISFIT: 0.15,
  /**
   * Zusammenspiel (P-22: benannt für das Testprotokoll, Budget Chemie und Eingespieltheit ≈ 0,24 Stärkepunkte, Konzept 3).
   * Eingespieltheit der Taktik (0–100) wirkt über Fehlbesetzung (MISFIT), Mismatch (MISM_*), Risiko der Abwehrform und Falle;
   * die Chemie der Reihe in Pass-Szenen (CHEM_K). FAM_DEFAULT: Eingespieltheit, wenn für eine Taktik kein Wert vorliegt.
   */
  FAM_DEFAULT: 65,
  /** Fehlbesetzung = MISFIT × (1 − (Eingespieltheit − MISFIT_FAM_REF) / MISFIT_FAM_SPAN) × (1 − (Spielverständnis − MISFIT_IQ_REF) / MISFIT_IQ_SPAN); bei Eingespieltheit 100 und Spielverständnis 200 noch 0,045 (T-12 O-50: Untergrenze entfallen) */
  MISFIT_FAM_REF: 50, MISFIT_FAM_SPAN: 100, MISFIT_IQ_REF: 120, MISFIT_IQ_SPAN: 200,
  /** Mismatch: Eingespieltheit über MISM_FAM_REF zählt je Punkt wie ein Wertpunkt im Vergleich Angreifer gegen Verteidiger; Chance = Siegwahrscheinlichkeit × MISM_SHARE, also höchstens MISM_SHARE (T-12 O-50: Deckel MISM_CAP entfallen, griff nie) */
  MISM_FAM_REF: 75, MISM_SHARE: 0.5,
  /** Abwehrform: Risiko der Szenen × (Eingespieltheit − FAM_DZ_FROM) / FAM_DZ_SPAN, mindestens 0, ohne Obergrenze (Eingespieltheit 93 → 1,2; Taktikfuchs zählt voll; T-14 O-50) */
  FAM_DZ_FROM: 40, FAM_DZ_SPAN: 44,
  /** Falle: Wirkung × (Eingespieltheit des Forechecks − TRAP_FROM) / TRAP_SPAN, mindestens 0, ohne Obergrenze (T-14 O-50) */
  TRAP_FROM: 40, TRAP_SPAN: 44,
  /** Chemie der Reihe: Zuschlag CHEM_K × (Chemie − CHEM_REF) / CHEM_SPAN in Pass-Szenen (Chemie 0–100) */
  CHEM_REF: 50, CHEM_SPAN: 50,
  /** Aufschlag auf den Teil eines Werts über dem eigenen Schnitt (Spezialisten zählen mehr). Spanne 0–1 */
  EDGE: 0.5,

  // ---------------------------------------------------------------- Angriffsdrittel und Schuss
  /**
   * Faktor auf alle Schusschwellen (0,5–1); Schwellen je Taktik in K08_TACTIC bzw. THR_*. 0,7 → 0,68 mit der Bedrängnis (P-26 E15).
   * **Heikel:** wirkt schief (×0,75 → +1,8 bis +2,3 Tore und +20–25 Punkte 10+-Spiele; ×1,25 → nur −1,0 bis −1,5); `THR` und `TSCALE` verstärken sich; −0,01 bei `THR` ≈ +0,11 Tore und +1 Punkt 10+-Spiele. Nur in kleinen Schritten, immer mit `simlab` über alle drei Ligen (T-12 B15).
   */
  THR: 0.68,
  THR_point: 8.5, THR_slot: 12.0, THR_netFront: 10.5,
  /** Nach Block/Vorbei bleibt die Scheibe mit dieser Wahrscheinlichkeit im Drittel (0,4–0,7) */
  KEEP: 0.55,
  /** Startpunkte nach Abpraller (3–7) */
  KEEP_PTS: 5,
  /** Grundchance Abpraller nach Parade (0,05–0,2) */
  REBOUND: 0.12,
  /** Startpunkte eines Konters (4–8) */
  COUNTER_PTS: 6,
  /** Torchance: Grundwert + je Punkt über der Schwelle. 0,04–0,08 / 0,01–0,04 (Tore je Spiel ~6) */
  SHOT_BASE: 0.06, SHOT_DANGER: 0.022,
  /** Schütze gegen Torhüter (0,04–0,12; 0,07 → 0,049 als Ausgleich der Stärkekurve nach der Bedrängnis, P-26 E15); Torhüter gegen gegnerischen Torhüter (0 = aus) */
  K_G: 0.049, K_GG: 0.0,
  /** Grundchance Block (0,08–0,2) und Vorbei (0,25–0,45); Block von der blauen Linie bzw. gegen Swarm ×1,4 */
  BLOCK: 0.12, MISS: 0.37, BLOCK_POINT: 1.4, BLOCK_SWARM: 1.4,
  /** Schützenwahl: Exponent auf die Schusswerte (0,5–2); Passgeber schießt selbst (0–0,5); Egoist ×EGO */
  SHOOT_EXP3: 0.8, PASSER_SHOOT: 0.15, EGO: 1.3,
  /** Zielen auf die schwächere Torhüterseite (0–1) */
  AIM: 0.6,
  /** Zielen: Seite des Schusses (Fanghand) mit höchstens SIDE_MAX und mindestens SIDE_MIN Wahrscheinlichkeit – eine Wahl der Seite, kein Korridor des Ergebnisses (0–0,5 / 0,5–1) (T-12 B18) */
  SIDE_MIN: 0.2, SIDE_MAX: 0.8,
  /** Torhüter: Aussetzer-Chance (0–0,1) und Wirkung (Wertpunkte, 10–40); Ruhe-Bezug in Sekunden (Teiler, 120–480, größer 0, T-12 B13); Nerven im engen Spielende (0–4) */
  LAPSE: 0.06, LAPSE_PTS: 25, QUIET: 240, NERVE: 2.0,
  /** Abpraller wird festgehalten statt freigegeben (0,2–0,4) */
  FREEZE: 0.3,
  /** Verteidiger-Schüsse ×D_SHOT_Q (meist von weit, 0,5–1) */
  D_SHOT_Q: 0.75,
  /** Abpraller als direkter Nachschuss (sonst wirkt Abprallkontrolle nicht); Gefahr des Nachschusses; Zeit */
  RB_DIRECT: true, RB_OVER: 2.0, RB_XG: 1.0, T_REBOUND: 1.5,
  /** Statistik: Fehlschüsse zählen erst ab dieser Torchance als Schussversuch (reine Zählung, keine Wirkung aufs Spiel). 0 = alle.
   *  07.12.2026: 0,075 → Liga 1 je Team ≈ 55 Versuche, 12–13 vorbei (vorher 63 / 21) */
  COUNT_XG: 0.075,
  /** „Patzer“: Tor bei so niedriger Torchance (nur für Kommentar) */
  PATZER_XG: 0.04,
  /** Überzahl: Zuschlag im Duell je Mann mehr (0,05–0,2), bessere Schussqualität (1–1,3), 5-gegen-3 verstärkt */
  PP_ADV: 0.10, PP_Q: 1.1, PP_2X: 1.3,
  /** Vorlagen: Wahrscheinlichkeit erste/zweite Vorlage aus der sichtbaren Kette (AST_VIS) */
  AST1: 1.0, AST2: 1.0, AST_VIS: true,

  // ---------------------------------------------------------------- Spieluhr (Sekunden je Szene, ×TSCALE ×Tempo)
  /** TSCALE: Zeit je Spielzug ×TSCALE (0,7–1,1). Eichung im Spiel 07.12.2026: 0,8 → 0,9 (Welten mit Spielertypen, mehr hohes Tempo als im Prototyp): Tore L1/L2/L3 6,3/5,9/5,9, Bullys 58–62.
   * `TSCALE` **Heikel:** wirkt schief (×0,75 → +1,8 bis +2,3 Tore und +20–25 Punkte 10+-Spiele; ×1,25 → nur −1,0 bis −1,5); `THR` und `TSCALE` verstärken sich; −0,01 bei `THR` ≈ +0,11 Tore und +1 Punkt 10+-Spiele. Nur in kleinen Schritten, immer mit `simlab` über alle drei Ligen (T-12 B15). Muss größer 0 sein, sonst steht die Uhr (T-12 B13).
   */
  CLOCK: 3600, TSCALE: 1.0, // 0,9 → 1,0 (T-14 E2.23): Liga 1 Tore 6,76 → 5,96, Schüsse 31 → 28, Verlängerung 16 → 20 %
  T_FACEOFF: 3, T_BREAKOUT: 7, T_NEUTRAL: 5, T_LOOSE: 4,
  T_SCENE: { ecke: 5, kreisen: 4, linie: 2.5, slotpass: 1.5, quer: 1.5, torraum: 4 } as Record<string, number>,
  /** Jede Szene läuft mit eigener Zeit auf der Uhr (A-14) */
  SCENE_CLOCK: true,
  /** Zeitfaktor je Tempo der Taktik (×TSCALE). Spanne 0,6–1,5, größer 0, sonst steht die Uhr (T-12 B13) */
  TEMPO: { slow: 1.2, normal: 1.0, high: 0.85 } as Record<string, number>,
  /** Risiko-Zuschlag des Tempos in Pass-Szenen und im Aufbau */
  TEMPO_RISK: { slow: -0.05, normal: 0, high: 0.07 } as Record<string, number>,
  /**
   * Tempo gegen die Forecheck-Intensität des Gegners im Aufbau (Zuschlag aufs Risiko des Aufbauenden, + = schwerer): Wer langsam aufbaut,
   * wird vom aggressiven Forecheck bestraft; hohes Tempo überspielt ihn. Stein-Schere-Papier langsam > hoch > aggressiver Forecheck > langsam.
   * Spanne je Wert −0,4 bis +0,4 (T-14 E2.18, E2.21)
   */
  TEMPO_FC: { slow: { aggressive: 0.3 }, normal: {}, high: { aggressive: -0.3 } } as Record<string, Record<string, number>>,
  /**
   * Spielaufbau gegen die Forecheck-Intensität (Zuschlag aufs Risiko des Aufbauenden, + = schwerer), zusätzlich zu `FC_INT`: Ein passiver
   * Forecheck steht tief und macht die Passwege zu – er kontert den Steilpass. Spanne je Wert −0,3 bis +0,6 (T-14 E2.20)
   */
  BO_INT: { stretch: { passive: 0.45 } } as Record<string, Record<string, number>>,

  // ---------------------------------------------------------------- Aufbau, neutrale Zone, Einwurf
  /** Startpunkte im Angriffsdrittel nach Puckverlust im Aufbau / tief im Drittel / Konter / Einstieg / klarer Einstieg / Einwurf */
  BO_TURN_PTS: 3, BO_DEEP_PTS: 7, RUSH_PTS: 6, ENTRY_PTS: 2, ENTRY_BIG_PTS: 4, DUMP_PTS: 0,
  /** Falle je Forecheck-System (Zuschlag Abwehr in der neutralen Zone) */
  TRAP: { '1-2-2': 0, '2-1-2': -0.1, leftWingLock: 0.4, '1-3-1': 0.5 } as Record<string, number>,
  TRAP_DUMP: -1, // Dump and Chase kontert die Trap (leftWingLock, 1-3-1); T-14 E2.32, vorher −0,1
  FC_INT: { passive: -0.3, normal: 0, aggressive: 0.3 } as Record<string, number>,
  GAP: { tight: 0.2, medium: 0, loose: -0.2 } as Record<string, number>,
  /**
   * Einstieg ins Drittel gegen die Forecheck-Intensität des Gegners (Zuschlag aufs Risiko des Einsteigenden, + = schwerer): Ein passives Team steht
   * kompakt in der neutralen Zone, ein aggressives ist dort entblößt (seine Stürmer stehen tief). Spanne je Wert −0,4 bis +0,4 (T-14 E2.21)
   */
  NZ_INT: { passive: 0.2, normal: 0, aggressive: -0.2 } as Record<string, number>,
  /** Torhüter-Puckspiel stoppt Einwürfe (0,4–1) und hilft im Aufbau (0–0,3) */
  GPUCK: 0.8, GPP_BO: 0.15,
  /** Unterbrechungen: Icing (Anteil der Befreiungen), Abseits (Einstiege), Scheibe raus (Angriffe). → ~55 Bullys je Spiel.
   *  Eichung 07.12.2026: OFFSIDE 0,09 → 0,06 (mehr kontrollierte Einstiege in den heutigen Welten): Bullys L1/L3 54/57 */
  ICING: 0.18, OFFSIDE: 0.06, PUCK_STOP: 0.06, SK_ICING: 0.25,
  /** Konter: Eislaufen des schnellsten Angreifers gegen den Zurückarbeitenden; Einsatz beim Zurückarbeiten / in Zweikämpfen */
  SK_RUSH: 0.5, WR_BACK: 0.5, WR_DUEL: 0.1,
  /** Bully: Gewicht des Bullywerts zusätzlich zu W_FO (0–0,3); Heimvorteil beim Bully */
  FO_K: 0.1, HOME_FO: 0.1,

  // ---------------------------------------------------------------- Eigene Aufgaben je Wert (Lauf E/m10), 0 = aus
  /** Checks (Ecke/Torraum), Stockarbeit (gegen Pässe), Spielverständnis (Pässe), Nervenstärke (Abschluss), Blocken, Schusskraft */
  CHK_K: 0.2, STK_K: 0.2, IQ_K: 0.2, COMP_K: 0.2, BLK_K: 0.5, SP_K: 0.3,
  /** Bezugswert der eigenen Aufgaben: ein Spielwert in dieser Höhe wirkt neutral (Skala 0–200; 140 ≈ Anzeige 14) (T-12 B18) */
  ATTR_REF: 140,
  /** Wendigkeit: am Blocker vorbei (0–2) */
  AG_BLOCK: 1.0,
  /** Härte der Taktik im Zweikampf an Bande und Tor */
  PHYS_DUEL: 0.03,
  /** Ausgleich je Abwehrform (Risiko-Zuschlag) */
  DZ_ADJ: { zone: 0.04, man: 0.0, swarm: -0.05 } as Record<string, number>,
  /** Torhüter: Abprallkontrolle macht Abpraller seltener (RB_CTRL) und schwacher Wert gefährlicher (RB_DANGER) */
  RB_CTRL: 3.0, RB_DANGER: 2.0,
  /** Unterzahl-Formation gegen Szene: Wirkung (0,5–1) */
  ST_MASTERY: 1.5,

  // ---------------------------------------------------------------- Mannschaft, Form, Spielstand
  /** Tagesform je Team und Torhüter (Standardabweichung) */
  /** FORM_SD 0,10 → 0,045 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026): der Zustand je Spieler erklärt einen Teil dessen, was vorher Team-Zufall war; Torhüter: STATE.G_DAYFORM_SD */
  FORM_SD: 0.045,
  /**
   * Spielstand-Effekt (P-22 T-5, Matthias 12.12.2026), für alle Mannschaften unabhängig von der Moral: Wer zurückliegt, geht ins Risiko –
   * je Tor Rückstand (höchstens PUSH_MAX) TRAIL_OFF mehr in eigenen Angriffsduellen und TRAIL_DEF weniger in eigenen Abwehrduellen
   * (trifft öfter, fängt sich eher Konter). Wer ab LEAD_RELAX_FROM Toren führt, nimmt je Tor ab dort LEAD_RELAX Einsatz heraus
   * (Angriff; in der Abwehr LEAD_RELAX_DEF, seit T-14 E2.28 0: die Abwehr bleibt voll). Einheit wie der übrige Mannschaftsdruck (Zuschlag im Duell). Spannen: TRAIL_OFF 0–0,08, TRAIL_DEF 0–0,05, LEAD_RELAX 0–0,05.
   */
  /** 0,03 / 0,015 / 0,02 → 0,05 / 0,015 / 0,04 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026): Liga 1 Ein-Tor-Spiele 37,3 %, 3+ Tore 41,0 % (DEL 39,6 / 37,9) */
  TRAIL_OFF: 0.05, TRAIL_DEF: 0.015, LEAD_RELAX: 0.04, LEAD_RELAX_DEF: 0, LEAD_RELAX_FROM: 3,
  /** Wer mit so vielen Toren führt, spielt langsames Tempo (Trainer stellt um, wie der Forecheck bei Rückstand); 0 = aus. Spanne 0 oder 2–5 (T-14 E2.28) */
  LEAD_SLOW_FROM: 3,
  /**
   * Heimvorteil: einziger Umrechner vom Heimvorteil aus Halle und Stimmung (`homeEdge`, Zuschauerformel 0–≈0,05; Rückfall `C.HOME`)
   * in den Zuschlag des Heimteams im Duell. Ein Regler für die Stärke des Heimvorteils im Spiel. Spanne 0–1,2 (T-12 B17)
   */
  HOME_K: 0.6,
  /** Chemie */
  /** CHEM_K 0,08 → 0,045 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026): Chemie top lag mit 0,31–0,35 Punkten über dem Budget 0,24 */
  CHEM_K: 0.045,
  /** Eigenschaften im Duell (Wertpunkte) */
  TB_KAEMPFER: 10, TB_SCHOEN: 6, TB_NERV: 6, TB_BIG: 10, TB_HEIM: 4,
  /** Taktikfuchs: Eingespieltheit + (Punkte) */
  FOX_MASTERY: 15,
  /** Trainer stellt bei Rückstand auf aggressiven Forecheck um */
  COACH_REACT: true,
  /** Schichten: eine Reihe bleibt so viele Sekunden Spielzeit auf dem Eis (±20 %) */
  SHIFT_F: 45, SHIFT_D: 50,
  /** Schicht einer Über-/Unterzahl-Formation in Sekunden (±20 %), 40–70 */
  SHIFT_PP: 50,
  /** Matchup-Leitlinie: Chance Heim / Gast, die gewünschte Reihe zu bekommen */
  MU_HOME: 0.8, MU_AWAY: 0.35,
  /**
   * P-26 B3: Disziplin des Cheftrainers wirkt auf die Strafwahrscheinlichkeit: × exp(−COACH_DISC_K × (Disziplin − COACH_DISC_REF) / 100),
   * Disziplin als Staffwert 0–200 (Anzeige × 10). Beispiel: Anzeige 18 → × 0,88, Anzeige 4 → × 1,10, Anzeige 10 → × 1. Spannen 0–0,4 / 80–120
   */
  COACH_DISC_K: 0.16, COACH_DISC_REF: 100,
  /** Länge eines Drittels in Sekunden (Sirene, Drittelpause) */
  PERIOD_SECS: 1200,

  // ---------------------------------------------------------------- Strafen
  /** Grundwert je Zweikampf (×Situationsgewicht ×Disziplin ×Härte) */
  PEN: 0.0145, // T-14 2d: 0,012 → 0,0145 (Strafminuten 5,8 → ≈ 7 je Team, Ziel 6–9)
  /** Hitzkopf, Disziplinfanatiker (Trainer), in Unterzahl vorsichtiger, Gast eine Spur mehr */
  HOTHEAD: 1.4, DISZ_COACH: 0.85, PEN_SH: 0.3, PEN_AWAY: 1.08,
  /**
   * P-12 Psycho (a4b, Matthias 13.12.2026): Faktor auf seine Strafwahrscheinlichkeit (Ziel 1,8), Faktor auf große Strafen – Anteil
   * Bandencheck mit 5 Minuten und Häufigkeit Kopf-Check (Ziel 3), Zuschlag, wenn auch beim Gegner ein Psycho auf dem Eis steht (Ziel 1,3).
   * Startwert 1 = ohne Wirkung bis zur Kalibrierung (Entscheidung 4 Zugkatalog). Spannen: 1–2,5 / 1–4 / 1–2
   */
  PSYCHO_PEN: 1, PSYCHO_MAJOR: 1, PSYCHO_DUEL: 1,
  /**
   * P-12 Provokateur (a4b, Matthias 13.12.2026): Faktor auf die Strafe des Gegners im Duell gegen ihn (Ziel 1,4), zusätzlich bei
   * Hitzköpfen und Psychos (Ziel 1,5), Faktor auf seine eigenen Strafen – der Schiedsrichter sieht die Provokation (Ziel 1,2).
   * Startwert 1 = ohne Wirkung bis zur Kalibrierung. Spannen 1–2 / 1–2,5 / 1–1,6
   */
  PROVO: 1, PROVO_HOT: 1, PROVO_SELF: 1,
  /**
   * P-12 Opferbereit (a4b, Matthias 13.12.2026): Faktor auf Wahl als Blocker und Blockchance (Ziel 1,3), in Unterzahl zusätzlich
   * (Ziel 1,3). Verletzungsrisiko je Block: `INJ.OPFER_PER_BLOCK`. Startwert 1 = ohne Wirkung. Spannen 1–2 / 1–2
   */
  OPFER: 1, OPFER_PK: 1,
  /** P-12 Eiskalt (a4b, Matthias 13.12.2026): Wertpunkte beim Abschluss in den letzten EISKALT_SECS Sekunden der regulären Spielzeit bei höchstens einem Tor Abstand (Ziel 10). Startwert 0. Spanne 0–20 */
  EISKALT: 0, EISKALT_SECS: 120,
  /** P-12 Freigeist (a4b, Matthias 13.12.2026): Wertpunkte in kreativen Szenen (Kreisen, Querpass, Slotpass; Ziel 8), Abzug in den übrigen Szenen (Scheibenverluste; Ziel 3). Startwert 0. Spannen 0–15 / 0–8 */
  TB_FREI: 0, TB_FREI_RISK: 0,
  /** P-12 Diva (a4b, Matthias 13.12.2026): Wertpunkte zu Hause, wenn der Heimvorteil aus der Kulisse über dem Standard `C.HOME` liegt (Rampenlicht; Ziel 6). Startwert 0. Spanne 0–12 */
  TB_DIVA: 0,
  /** Disziplinfanatiker als Co-Trainer (nur, wenn der Cheftrainer keiner ist): Anteil der Wirkung des Cheftrainers (P-12 a4b, P-26 B3). Spanne 0–1 */
  DISZ_ASSIST: 0.5,
  /** Verlängerung und Penaltyschießen: Wertpunkte Big Game / Leader, Abzug Nervenbündel (bisher im Code von `clutch`) */
  CLUTCH_BIG: 10, CLUTCH_LEADER: 6, CLUTCH_NERV: 10,
  /** Alter Haudegen (Trainer): Faktor auf den Nervenbündel-Malus (bisher 0,5 im Code; P-12 vergibt den Zug erstmals). Spanne 0–1 */
  HAUDEGEN: 0.5,
  /** Doppelte kleine Strafe bei hohem Stock, große Strafe bei Check gegen die Bande */
  P_2P2: 0.25, P_MAJOR_BOARD: 0.1,
  /** Startpunkte des Angriffs bei verzögerter Strafe */
  DELAYED_PTS: 3,

  // ---------------------------------------------------------------- Momentum
  MOM_TAU_LOW: 90, MOM_TAU_MID: 40, MOM_TAU_HIGH: 25, MOM_BREAK: 0.3, MOM_PP: 1.5,
  /** Auszeit: ab Momentum −TO_AT nach zwei Gegentoren binnen TO_WINDOW s; Momentum ×TO_RESET */
  TO_AT: 70, TO_WINDOW: 300, TO_RESET: 0.2,
  /** Momentum-Anstöße */
  MOM_DUEL_BIG: 18, MOM_DEF_BIG: 21, MOM_DEF: 8, MOM_BLOCK: 12, MOM_SHOT: 14, MOM_CHANCE: 18, MOM_SAVE: 15,
  MOM_GOAL: 55, MOM_GOAL2: 25, MOM_PEN: 20, MOM_KILL: 25,

  // ---------------------------------------------------------------- Spielende, Verlängerung, Penaltyschießen
  /** Torhüter raus: bei 1 Tor Rückstand in den letzten PULL1 s, bei 2–3 Toren in den letzten PULL2 s. Spannen 45–120 / 90–200 (P-26 E14) */
  PULL1: 90, PULL2: 150,
  /**
   * Tor ins leere Tor ohne Schuss nach gelungenem Aufbau / nach Konter (Abkürzung). 0 = jedes Tor ins leere Tor kommt aus einem Schuss
   * (P-26 E14, vorher 0,12 / 0,65). Spanne 0–0,2 / 0–0,7
   */
  EN_BO: 0, EN_CNT: 0,
  /** Höchstzahl der Abschnitte einer Verlängerung „bis entschieden“ (Playoffs: 12 Drittel nach der regulären Zeit); Dauer und Besetzung stehen im Ligaformat (T-12 B7) */
  OT_PERIODS_MAX: 12,
  T_OT: 12, OT_TOP: 0.6, OT_CLUTCH: 1.0, OT_BIG: 6, OT_WIN: 2.5,
  SO_BASE: 0.33, K_SO: 0.3,

  // ---------------------------------------------------------------- Spielertypen (Weltgenerator)
  /** Profil: Typ-Werte +S (S zwischen PROF_MIN und PROF_MAX), übrige so gesenkt, dass der Schnitt gleich bleibt */
  PROF_MIN: 15, PROF_MAX: 25,

  // ---------------------------------------------------------------- aus der Spiellogik (P-10 D), Werte unverändert
  /** Strafen: Disziplin-Faktor mindestens DISC_MIN; Faktor nach Spielweise; harte Vergehen bei harter Spielweise häufiger */
  DISC_MIN: 0.3, PEN_TACTIC: { fair: 0.7, normal: 1.0, hard: 1.4 } as Record<string, number>, PEN_HARD_KINDS: 1.6,
  /** Grundrisiko einer Strafe je Situation (× PEN): freie Scheibe, großer Einstieg, Einwurf verteidigt, Einwurf angegriffen */
  PEN_LOOSE: 0.25, PEN_ENTRY: 0.6, PEN_DUMP_DEF: 0.7, PEN_DUMP_ATT: 0.4,
  /** Wechsel: Schichtlänge × (SHIFT_JITTER_MIN + SHIFT_JITTER_SPAN × Zufall) */
  SHIFT_JITTER_MIN: 0.8, SHIFT_JITTER_SPAN: 0.4,
  /** Körperspiel im Zweikampf nach Spielweise */
  PHYS_DUEL_TAC: { fair: -0.05, normal: 0, hard: 0.1 } as Record<string, number>,
  /** Momentum-Zonen (|Momentum| ab …) für Ticker und Spielmoral; zweites Tor innerhalb MOM_GOAL2_WINDOW s */
  MOM_ZONE_BIG: 80, MOM_ZONE_SMALL: 50, MOM_GOAL2_WINDOW: 120,
  /** Spielstand-Effekt: Rückstand zählt bis PUSH_MAX Tore */
  PUSH_MAX: 3,
  /** Konter: Verschiebung der Startpunkte begrenzt RUSH_MIN–RUSH_MAX */
  RUSH_MIN: -3, RUSH_MAX: 4,
  /** Icing: Chance je Eislauf-Vorsprung und Abzug je Mitspiel des Torhüters */
  ICING_SKATE: 0.01, ICING_GPUCK: 0.1,
  /** Automatischer Einstieg kontrolliert, wenn Vorteil − ENTRY_TRAP × Falle > ENTRY_MIN */
  ENTRY_TRAP: 20, ENTRY_MIN: -5,
  /** Abseits: Gewichte des Puckführers, Exponent des Tempos */
  OFFSIDE_W: { hockeyIQ: 0.6, skating: 0.4 } as Record<string, number>, OFFSIDE_TEMPO_EXP: -2,
  /** Einwurf nach verlorenem Einstieg (Abzug), Anteil der Forecheck-Intensität beim Einwurf */
  DUMP_AFTER_ENTRY: 0.2, FC_INT_DUMP: 0.5,
  /** Abpraller: Chance mindestens RB_MIN; Gefahr begrenzt RB_DANGER_MIN–RB_DANGER_MAX; Startpunkte nach Block/Fehlschuss im Drittel */
  RB_MIN: 0.2, RB_DANGER_MIN: -2, RB_DANGER_MAX: 3, KEEP_MISS_PTS: 3,
  /** Schlussphase (für „spät“) in Sekunden vor Ende der regulären Zeit */
  LATE_SECONDS: 600,
  /** Verlängerung: Auswahl-Streuung des Angreifers; Abschluss ab OT_SHOT_FROM; Klärung unter T_CLEAR × OT_CLEAR; Seite nach Abschluss */
  OT_PICK_NOISE: 10,
  OT_SHOT_FROM: 0.3, OT_CLEAR: 0.8, OT_SWITCH: 0.6,
  /** Penaltyschießen: Gewichte des Torhüters */
  SO_GOALIE_W: { reflexes: 0.4, agility: 0.3, composure: 0.3 } as Record<string, number>,
};
export type K08Params = typeof K08;

/** Szenen im Angriffsdrittel: Rolle, Werte Angreifer, Werte Abwehr, Punkte, Risiko. Gewichte je Seite summieren auf 1; Spanne Punkte 0–10, Risiko 0–1 */
export const K08_SCENES: Record<string, [string, Record<string, number>, Record<string, number>, number, number]> = {
  ecke: ['kraft', { strength: 0.5, bodyChecking: 0.25, workRate: 0.25 }, { strength: 0.4, bodyChecking: 0.4, defPositioning: 0.2 }, 2, 0.0],
  kreisen: ['techniker', { puckHandling: 0.5, agility: 0.3, skating: 0.2 }, { defPositioning: 0.5, stickChecking: 0.3, skating: 0.2 }, 3, 0.0],
  linie: ['verteidiger', { passing: 0.5, shotPower: 0.3, skating: 0.2 }, { anticipation: 0.5, stickChecking: 0.3, skating: 0.2 }, 2, 0.0],
  slotpass: ['spielmacher', { passing: 0.5, hockeyIQ: 0.3, agility: 0.2 }, { anticipation: 0.4, stickChecking: 0.3, defPositioning: 0.3 }, 5, 0.2],
  quer: ['spielmacher', { passing: 0.5, hockeyIQ: 0.5 }, { anticipation: 0.5, stickChecking: 0.3, defPositioning: 0.2 }, 7, 0.5],
  torraum: ['kraft', { strength: 0.6, bodyChecking: 0.2, workRate: 0.2 }, { strength: 0.5, defPositioning: 0.3, bodyChecking: 0.2 }, 3, 0.0],
};
/** Angriffstaktik: Schwelle (vor THR_*) und Mischung der Szenen. Schwelle in Offensivpunkten, Spanne 8–14; Szenen-Mischung je Zeile summiert auf 1 */
export const K08_TACTIC: Record<string, [number, Record<string, number>]> = {
  point: [9.5, { linie: 0.6, kreisen: 0.1, ecke: 0.1, slotpass: 0.1, quer: 0.05, torraum: 0.05 }],
  cycle: [10, { ecke: 0.4, kreisen: 0.4, linie: 0.05, slotpass: 0.1, quer: 0.03, torraum: 0.02 }],
  slot: [12.5, { slotpass: 0.4, quer: 0.3, kreisen: 0.1, linie: 0.05, ecke: 0.1, torraum: 0.05 }],
  netFront: [10, { ecke: 0.3, torraum: 0.45, linie: 0.1, kreisen: 0.05, slotpass: 0.07, quer: 0.03 }],
};
/** Überzahl-Formationen: Schwelle und Szenen. Schwelle in Offensivpunkten, Spanne 8–14; Szenen-Mischung je Zeile summiert auf 1 */
export const K08_PP_TAC: Record<string, [number, Record<string, number>]> = {
  umbrella: [9.5, { linie: 0.45, slotpass: 0.15, quer: 0.1, kreisen: 0.1, ecke: 0.1, torraum: 0.1 }],
  overload: [9.5, { ecke: 0.3, torraum: 0.3, slotpass: 0.15, linie: 0.1, kreisen: 0.1, quer: 0.05 }],
  spread: [12.5, { quer: 0.35, slotpass: 0.3, linie: 0.15, kreisen: 0.1, ecke: 0.05, torraum: 0.05 }],
};
/** Unterzahl-Formation gegen Szene (+ = Vorteil Unterzahl). Zuschlag auf das Risiko (× ST_MASTERY), Spanne −0,6 bis +0,4 */
export const K08_PK_SC: Record<string, Record<string, number>> = {
  box: { slotpass: 0.15, torraum: 0.2, quer: 0.05, linie: -0.5, ecke: 0.05, kreisen: 0 },
  diamond: { linie: 0.2, slotpass: 0, quer: -0.2, torraum: 0, ecke: 0, kreisen: 0.05 },
  aggressive: { kreisen: 0.2, ecke: -0.1, linie: 0.1, quer: -0.25, slotpass: -0.1, torraum: -0.15 },
};
/** Abschluss je Angriffstaktik. Gewichte je Zeile summieren auf 1, Spanne je Gewicht 0–1 */
export const K08_SHOT_W: Record<string, Record<string, number>> = {
  slot: { shotAccuracy: 0.6, composure: 0.2, agility: 0.2 }, point: { shotPower: 0.6, shotAccuracy: 0.4 },
  netFront: { strength: 0.4, shotAccuracy: 0.3, puckHandling: 0.3 }, cycle: { shotAccuracy: 0.4, shotPower: 0.3, puckHandling: 0.3 },
};
/** Spielertypen in den Szenen: Werte je Rolle. Gewichte je Zeile summieren auf 1, Spanne je Gewicht 0–1 */
export const K08_ROLE_W: Record<string, Record<string, number>> = {
  spielmacher: { passing: 0.5, hockeyIQ: 0.5 }, kraft: { strength: 0.6, bodyChecking: 0.4 },
  techniker: { puckHandling: 0.5, agility: 0.5 }, verteidiger: { passing: 0.5, shotPower: 0.5 },
};
/** Abwehrform: Werte der Deckung (zur Hälfte zusätzlich zu den Szenen-Werten). Gewichte je Zeile summieren auf 1, Spanne je Gewicht 0–1 */
export const K08_DZ_W: Record<string, Record<string, number>> = {
  zone: { defPositioning: 0.5, stickChecking: 0.3, anticipation: 0.2 },
  man: { skating: 0.4, strength: 0.3, bodyChecking: 0.3 },
  swarm: { shotBlocking: 0.4, anticipation: 0.3, defPositioning: 0.3 },
};
/** Szene gegen Abwehrform (+ = Vorteil Abwehr). Zuschlag auf das Risiko, Spanne −0,5 bis +0,5 */
export const K08_DZ_SC: Record<string, Record<string, number>> = {
  zone: { ecke: 0, kreisen: 0, linie: 0, slotpass: 0.1, quer: 0, torraum: -0.1 },
  man: { ecke: 0.1, kreisen: 0.3, linie: 0.2, slotpass: 0, quer: -0.3, torraum: 0.1 }, // linie 0,2: Manndecker greifen die Linie an (T-14 E2.18)
  swarm: { ecke: 0.05, kreisen: 0.08, linie: -0.15, slotpass: 0.12, quer: 0.08, torraum: 0.12 },
};
/** Aufbau: Träger (D = Verteidiger, W = Flügel) und seine Werte. Gewichte je Zeile summieren auf 1, Spanne je Gewicht 0–1 */
export const K08_BO: Record<string, ['D' | 'W', Record<string, number>]> = {
  short: ['D', { passing: 0.5, hockeyIQ: 0.3, composure: 0.2 }],
  d2d: ['D', { passing: 0.4, agility: 0.3, skating: 0.3 }],
  boards: ['W', { strength: 0.5, puckHandling: 0.3, workRate: 0.2 }],
  stretch: ['D', { passing: 0.6, hockeyIQ: 0.4 }],
  carry: ['D', { skating: 0.5, puckHandling: 0.5 }],
};
/** Aufbau gegen Forecheck (+ = Vorteil Forecheck). Zuschlag im Duell, Spanne −0,4 bis +0,4 */
export const K08_BO_FC: Record<string, Record<string, number>> = {
  short: { '1-2-2': 0, '2-1-2': 0.1, leftWingLock: 0, '1-3-1': -0.1 },
  d2d: { '1-2-2': 0.1, '2-1-2': -0.1, leftWingLock: 0, '1-3-1': 0 },
  boards: { '1-2-2': -0.1, '2-1-2': 0.2, leftWingLock: 0, '1-3-1': -0.1 },
  stretch: { '1-2-2': 0, '2-1-2': -0.2, leftWingLock: 0.2, '1-3-1': 0.2 },
  carry: { '1-2-2': 0.1, '2-1-2': 0.1, leftWingLock: -0.1, '1-3-1': -0.1 },
};
/** Werte je Duell-Art */
export const K08_W = {
  FC: { workRate: 0.4, skating: 0.3, bodyChecking: 0.3 },
  BOARDS_D: { strength: 0.5, bodyChecking: 0.3, stickChecking: 0.2 },
  CARRY: { skating: 0.4, puckHandling: 0.4, agility: 0.2 },
  TRAP: { anticipation: 0.4, agility: 0.3, stickChecking: 0.3 },
  GAP: { skating: 0.4, defPositioning: 0.4, stickChecking: 0.2 },
  CHASE: { skating: 0.4, workRate: 0.4, strength: 0.2 },
  RETRIEVE: { skating: 0.4, strength: 0.3, puckHandling: 0.3 },
  LOOSE: { skating: 0.3, workRate: 0.3, anticipation: 0.2, strength: 0.2 },
  OT: { skating: 0.4, puckHandling: 0.35, hockeyIQ: 0.25 },
  OT_D: { skating: 0.4, defPositioning: 0.3, stickChecking: 0.3 },
  SO: { puckHandling: 0.4, shotAccuracy: 0.35, composure: 0.25 },
  FO: { faceoffs: 0.7, strength: 0.15, hockeyIQ: 0.15 },
} satisfies Record<string, Record<string, number>>;
/** Wer deckt wen (Index in der Einheit LW C RW LD RD) */
export const K08_COVER: Record<string, number> = { LW: 4, RW: 3, C: 1, LD: 2, RD: 0 };
/** Taktikfuchs: Abwehrform gegen das Angriffsspiel des Gegners */
export const K08_FOX_COUNTER: Record<string, string> = { slot: 'swarm', netFront: 'swarm', cycle: 'man', point: 'zone' };
/** Arten der Strafen je Situation (Gewichte) – Statistik und Kommentar. Relative Gewichte, Spanne je Gewicht 0–10 */
export const K08_PEN_KINDS: Record<string, Record<string, number>> = {
  forecheck: { Behinderung: 3, Haken: 3, Halten: 2, 'Check von hinten': 1, 'Check gegen Kopf und Nacken': 0.15 },
  einwurf: { Halten: 3, Behinderung: 2, 'Check gegen die Bande': 2, Ellbogencheck: 1, 'Check gegen Kopf und Nacken': 0.15 },
  einwurf_att: { Behinderung: 3, 'Check gegen die Bande': 2, Ellbogencheck: 1 },
  ecke: { Halten: 3, Haken: 3, 'Check gegen die Bande': 2, Stockschlag: 1, 'Hoher Stock': 0.5, 'Check gegen Kopf und Nacken': 0.1 },
  ecke_att: { Behinderung: 2, Halten: 2, 'Check gegen die Bande': 1 },
  torraum: { Crosscheck: 3, Halten: 2, Haken: 2, 'Hoher Stock': 0.5 },
  torraum_att: { Torhüterbehinderung: 3, Crosscheck: 2, Behinderung: 2 },
  kreisen: { Haken: 4, Stockschlag: 2, Halten: 2, 'Hoher Stock': 0.5 },
  quer: { Haken: 3, Beinstellen: 2, Stockschlag: 1 },
  neutral: { Halten: 3, Behinderung: 3, Beinstellen: 2, Haken: 2 },
  frei: { 'Hoher Stock': 3, Stockschlag: 3, Halten: 1 },
};
export const K08_HARD_PENS = new Set(['Check von hinten', 'Check gegen die Bande', 'Ellbogencheck', 'Crosscheck', 'Check gegen Kopf und Nacken']);
/** Die 15 Feldspieler-Werte, auf die Form und Schnitt (EDGE) wirken */
export const K08_ATTR = ['skating', 'agility', 'puckHandling', 'passing', 'shotPower', 'shotAccuracy', 'strength', 'bodyChecking',
  'defPositioning', 'stickChecking', 'shotBlocking', 'hockeyIQ', 'anticipation', 'workRate', 'composure'] as const;
/** Spielertypen (Weltgenerator): Typ → drei Stärken; Häufigkeit (null = Allrounder) */
export const K08_TYPES_F: Record<string, string[]> = {
  spielmacher: ['passing', 'hockeyIQ', 'anticipation'], vollstrecker: ['shotAccuracy', 'shotPower', 'composure'],
  kraft: ['strength', 'bodyChecking', 'workRate'], techniker: ['puckHandling', 'agility', 'skating'],
  zweiwege: ['defPositioning', 'stickChecking', 'workRate'],
};
export const K08_TYPES_D: Record<string, string[]> = {
  abwehr: ['defPositioning', 'stickChecking', 'anticipation'], offensiv: ['passing', 'shotPower', 'skating'],
  kraftD: ['strength', 'bodyChecking', 'skating'], blockD: ['shotBlocking', 'defPositioning', 'anticipation'],
};
export const K08_TYP_FREQ_F: [string | null, number][] = [['zweiwege', 0.30], ['kraft', 0.20], ['techniker', 0.15], ['vollstrecker', 0.12], ['spielmacher', 0.08], [null, 0.15]];
export const K08_TYP_FREQ_D: [string | null, number][] = [['abwehr', 0.30], ['offensiv', 0.20], ['kraftD', 0.20], ['blockD', 0.15], [null, 0.15]];
export const K08_TYPES_G: Record<string, string[]> = { reflex: ['reflexes', 'agility', 'glove'], stellung: ['positioning', 'lowShots', 'reboundControl'] };
