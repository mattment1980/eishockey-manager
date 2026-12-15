/**
 * Schalter für Paket P-26 Engine-Korrekturen aus T-12 (Bau `docs/p26-bauanleitung.md`, Entscheidungen `docs/p26-entscheidungen.md`).
 * Aus = Spiel wie vor P-26 (Fingerabdruck gleich). Im Code nur über die Helfer in `base/p26.ts` lesen; nach dem Deploy wird der Schalter
 * abgebaut: Die Werte unten wandern dann in `K08` (gleiche Namen), die Pfade für „aus“ entfallen.
 */
export const P26 = {
  ON: false,
  /** Faktor auf alle Schusschwellen mit Schalter an (statt `K08.THR`); gleicht das Torniveau nach Bedrängnis und leerem Tor aus. Heikel (B15). Kalibriert 15.12.2026 (E15). Spanne 0,6–0,75 */
  THR: 0.68,
  /** Schütze gegen Torhüter mit Schalter an (statt `K08.K_G` 0,07); Ausgleich der Stärkekurve nach der Bedrängnis (B21, O-51), kalibriert 15.12.2026 (E15). Spanne 0,04–0,08 */
  K_G: 0.049,
  /** Torhüter raus bei 1 Tor Rückstand in den letzten PULL1 s, bei 2–3 Toren in den letzten PULL2 s (statt `K08.PULL1`/`PULL2`, B1). Spannen 45–120 / 90–200 */
  PULL1: 90, PULL2: 150,
  /**
   * Tor ins leere Tor ohne Schuss nach gelungenem Aufbau / nach Konter (statt `K08.EN_BO`/`EN_CNT`). Mit B1 fällt jedes Tor ins leere Tor aus
   * einem Schuss; die Abkürzungen ohne Schuss entfallen (0). Spanne 0–0,2 / 0–0,7
   */
  EN_BO: 0, EN_CNT: 0,
  /** Anteil des Torhüters an der Mannschaftsstärke mit Schalter an (statt `TEAM_GOALIE_SHARE` 0,25), T-12 B20: gemessen trägt der Torhüter
   *  ein Fünftel der Feldspieler-Wirkung (alle Werte +10 %: 3,6 gegen 18,0 Punkte). Spanne 0,1–0,35 */
  GOALIE_SHARE: 0.17,
};

/**
 * Gewichte der Gesamtstärke mit Schalter an (statt `OVERALL_W`), T-12 B19 Option (c): Angriff und Einsatz an die gemessene Wirkung im
 * Spiel angeglichen (Preise je Spielwert nach B21), Abwehrwerte (Stellungsspiel, Stockarbeit, Antizipation, Blocken, Checks) und
 * Torhüter unverändert – dort wirkt die Engine (B21) bzw. folgt eine Engine-Änderung. Herleitung `docs/p26-entscheidungen.md` E16.
 * Beim Abbau des Schalters nach `OVERALL_W` übernehmen.
 */
export const P26_OVERALL_W = {
  C: { passing: 0.27, hockeyIQ: 0.78, puckHandling: 1.64, skating: 1.11, faceoffs: 0.76, shotAccuracy: 2.1, defPositioning: 1, anticipation: 1, workRate: 2.67, strength: 0.1, shotPower: 0.14, composure: 0.82, agility: 1.56, discipline: 0.4 },
  W: { shotAccuracy: 3.49, shotPower: 0.29, skating: 1.35, puckHandling: 1.64, passing: 0.16, hockeyIQ: 0.47, workRate: 3.33, strength: 0.14, defPositioning: 0.6, anticipation: 0.8, composure: 0.82, agility: 1.56, discipline: 0.4 },
  D: { defPositioning: 2, stickChecking: 1.2, shotBlocking: 1, strength: 0.21, skating: 1.04, passing: 0.19, hockeyIQ: 0.47, anticipation: 1.2, bodyChecking: 0.8, shotPower: 0.14, puckHandling: 0.88, agility: 1.56, discipline: 0.4 },
  G: { reflexes: 0.3, positioning: 0.3, glove: 0.1, blocker: 0.1, lowShots: 0.1, concentration: 0.1 },
} as { C: Record<string, number>; W: Record<string, number>; D: Record<string, number>; G: Record<string, number> };
