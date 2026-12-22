/**
 * Stellschrauben: Zustand im Spiel – Moral, Form, Fitness je Spieler (P-22, Konzept `docs/zustand-im-spiel.md`).
 * Genutzt in: base/playerState.ts (eine Quelle für Engine, Aufstellung, Anzeige und Würfeltabelle).
 * Alle Werte sind Startwerte; eingestellt werden sie nach `docs/p22-testprotokoll.md`.
 * Faustregel (T-10): 10 % auf alle Feldspielerwerte ≈ 1 Stärkepunkt ≈ +14 Prozentpunkte Siegchance.
 * Prüfen nach Änderung: pnpm check:params playerState.
 */

import type { TraitId } from '@ehm/schema';


/** Bezugswerte einer Mannschaft: schwach → −1, normal → 0, top → +1. Außerhalb geht es mit der Steigung des äußeren Abschnitts weiter. */
interface Ref { weak: number; normal: number; top: number }

export const STATE = {
  /**
   * Bezugswerte Fitness (Fitness = Kondition × Frische / 100): normal = Mannschaft mit Standardplan. Enges Band – der Abstand
   * normal → schwach ist 10 Punkte, der Tank im Spiel hängt an der Ausdauer. Im Messlauf bestätigt (16.12.2026) gegen 55 / 75 / 95.
   * Spanne weak 50–68, normal 65–80, top 76–95 (P-25 F32, F39)
   */
  REF_FITNESS: { weak: 62, normal: 72, top: 78 } as Ref,
  /**
   * Anspruch des Spiels (T-14 S3 E3.38): Ein schnelles Spiel verlangt mehr Fitness. Die Bezugswerte der Fitness (schwach, normal, top)
   * verschieben sich je Spiel um DEMAND_PER_TEMPO × (Tempo − DEMAND_REF_TEMPO); Tempo = Ø Schnelligkeit der aufgestellten Feldspieler
   * beider Mannschaften (Anzeige 1–20). Aufstellung und Anzeige nehmen das Ø-Tempo der eigenen Liga (springt nicht je Gegner).
   * Bezugstempo = Liga 1 der Startwelt (12,2), Steigung aus den P-25-Korridoren je Liga (F40: 74 / 70 / 67 bei Tempo 12,2 / 9,6 / 8,0
   * ≈ 1,5 Fitnesspunkte je Punkt Tempo). DEMAND_ON false = Bezug fest (bisher). Spannen REF_TEMPO 10–14, PER_TEMPO 0–3
   */
  DEMAND_ON: true, DEMAND_REF_TEMPO: 12, DEMAND_PER_TEMPO: 1.5,
  /**
   * Zustand in Punkten (T-14 S3 E3.39): > 0 = der Zustand der Feldspieler wirkt als gleicher Zuschlag (Faktor − 1) × ABS_REF auf jeden
   * Spielwert statt als Faktor – Duelle entscheidet die Differenz in Punkten, so wirkt derselbe Zustand in jeder Liga und bei jedem
   * Spieler gleich viel. ABS_REF = Spielwertniveau, bei dem die Prozentwerte (READY_*, FORM_*) gemessen sind: Liga 1 der Startwelt
   * (Ø Niveau 118, Ø Gesamtwert 122). 0 = Faktor (bisher). Spanne 0 oder 100–140
   */
  ABS_REF: 120,
  /** Bezugswerte Form (Mannschaftsschnitt) */
  REF_FORM: { weak: 35, normal: 50, top: 65 } as Ref,
  /** Bezugswerte Moral */
  REF_MORALE: { weak: 35, normal: 60, top: 85 } as Ref,

  /**
   * Bereitschaft (Fitness und Moral) = (1 − MIN_MIX) × gewichteter Schnitt + MIN_MIX × schwächeres Glied.
   * Gewichte nur im Schnitt; Verhältnis wie das Budget (Moral 0,36 : Fitness 0,16). Spanne Gewichte 0–1.
   */
  /** 0,36 → 0,41 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026) */
  READY_W_MORALE: 0.41,
  READY_W_FITNESS: 0.16,
  /** Anteil des schwächeren Werts an der Bereitschaft (0 = reiner Schnitt, 1 = nur das schwächste Glied); Spanne 0–1 */
  /** 0,5 → 0,44 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026) */
  READY_MIN_MIX: 0.44,
  /** Zuschlag auf alle Spielwerte bei Bereitschaft +1 (beide top); 0,052 ≈ 0,52 Stärkepunkte (Moral 0,36 + Fitness 0,16); Spanne 0–0,1 */
  /** 0,052 → 0,043 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026): Z1 alle top gegen normal */
  READY_UP: 0.0645,
  /** Abschlag auf alle Spielwerte bei Bereitschaft −1 (beide schwach); Startwert wie nach oben, damit „top gegen schwach“ ≈ 2,5; Spanne 0–0,12 */
  /** 0,052 → 0,027 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026): Z2, die Abzüge für „schwach“ waren zu groß */
  READY_DOWN: 0.027,
  /** Form: Zu-/Abschlag auf alle Spielwerte bei Form-Skala ±1 (additiv, ohne schwächstes Glied); 0,024 ≈ 0,24 Stärkepunkte; Spanne 0–0,05 */
  /** 0,024 → 0,020 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026) */
  FORM_UP: 0.030,
  FORM_DOWN: 0.020,

  /**
   * Torhüter (Befund T-1, Matthias 12.12.2026, Konzept 6): Bereitschaft und Form verschieben seine Tagesform im Exponenten der
   * Torchance, nicht seine Werte. Tagesform = Zufall (σ G_DAYFORM_SD, einmal je Spiel) + G_FORM_SHIFT × Formskala + G_READY_SHIFT × Bereitschaft.
   * Umrechnung für Anzeige und Schätzung: 0,1 Tagesform ≈ 0,1 × 20 / K08.K_G ≈ 29 Torhüterpunkte (≈ 2,9 in der Anzeige).
   * Ziel: Torhüter top gegen normal ≈ 0,25 Stärkepunkte der Mannschaft. Startwerte für das Testprotokoll.
   */
  G_READY_W_MORALE: 0.5,
  G_READY_W_FITNESS: 0.5,
  G_READY_MIN_MIX: 0.5,
  /** Verschiebung der Tagesform bei Form-Skala ±1 (führt); Spanne 0–0,2 */
  /** 0,10 → 0,076 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026): Torhüter top gegen normal ≈ 0,25 Punkte */
  G_FORM_SHIFT_UP: 0.0795,
  G_FORM_SHIFT_DOWN: 0.053,
  /** Verschiebung der Tagesform bei Bereitschaft ±1; Spanne 0–0,15 */
  G_READY_SHIFT_UP: 0.0525,
  /** P-22 T-9 (Abschnitt 11/14): 0,05 → 0,025 – ein müder Torhüter hält schlechter, aber nur halb so stark; das Bezugsband der Fitness bleibt */
  G_READY_SHIFT_DOWN: 0.017,
  /** Zufall der Tagesform (vor P-22 0,15 ohne Zustand): kleiner, weil die echte Form einen Teil erklärt; Spanne 0–0,2 */
  /** 0,11 → 0,13 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026) */
  G_DAYFORM_SD: 0.13,

  /**
   * Schätzung des Trainerteams (Konzept E7): Die Abweichung vom Nennwert durch den Zustand wird auf ein Raster in Stärkepunkten
   * gerundet. Qualität = Schnitt aus Taktik und Motivation, Cheftrainer GRID_HEAD_SHARE, Co-Trainer der Rest (fehlt er, zählt sein Teil 0);
   * ohne Cheftrainer die gröbste Stufe. GRID_STEPS: Raster je Stufe (grob → fein); GRID_FROM: Qualität (Skala 1–200), ab der Stufe 2, 3, 4 gilt.
   * Grenzen nach den Vierteln über alle Ligen einer Startwelt (Liga 1 ≈ 100–130, Liga 2 ≈ 65–100, Liga 3 ≈ 40–80; Matthias 12.12.2026, Variante A).
   */
  GRID_STEPS: [0.5, 0.3, 0.2, 0.1],
  GRID_FROM: [65, 80, 105],
  /** Anteil des Cheftrainers an der Qualität des Trainerteams; Spanne 0,5–1 */
  GRID_HEAD_SHARE: 2 / 3,

  /**
   * Symbole für auffällige Werte (Konzept 7, reine Anzeige): hoch ab …_HIGH, niedrig unter …_LOW. Die Moral nutzt die Schwellen der
   * Spielmoral (`MOOD.HIGH` / `MOOD.LOW`), damit Symbol und Reaktion im Spiel zusammenpassen.
   */
  FLAG_FORM_HIGH: 68, FLAG_FORM_LOW: 32,
  /** Symbole der Frische (in %): 💪 ab …_HIGH, 🛏️ unter …_LOW; Spanne HIGH 90–100, LOW 75–90 (P-25 F16) */
  FLAG_FRESH_HIGH: 97, FLAG_FRESH_LOW: 82,
};

