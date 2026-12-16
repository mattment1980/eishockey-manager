/**
 * Lizenzauflagen der Halle je Liga (S-02b, Matthias 03.12.2026): Mindeststufen für Räume und Komfort. Blattdatei (Schema, Config).
 * Nach einem Aufstieg Zeit bis zum Ende der ersten Saison (`venue.licenceUntil`), danach Strafe je fehlender Auflage und Saison.
 * Die Gästekabine hat ihre eigene Regel (ROOMS.AWAY_MIN, S-02a).
 */
import type { Club, Facility } from '@ehm/schema';
import { ROOMS } from '../../config/venue.ts';

export interface Shortfall { key: Facility | 'comfort'; have: number; need: number }

/** Fehlende Auflagen einer Halle für eine Ligaebene (laufende Baustellen bis zur Zielstufe zählen als erfüllt) */
export function venueShortfalls(club: Club, level: number): Shortfall[] {
  const v = club.venue;
  if (!v?.blocks.length) return [];
  const planned = (key: string, need: number) => v.builds.some((b) => b.key === key && b.to >= need);
  const out: Shortfall[] = [];
  for (const [f, need] of Object.entries(ROOMS.LICENCE_ROOMS[level] ?? {}) as [Facility, number][]) {
    if (v.facilities[f] < need && !planned(`facility:${f}`, need)) out.push({ key: f, have: v.facilities[f], need });
  }
  const c = ROOMS.LICENCE_COMFORT[level] ?? 0;
  if (v.comfort < c && !planned('comfort', c)) out.push({ key: 'comfort', have: v.comfort, need: c });
  return out;
}

/** Zahl der Lizenzauflagen einer Ligaebene (Räume und Komfort) – Nenner zu `venueShortfalls` */
export const licenceCount = (level: number): number => Object.keys(ROOMS.LICENCE_ROOMS[level] ?? {}).length + (ROOMS.LICENCE_COMFORT[level] ? 1 : 0);

/** Frist läuft noch (bis einschließlich Saison `licenceUntil`) */
export const licenceGrace = (club: Club, season: number) => club.venue?.licenceUntil == null || season <= club.venue.licenceUntil;

/** Strafe je Saison für fehlende Auflagen (0 in der Frist) */
export const licenceFine = (club: Club, level: number, season: number) =>
  licenceGrace(club, season) ? 0 : venueShortfalls(club, level).length * (ROOMS.LICENCE_FINE[level] ?? 0);
