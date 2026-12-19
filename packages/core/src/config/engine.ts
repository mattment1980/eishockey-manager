/**
 * Spielnahe Werte außerhalb der Engine-Rechnung: Torhüterwechsel durch den Trainer, Heimvorteil aus den Zuschauern und Wirkung von
 * Form, Moral, Fitness und fremder Position auf die Leistung (`ratings.ts`). Die Stellschrauben der Engine selbst stehen in
 * `config/k08.ts` (`K08`). Prüfen nach Änderung: pnpm check:params engine.
 */
export const C = {
  /**
   * Torhüterwechsel durch den Trainer (M-02, Matthias 01.12.2026): nach so vielen Gegentoren des Starters kommt der Backup –
   * einmal je Spiel, für KI und Manager gleich (zusätzlich zur Coaching-Regel „Torhüterwechsel“).
   * Bis Minute AUTO_PULL_EARLY_UNTIL schon ab AUTO_PULL_GA_EARLY, danach bis AUTO_PULL_LATE_UNTIL ab AUTO_PULL_GA_LATE; später kein Wechsel mehr.
   */
  AUTO_PULL_GA_EARLY: 5,
  AUTO_PULL_EARLY_UNTIL: 40,
  AUTO_PULL_GA_LATE: 6,
  AUTO_PULL_LATE_UNTIL: 50,

  /**
   * Heimvorteil einer normalen Kulisse (Einheit der Zuschauerformel): Rückfall, wenn das Spiel keinen Heimvorteil übergeben bekommt;
   * Bezug für den Zug „Diva“ und Grundlage von `TEST.HOME_EDGE`. Die Wirkung im Spiel regelt allein `K08.HOME_K` (T-12 B17)
   */
  HOME: 0.04,
  /** Heimvorteil aus den Zuschauern (M12a): Grundwert + Menge (Auslastung 0–1) + Art (Stimmung 0–1) */
  HOME_BASE: 0.010,
  HOME_CROWD: 0.02,  // 0,025 → 0,02 (M-02, 01.12.2026: weniger Tagesform-Zufall → Heimvorteil wirkte stärker, Heimsiege 58 %)
  HOME_ATMOS: 0.017,

  /** Spieler auf fremder Position (Faktor auf die Leistung, siehe positionFit in ratings.ts) */
  POS_FIT_SIDE: 0.97,
  POS_FIT_C_TO_W: 0.96,
  POS_FIT_W_TO_C: 0.92,
  POS_FIT_CROSS: 0.85,
} as const;

/** Automatische Aufstellung durch den Co-Trainer (S-20, `autoMatchplan` und Ausfall-Ersatz in `lineup.ts`) */
export const LINEUP = {
  /** Fremde Position nur, wenn der Spieler dort (mit Positionsabzug) mindestens so viel besser ist als ein Spieler mit dieser Stammposition –
   *  in internen Punkten (10 = 1 Stärkepunkt der Anzeige). 20 = 2 Stärkepunkte (Matthias 01.12.2026); 0 = rein nach Stärke. Spanne 0–30 */
  OFF_POSITION_MARGIN: 20,
  /**
   * Eiszeitanteile bei 5 gegen 5 (Sturmreihen 1–4, Verteidigerpaare 1–3): Vorlagen der Aufstellung, `standard` gilt für die KI und als
   * Startwert des Managers. standard Sturm 0,34/0,30/0,22/0,14 → 0,31/0,29/0,23/0,17: Eiszeit Top-3-Stürmer Liga 1 24,1 → Ziel 20–22 min
   * (DEL), weniger Punkte an der Spitze (T-14 E2.39); Verteidiger 0,40/0,34/0,26 → 0,38/0,34/0,28: Top-3-Verteidiger 26,6 → 25,6 min
   * (Ziel 24–26) (T-14 E2.41). Je Zeile Summe 1.
   */
  SHARES: {
    balanced: { f: [0.28, 0.27, 0.24, 0.21], d: [0.36, 0.33, 0.31] },
    standard: { f: [0.31, 0.29, 0.23, 0.17], d: [0.38, 0.34, 0.28] },
    top: { f: [0.4, 0.32, 0.18, 0.1], d: [0.45, 0.33, 0.22] },
  } as Record<'balanced' | 'standard' | 'top', { f: number[]; d: number[] }>,
} as const;

/** Anteil des Torhüters an der Mannschaftsstärke (`teamStrength`, `dayStrength`), Rest Feldspieler. Wirkungskarte: Torhüter 13 % der Wirkung aller Positionen. Spanne 0,1–0,35 (T-14 E8.3) */
export const TEAM_GOALIE_SHARE = 0.13;
/** Anteil der Verteidiger an der Feldspieler-Stärke (Rest Stürmer); je Gruppe nach Eiszeit gewichtet. Wirkungskarte: Abwehr 33 % der Feldspieler-Wirkung (vorher fest 40 % nach Kopfzahl). Spanne 0,2–0,5 (T-14 E8.3) */
export const TEAM_DEF_SHARE = 0.33;

/**
 * Gesamtstärke eines Spielers (`overall`, Anzeige, Marktwert, KI-Kader, Aufstellung): Gewichte der Spielwerte je Position
 * (C = Center, W = Flügel, D = Verteidiger, G = Torhüter). Gewichte sind relativ (geteilt durch ihre Summe). Spanne je Gewicht 0–4.
 * Einfache Formel (Matthias 19.12.2026): Gewicht = Anteil des Werts an der Wirkung der Position laut Wirkungskarte in Prozent ÷ 10
 * (`scripts/wirkungskarte.ts` mit `KARTE_CW=1`, dann `scripts/t14-gewichte.ts`). Ausdauer zählt nicht (Tank = Zustand), Führung wirkt nicht im Spiel.
 * Der Center ist in der Engine Two-Way-Center (Bully, Deckung in der eigenen Zone), deshalb zählen seine Abwehrwerte mehr als beim Flügel. (T-14 E8.2)
 */
export const OVERALL_W = {
  C: { skating: 0.73, agility: 0.56, puckHandling: 0.77, passing: 0.52, shotPower: 0.48, shotAccuracy: 0.84, faceoffs: 0.18, defPositioning: 0.83, stickChecking: 0.66, bodyChecking: 0.53, shotBlocking: 0.43, strength: 0.34, hockeyIQ: 0.97, anticipation: 0.76, composure: 0.54, discipline: 0.61, workRate: 0.24 },
  W: { skating: 1.12, agility: 0.64, puckHandling: 0.94, passing: 0.76, shotPower: 0.52, shotAccuracy: 0.89, faceoffs: 0.02, defPositioning: 0.46, stickChecking: 0.41, bodyChecking: 0.38, shotBlocking: 0.28, strength: 0.35, hockeyIQ: 1.31, anticipation: 0.5, composure: 0.64, discipline: 0.44, workRate: 0.34 },
  D: { skating: 0.56, agility: 0.35, puckHandling: 0.47, passing: 0.63, shotPower: 0.36, shotAccuracy: 0.62, defPositioning: 1.26, stickChecking: 0.93, bodyChecking: 0.65, shotBlocking: 0.63, strength: 0.25, hockeyIQ: 0.82, anticipation: 0.97, composure: 0.38, discipline: 0.85, workRate: 0.25 },
  G: { reflexes: 3.19, positioning: 2.18, lowShots: 0.87, glove: 0.56, blocker: 0.56, reboundControl: 1.03, puckPlaying: 0.09, agility: 0.64, concentration: 0.63, composure: 0.24 },
} as { C: Record<string, number>; W: Record<string, number>; D: Record<string, number>; G: Record<string, number> };
