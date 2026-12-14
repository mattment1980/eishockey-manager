/**
 * Schalter für Paket P-26 Engine-Korrekturen aus T-12 (Bau `docs/p26-bauanleitung.md`, Entscheidungen `docs/p26-entscheidungen.md`).
 * Aus = Spiel wie vor P-26 (Fingerabdruck gleich). Im Code nur über die Helfer in `base/p26.ts` lesen; nach dem Deploy wird der Schalter
 * abgebaut: `THR` und `K_G` wandern dann nach `K08.THR` / `K08.K_G`, die Pfade für „aus“ entfallen.
 */
export const P26 = {
  ON: false,
  /** Faktor auf alle Schusschwellen mit Schalter an (statt `K08.THR`); gleicht das Torniveau nach der Bedrängnis (B21) aus. Heikel (B15). Spanne 0,6–0,75 */
  THR: 0.68,
  /** Schütze gegen Torhüter mit Schalter an (statt `K08.K_G`); Ausgleich der Stärkekurve nach der Bedrängnis (B21, O-51). Spanne 0,04–0,08 */
  K_G: 0.07,
};
