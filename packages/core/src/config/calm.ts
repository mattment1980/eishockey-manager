/**
 * Lagebild „Ruhe im Verein“ (P-12 b2, R18): Umfeld, Führungslage, Ruhe. Doku `docs/ruhe-im-verein.md`.
 */
import type { ClubProfile } from '@ehm/schema';

export const CALM = {
  /**
   * Umfeldfaktor (I-28) je Vereinstyp: verstärkt Krisen und Euphorie (> 1) oder dämpft sie (< 1); fest am Verein, beim Weltaufbau vergeben.
   * Tradition: laute Fanszene, viel Presse; Mäzen: hängt an einer Person; promoted = junger Verein ohne gewachsene Fanszene (normal, Aufstiegseuphorie
   * kommt über die Führungslage); Konzern: professionelle Ruhe; Ausbildung: geringe Erwartungen (Matthias 13.12.2026). Spanne 0,6–1,5
   */
  ENV: { tradition: 1.25, patron: 1.1, promoted: 1.0, corporate: 0.85, development: 0.8 } as Record<ClubProfile, number>,
  /** Zufall je Verein um den Wert des Typs, gleichverteilt ± ENV_SPREAD. Spanne 0–0,3 */
  ENV_SPREAD: 0.15,
};
