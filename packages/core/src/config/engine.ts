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
} as const;

/**
 * Gesamtstärke eines Spielers (`overall`, Anzeige, Marktwert, KI-Kader, Aufstellung): Gewichte der Spielwerte je Position
 * (C = Center, W = Flügel, D = Verteidiger, G = Torhüter). Gewichte sind relativ (geteilt durch ihre Summe). Spanne je Gewicht 0–3.
 * Angriff und Einsatz sind an die gemessene Wirkung im Spiel angeglichen, Abwehr und Torhüter unverändert (T-12 B19 Option c,
 * P-26 E16, Preise je Spielwert in `docs/p26-entscheidungen.md`).
 */
/** Anteil des Torhüters an der Mannschaftsstärke (`teamStrength`, `dayStrength`), Rest Feldspieler nach Eiszeit. Gemessen trägt der Torhüter ein Fünftel der Feldspieler-Wirkung: 0,25 → 0,17 (T-12 B20, P-26 E16). Spanne 0,1–0,35 */
export const TEAM_GOALIE_SHARE = 0.17;

export const OVERALL_W = {
  C: { passing: 0.27, hockeyIQ: 0.78, puckHandling: 1.64, skating: 1.11, faceoffs: 0.76, shotAccuracy: 2.1, defPositioning: 1, anticipation: 1, workRate: 2.67, strength: 0.1, shotPower: 0.14, composure: 0.82, agility: 1.56, discipline: 0.4 },
  W: { shotAccuracy: 3.49, shotPower: 0.29, skating: 1.35, puckHandling: 1.64, passing: 0.16, hockeyIQ: 0.47, workRate: 3.33, strength: 0.14, defPositioning: 0.6, anticipation: 0.8, composure: 0.82, agility: 1.56, discipline: 0.4 },
  D: { defPositioning: 2, stickChecking: 1.2, shotBlocking: 1, strength: 0.21, skating: 1.04, passing: 0.19, hockeyIQ: 0.47, anticipation: 1.2, bodyChecking: 0.8, shotPower: 0.14, puckHandling: 0.88, agility: 1.56, discipline: 0.4 },
  G: { reflexes: 0.3, positioning: 0.3, glove: 0.1, blocker: 0.1, lowShots: 0.1, concentration: 0.1 },
} as { C: Record<string, number>; W: Record<string, number>; D: Record<string, number>; G: Record<string, number> };
