/**
 * Fansegmente (Wirtschaft D3, Entscheidung Matthias 30.11.2026):
 * drei Segmente – treue Fans, Gelegenheit & Familien, Business – mit Anteil an der Fanbasis und Loyalität (0–100).
 * Nicht an die Platzbereiche gekoppelt (es gibt auch sehr treue Sitzplatz-Fans).
 * Loyalität ist langfristig (ändert sich einmal je Saison), getrennt von der kurzfristigen Fanstimmung `mood.fans`.
 * Wirkung: Nachfrage (leicht), Treue im Misserfolg, Preisempfindlichkeit, Dauerkarten, Marktwert.
 * Stellschrauben: config/stadium.ts FANS.
 */
import type { Club, ClubFans, FanSegmentKey } from '@ehm/schema';
import { FANS } from '../config/stadium.ts';
import { clamp } from '../base/index.ts';

export const FAN_SEGMENTS: FanSegmentKey[] = ['core', 'casual', 'business'];
export const FAN_SEGMENT_LABEL: Record<FanSegmentKey, string> = { core: 'Treue Fans', casual: 'Gelegenheit & Familien', business: 'Business' };
export const FAN_SEGMENT_TEXT: Record<FanSegmentKey, string> = {
  core: 'kommen fast immer, kaufen Dauerkarten, verzeihen Durststrecken – auf Steh- und Sitzplätzen',
  casual: 'kommen je nach Form, Gegner, Preis und Aktionen',
  business: 'Logen und Business-Plätze, eng mit den Sponsoren verbunden',
};

/** Startwerte nach Vereinstyp */
export function startFans(profile: Club['profile']): ClubFans {
  const s = FANS.START[profile];
  return { core: { share: s.core[0], loyalty: s.core[1] }, casual: { share: s.casual[0], loyalty: s.casual[1] }, business: { share: s.business[0], loyalty: s.business[1] } };
}

/** Fansegmente des Vereins (fehlen sie noch: Startwerte nach Vereinstyp) */
export const fansOf = (club: Club): ClubFans => club.fans ?? startFans(club.profile);

/** Gewichtete Loyalität aller Fans (0–100, 50 = neutral) */
export function fanLoyalty(club: Club): number {
  const f = fansOf(club);
  return FAN_SEGMENTS.reduce((t, k) => t + f[k].share * f[k].loyalty, 0) / Math.max(0.01, FAN_SEGMENTS.reduce((t, k) => t + f[k].share, 0));
}

/** Treue im Misserfolg: Anteil, um den negative Sportfaktoren der Nachfrage gedämpft werden (0–~0,35) */
export function fanCushion(club: Club): number {
  const c = fansOf(club).core;
  return clamp(c.share * (c.loyalty / 100) * FANS.CUSHION, 0, 0.6);
}

/** Qualitative Stufe einer Loyalität (Anzeige) */
export function loyaltyLabel(v: number): string {
  return v >= 80 ? 'eingeschworen' : v >= 65 ? 'sehr treu' : v >= 52 ? 'treu' : v >= 40 ? 'wechselhaft' : v >= 28 ? 'launisch' : 'kaum gebunden';
}

