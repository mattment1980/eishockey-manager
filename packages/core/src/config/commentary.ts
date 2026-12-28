/**
 * Stellschrauben des Kommentars (reine Darstellung, keine Wirkung aufs Spiel). Prüfen: pnpm vitest run tests/media/commentary.test.ts.
 */
export const COMMENTARY = {
  /** Abgefälscht: Schuss von der Linie, vorher eine gewonnene Torraum-Szene derselben Seite (Spanne 0–1; Matthias 06.12.2026) */
  DEFLECT_CHANCE_POINT: 0.35,
  /** Tip: Schuss aus dem Torraum nach Pass – der Schütze fälscht den Schuss des Passgebers ab (0–1) */
  DEFLECT_CHANCE_TIP: 0.30,
  /** Zeitlupe ab dieser Torchance (xG) bei gehaltenen oder vorbei gegangenen Schüssen (0,1–0,3) */
  SLOWMO_XG: 0.18,
  /** Höchstens so viele Szenen der Kette werden erzählt (die letzten), Rest übersprungen (1–4). Zeitlupe höchstens ~10 s (Matthias 07.12.2026) */
  SLOWMO_SCENES: 2,
  /** Eigenschaftssatz nach einem Tor: Wahrscheinlichkeit, wenn der Schütze eine passende Eigenschaft hat (0–1) */
  TRAIT_LINE: 0.35,
  /** Ticker: höchstens so viele Momentum-Zeilen je Spiel und Mindestabstand (Spielsekunden) */
  MOMENTUM_LINES: 4, MOMENTUM_GAP: 300,
  /** Ticker: harte Checks (Zeilen je Spiel, Chance je hartem Check) */
  HARD_HIT_LINES: 2, HARD_HIT_CHANCE: 0.2,
  /** Ticker: Zeile „Powerplay für …“ nach einer Strafe (Chance) */
  PP_START_CHANCE: 0.25,
  /** Ticker: Drittelfazit nach der Drittel-Endzeile (Chance) */
  PERIOD_SUMMARY_CHANCE: 0.6,
  /**
   * P-22 Zustand (reine Darstellung, die Engine markiert nur mit keepEvents): große Momente je Mannschaft höchstens einmal je Spiel.
   * „Jetzt erst recht“: ab STATE_TROTZ_DEFICIT Toren Rückstand hebt die Lage die Spielmoral der Reihe auf dem Eis im Schnitt um STATE_MOOD_PTS.
   * Einbruch: ab STATE_COLLAPSE_DEFICIT Toren Rückstand senkt sie sie um STATE_MOOD_PTS. Müde Beine: im Schlussdrittel hat die Reihe auf dem Eis
   * im Schnitt mindestens STATE_TIRED_PTS Fitnesspunkte seit Spielbeginn verloren UND ihr Tank liegt im Schnitt höchstens bei STATE_TIRED_MAX
   * (Verlust und absoluter Stand, Matthias 12.12.2026). Duell-Gründe: Spielmoral ±STATE_DUEL_MOOD, Tank −STATE_DUEL_TIRED.
   */
  STATE_TROTZ_DEFICIT: 2, STATE_COLLAPSE_DEFICIT: 3, STATE_MOOD_PTS: 6, STATE_TIRED_PTS: 8, STATE_TIRED_MAX: 90, STATE_DUEL_MOOD: 5, STATE_DUEL_TIRED: 3,
  /** Ticker: höchstens so viele Zustands-Zeilen je Spiel (alle Mannschaften) */
  STATE_LINES: 3,
  /** Ticker (P-22 T-5): höchstens so viele Zeilen zum Spielstand je Spiel („wirft alles nach vorne“ ab 2 Toren Rückstand, „schaltet zurück“ bei klarer Führung) */
  SCORE_LINES: 2,
};