/**
 * Tank: Fitness im Spiel je Spieler (P-22, Konzept 5.1). Start = Fitness vor dem Spiel. Auf dem Eis leert er sich; ein Teil des
 * Verbrauchs bleibt bis Spielende (PERM_SHARE), der Rest erholt sich auf der Bank, in der Drittelpause und in der Auszeit.
 * Der aktuelle Tankstand geht als Fitness in die Bereitschaft ein. Richtwert: Vielspieler −5 bis −8 bis Spielende, vierte Reihe −1 bis −2.
 */
export const TANK = {
  /** Verbrauch je Eiszeitminute in Fitnesspunkten bei Ausdauer 135; Spanne 0,4–1,6. 0,8 → Vielspieler (25–30′) ≈ −6 bis −8, vierte Reihe ≈ −1 bis −2 (berechnete Spiele, Startwelt) */
  DRAIN_PER_MIN: 0.8,
  /** Anteil des Verbrauchs, der bis Spielende bleibt (0 = alles erholt sich, 1 = nichts); Spanne 0–0,6 */
  PERM_SHARE: 0.25,
  /** Ausdauer: Verbrauch × exp(−STAMINA_K × (Ausdauer − 135) / 20); 0,15 → Ausdauer 175 verbraucht ≈ 26 % weniger; Spanne 0–0,4 */
  STAMINA_K: 0.15,
  /** Erholung auf der Bank: erholbarer Teil sinkt mit exp(−Sekunden / BENCH_TAU); Spanne 30–300 */
  BENCH_TAU: 90,
  /** Drittelpause: so viel des erholbaren Teils bleibt (0 = ganz erholt); Spanne 0–1 */
  BREAK_KEEP: 0.2,
  /** Auszeit: so viel des erholbaren Teils bleibt bei den Spielern auf dem Eis; Spanne 0–1 */
  TIMEOUT_KEEP: 0.5,
  /**
   * Rechengenauigkeit, keine eigene Spielwirkung. Die Spielwerte eines Feldspielers werden aus Tank und Spielmoral neu berechnet, wenn die
   * Einheiten auf dem Eis neu aufgestellt werden (`setIce`: bei jedem Bully, jeder freien Scheibe, jedem Aufbau und jeder neutralen Zone –
   * also beim Wechsel aufs Eis und auch während eines Wechsels alle paar Sekunden) und in der Auszeit, nicht nach jeder einzelnen
   * Zeitbuchung. Neu gerechnet wird dann nur, wenn sich der Tank seit der letzten Berechnung um mindestens so viele Fitnesspunkte
   * (bzw. die Spielmoral um MOOD.REFRESH_STEP) verändert hat; das spart Rechenzeit. 0,2 Punkte ≈ höchstens 0,2 % auf die Spielwerte.
   * Rechenzeit je Spiel (O-49): 0,2 → etwa +15–20 % gegenüber P-22 aus, 0,5 → etwa +10 %; Spanne 0,1–1.
   */
  REFRESH_STEP: 0.2,
  /** Torhüter: Verbrauch je Schuss aufs Tor (bleibt bis Spielende); 0,12 × 30 Schüsse ≈ −3,6; Spanne 0–0,3 */
  G_PER_SHOT: 0.12,
};

