/**
 * Stellschrauben des Kommentars (reine Darstellung, keine Wirkung aufs Spiel). Prüfen: pnpm vitest run tests/commentary.test.ts.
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
};
