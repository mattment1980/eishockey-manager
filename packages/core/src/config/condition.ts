/**
 * Stellschrauben: Fitness und Form.
 * Genutzt in: condition.ts.
 * Prüfen nach Änderung: pnpm check:params condition (zusätzlich: pnpm sim calibrate 10).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const COND = {
  /** Untergrenze der Fitness (0–100) nach Spiel, Training, Ereignis und Verletzung; der Tank im Spiel startet bei der Fitness, daher fällt er praktisch nie auf 0. Spanne 20–60 (T-12 B9) */
  FITNESS_MIN: 40,
  /** Fitnessverlust je Eiszeitminute (Feldspieler); 0,5 → 0,7 (M-01, 01.12.2026: Belastung soll spürbar sein) */
  DRAIN_PER_MIN: 0.7,
  /**
   * Überlastung (P-22 T-3, Matthias 12.12.2026): Zuschlag auf den Fitnessverlust nach dem Spiel für jede Eiszeitminute über der
   * normalen Eiszeit, je Position (Stammposition des Spielers). Zuschlag = OVERLOAD_PER_MIN × max(0, Minuten − Schwelle), mit demselben
   * Ausdauerfaktor wie DRAIN_PER_MIN; Torhüter nicht. Zweck: Wer seine Spieler über die normale Eiszeit hinaus spielen lässt (z. B. drei
   * Reihen: Sturm 1 ≈ 25 Min. statt 22), hat sie in den folgenden Spielen müder. Beispiel: Stürmer 25 Min. → +3 Punkte je Spiel (vor Ausdauer).
   * Spanne OVERLOAD_PER_MIN 0–4; Schwellen nach gemessener Eiszeit bei vier Reihen (Liga 1: Sturm 1 ≈ 22, Verteidigung 1 ≈ 25).
   */
  OVERLOAD_PER_MIN: 1.5,
  OVERLOAD_FROM_F: 23,
  OVERLOAD_FROM_D: 26,
  /** Fitnessverlust Torhüter je 60 Minuten */
  DRAIN_GOALIE: 9,
  /** Rückkehr der Form zur Mitte je Spiel */
  FORM_REVERT: 0.04,
  /** Rückkehr zur Mitte je Spieltag ohne Einsatz */
  FORM_REVERT_IDLE: 0.04,
  /**
   * Formausschlag nach einem Spiel = (Leistungsnote × FORM_PERF + Zufall) × Zug; die Leistungsnote (`FORM_EXP`) ist auf ±FORM_PERF_CAP begrenzt.
   * FORM_PERF: Formpunkte je Notenpunkt, Spanne 2–8 (4 → Streuung der Form ≈ 8; 6 → ≈ 11, sprunghafter, T-14 S3 P3).
   * FORM_NOISE: Breite des Zufalls (gleichverteilt ±FORM_NOISE/2) bei mittlerer Beständigkeit, Spanne 0–10.
   */
  FORM_PERF: 4,
  FORM_PERF_CAP: 2,
  FORM_NOISE: 6,
  /**
   * Beständigkeit (verdeckter Wert 0–200) → Schwankung: steady = STEADY_MAX − Beständigkeit / STEADY_DIV (1,4 launisch … 0,4 sehr beständig).
   * Die Note wirkt mit (STEADY_PERF_BASE + steady × (1 − STEADY_PERF_BASE)), der Zufall voll mit steady.
   */
  STEADY_MAX: 1.4, STEADY_DIV: 200, STEADY_PERF_BASE: 0.6,
  /**
   * Note gegen die Erwartung (`GRADES.REL.ON`, T-14 S3 P3): Formpunkte je Note Abstand zur Mittelnote `GRADES.REL.BASE`, linear;
   * kein eigener Zufall (die Note trägt die Schwankung des Spiels), Beständigkeit über STEADY_*. Geeicht auf Streuung der Form ≈ 11 (E3.18; Näherung aus `scripts/t14/noten-erwartung.ts`: Streuung je Spiel 0,90 → 5,3; Probelauf 1 Welt × 1 Saison ergab Streuung 13–14, daher × 11/13,8 → 4,2). Spanne 2–10.
   */
  FORM_GRADE_K: 2.7,
  /** Grenzen der Form nach einem Spiel; Spanne FORM_MIN 0–20, FORM_MAX 80–100 */
  FORM_MIN: 10, FORM_MAX: 90,
};

/**
 * Form gegen Erwartung (P-22 T-4, Matthias 12.12.2026, A-29): Die Leistungsnote nach dem Spiel misst tatsächlich gegen erwartet.
 * Erwartung je Spieler aus Qualität, gespielten Minuten und Stärkeabstand der Mannschaften (Anzeigepunkte, eigene − Gegner);
 * eine Quelle in `training/expectation.ts` (auch für Feed und Moral, P-12). Eigene Leistung zählt viel, Team-Effekte wenig.
 * Raten an berechneten Spielen der Testwelt eingestellt (mittlere Leistung je Gruppe ≈ 0).
 */