/**
 * Spielmoral: Moral im Spiel je Spieler (P-22, Konzept 5.2), ohne eigenen Speicher: Ausgangsmoral + Reaktion auf die Lage.
 * Rückenwind (eigenes Momentum) hebt alle. Gegenwind (das Stärkste aus Momentum des Gegners, Rückstand bis 3 Tore, Unterzahl,
 * klar stärkerer Gegner; je 0–1) wirkt je nach Ausgangsmoral: über HIGH „Jetzt erst recht“, unter LOW Einbruch, dazwischen linear
 * (Mitte = keine Reaktion). Ab BLOWOUT_FROM Toren Rückstand sinkt die Spielmoral bei allen. Charakterzüge, Leader und Kapitän auf
 * dem Eis und der Motivator-Trainer verschieben die Schwellen. Alle Größen in Moralpunkten (Skala der Moral 0–100).
 */
export const MOOD = {
  /** Schwellen der Reaktion auf Gegenwind (Ausgangsmoral): ab HIGH positiv, unter LOW negativ; dieselben wie die Moral-Symbole */
  /** 70 / 50 → 57 / 37 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026): Reaktion auf Gegenwind auch bei normaler Moral (Mitte 47); Moral-Symbole wandern mit */
  HIGH: 57,
  LOW: 37,
  /** Reaktion bei vollem Gegenwind je (HIGH − LOW)/2 Moralpunkte Abstand von der Mitte; Moral 85 → +2,5 × REACT_UP; Spanne 0–20 */
  /** 10 → 19 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026) */
  REACT_UP: 19,
  /** wie REACT_UP, nach unten (Moral 35 → −2,5 × REACT_DOWN); Spanne 0–20 */
  /** 10 → 11 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026) */
  REACT_DOWN: 11,
  /** Rückenwind: Moralpunkte bei eigenem Momentum 100 (für alle); Spanne 0–25 */
  /** 10 → 4 (P-22 Test Lauf 2/2c/3c, T-6 Matthias 12.12.2026): wirkt kaum (Lauf 2) */
  TAILWIND: 4,
  /** Gegenwind durch Rückstand: voll bei so vielen Toren (darunter anteilig) */
  HEAD_DEFICIT_FULL: 3,
  /** Gegenwind durch Unterzahl je fehlendem Spieler (0–1) */
  HEAD_PK_PER_MAN: 0.5,
  /** Gegenwind durch klar stärkeren Gegner: voll ab so vielen Stärkepunkten Abstand (nominelle Teamstärke) */
  HEAD_GAP_FULL: 1.5,
  /** Ab so vielen Toren Rückstand sinkt die Spielmoral bei allen (Gegenwind durch Rückstand zählt dann nicht mehr) */
  BLOWOUT_FROM: 4,
  /** Moralpunkte je Tor Rückstand ab BLOWOUT_FROM (bei BLOWOUT_FROM Toren: 1 ×); Spanne 0–20 */
  BLOWOUT_PER_GOAL: 8,
  /**
   * Charakterzüge des Spielers: Verschiebung der Schwellen in Moralpunkten (positiv = reagiert früher mit „Jetzt erst recht“,
   * negativ = später positiv, früher Einbruch). Neuer Charakterzug mit Wirkung auf die Spielmoral: hier eine Zeile (Kennung aus
   * `TRAIT_IDS`) und ein Eintrag im Labor-Katalog – kein Code in der Engine.
   */
  TRAIT_SHIFT: { kaempfer: 10, nervenbuendel: -10 } as Partial<Record<TraitId, number>>,
  /** je Leader bzw. Kapitän unter den Mitspielern auf dem Eis */
  SHIFT_LEADER: 5,
  /** Motivator-Trainer, für alle */
  SHIFT_MOTIVATOR: 5,
  /**
   * P-12 Psycho (a4b, Matthias 13.12.2026): Einschüchterung – Spielmoral der gegnerischen Feldspieler auf dem Eis sinkt um diesen Wert
   * × (200 − Nervenstärke) / 100 (nervenstark kaum, Nervenbündel doppelt); nicht, wenn auf beiden Seiten ein Psycho steht.
   * Ziel 10, eingeschaltet (T-14 E3.13). Spanne 0–20
   */
  PSYCHO_INTIMIDATE: 10,
  /** Rechengenauigkeit, keine eigene Spielwirkung: Spielwerte neu berechnen ab dieser Änderung der Spielmoral (Moralpunkte) */
  REFRESH_STEP: 0.5,
};
