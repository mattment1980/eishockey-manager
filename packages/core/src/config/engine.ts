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