export const FORM_EXP = {
  /**
   * Bezug des Abstands Offensivwert − Abwehrwert des Gegners (Anzeigepunkte, Abwehr = Mittel der gegnerischen Feldspieler):
   * −0,5 = üblicher Stürmer (gemessen −0,41 bis −0,48 in allen drei Ligen). Der Gegner statt eines festen Bezugs macht die
   * Erwartung ligaunabhängig – vorher lag die Liga-1-Spitze dauerhaft unter ihr (Befund A-1). (P-22 T-8)
   */
  OFF_REF: -0.5,
  /**
   * Punkte je 60 Minuten beim Bezug: Stürmer, Verteidiger; × e^(PTS_Q × (Offensivwert − Abwehr Gegner − OFF_REF)) × e^(PTS_GAP × Stärkeabstand).
   * Grundwert und Steigung an 4 Welten jede gegen jede eingestellt (Saisonstart und Spieltag 26, `scripts/p22-diagnose-form.ts`,
   * Poisson-Anpassung bei festem PTS_GAP/XG_GAP, dann Grundwert −2 % und Steigung −0,02, sodass die Note je Liga und Drittel
   * mit der Begrenzung ±2 im Mittel ≈ 0 liegt). (P-22 T-8: vorher 1,65/0,18/0,87/0,02 gegen festen Bezug 10)
   */
  PTS60_F: 1.74, PTS_Q_F: 0.05, PTS60_D: 0.84, PTS_Q_D: 0.07, PTS_GAP: 0.18,
  /** xG je 60 Minuten, Aufbau wie Punkte (P-22 T-8: vorher 0,72/0,21/0,23/0) */
  XG60_F: 0.72, XG_Q_F: 0.08, XG60_D: 0.235, XG_Q_D: 0.08, XG_GAP: 0.17,
  /** Plus/Minus je 60 Minuten: PM_GAP × Stärkeabstand + PM_Q × (eigene Stärke − Stärke der eigenen Mannschaft) */
  PM_GAP: 0.9, PM_Q: 0.35,
  /** Siegerwartung = 1 / (1 + e^(−WIN_K × Stärkeabstand)); 0,575 = Umrechnung der Eichung (1 Stärkepunkt ≈ +14 Prozentpunkte) */
  WIN_K: 0.575,
  /** Gewichte der Bausteine (eigene Leistung stark, Team-Effekte schwach); Spannen 0–1,5 */
  W_PTS: 0.7, W_XG: 0.8, W_PM: 0.15, W_WIN: 0.25,
  /** Strafen: ab PIM_FROM Strafminuten Abzug PIM_HIT */
  PIM_FROM: 4, PIM_HIT: 0.3,
  /**
   * Torhüter: Leistung = (erwartete Gegentore − Gegentore) × GA_W, erst ab SV_MIN_SHOTS Schüssen. Erwartet = Summe der Torchancen
   * der Schüsse auf ihn, gerechnet mit seinem Nennwert (`xgaNominal` der Engine): Stärke der Schützen und Szenen stecken darin,
   * seine Tagesform nicht – wer über seinem Nennwert hält, gewinnt Form (wie die Feldspieler). GA_W 0,8 ≈ altes Gewicht 25 je
   * Fangquote bei ≈ 31 Schüssen (Spanne 0,4–1,5). (P-22 T-7, ersetzt SV_REF/SV_Q/SV_G_REF/SV_GAP)
   */
  GA_W: 0.8, SV_MIN_SHOTS: 8,
};

/**
 * Wirkungen von Charakterzügen auf Form, Fitness und Erholung (P-12 a4b, Entscheidungen Matthias 13.12.2026 im Zugkatalog `docs/p12-zugkatalog.md`).
 * Startwerte für die Kalibrierung (T-07). Ein neuer Zug mit Wirkung in diesem Bereich bekommt hier seine Zeile.
 */
export const COND_TRAITS = {
  /** Trainingsweltmeister: Formausschlag nach Spielen × FORM_SWING (1–2) */
  trainingsweltmeister: { FORM_SWING: 1.5 },
  /** Athlet: Fitness-Erholung × RECOVER (1–1,3). Abbau: DEV_TRAITS */
  athlet: { RECOVER: 1.15 },
  /** Partylöwe: am FREE_DAYS-ten spielfreien Tag in Folge einmal Fitness FITNESS und Moral MORALE (Feier); FITNESS −8–0, MORALE 0–5 */
  partyloewe: { FREE_DAYS: 2, FITNESS: -3, MORALE: 2 },
  /** Stiller Arbeiter: Formausschlag nach Spielen × FORM_SWING (0,4–1) */
  stillerArbeiter: { FORM_SWING: 0.6 },
};
