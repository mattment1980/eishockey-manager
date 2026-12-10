/**
 * Fansegmente (Wirtschaft D3, Entscheidung Matthias 30.11.2026):
 * drei Segmente – treue Fans, Gelegenheit & Familien, Business – mit Anteil an der Fanbasis und Loyalität (0–100).
 * Nicht an die Platzbereiche gekoppelt (es gibt auch sehr treue Sitzplatz-Fans).
 * Loyalität ist langfristig (ändert sich einmal je Saison), getrennt von der kurzfristigen Fanstimmung `mood.fans`.
 * Wirkung: Nachfrage (leicht), Treue im Misserfolg, Preisempfindlichkeit, Dauerkarten, Marktwert.
 * Stellschrauben: config/stadium.ts FANS.
 */
import { marketingLoyalty } from './business/effects.ts';
import type { Club, ClubFans, FanSegmentKey, World } from '@ehm/schema';
import { FANS } from './config/stadium.ts';
import { finalPlaceOf } from './leagues.ts';
import { clamp } from './rng.ts';
import { k18 } from './config/k18.ts';
import { ACTIONS } from './stadium/actions.ts';
import { contractedTo } from './update.ts';

export const FAN_SEGMENTS: FanSegmentKey[] = ['core', 'casual', 'business'];
export const FAN_SEGMENT_LABEL: Record<FanSegmentKey, string> = { core: 'Treue Fans', casual: 'Gelegenheit & Familien', business: 'Business' };
export const FAN_SEGMENT_TEXT: Record<FanSegmentKey, string> = {
  core: 'kommen fast immer, kaufen Dauerkarten, verzeihen Durststrecken – auf Steh- und Sitzplätzen',
  casual: 'kommen je nach Form, Gegner, Preis und Aktionen',
  business: 'Logen und Business-Plätze, eng mit den Sponsoren verbunden',
};

const r1 = (v: number) => Math.round(v * 10) / 10;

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

/**
 * Änderung der Segmente zum Saisonwechsel (Stand vor dem Wechsel, `move` = Auf-/Abstieg).
 * Treue Fans reagieren träge (Identifikation: Eigengewächse, Stimmung über die Saison), Gelegenheitsfans auf Erfolg und Erlebnis,
 * Business auf Erfolg und die Sponsorenstimmung. Leichte Rückkehr zum Startwert des Vereinstyps.
 */
export function fansChange(world: World, club: Club, move: 'up' | 'down' | null): { fans: ClubFans; notes: string[] } {
  const f = fansOf(club);
  const start = startFans(club.profile);
  const n = world.clubs.filter((c) => c.leagueId === club.leagueId).length || 14;
  const place = finalPlaceOf(world, club.id);
  const table = place ? (n / 2 + 0.5 - place) / n : 0; // −0,5 … +0,5
  const mood = (club.mood.fans - 50) / 50;
  const sponsors = (club.mood.sponsors - 50) / 50;
  const games = club.stadium.games.filter((g) => !g.playoffs);
  const atmo = games.length ? (games.reduce((t, g) => t + g.atmosphere, 0) / games.length - 55) / 45 : 0;
  const family = games.filter((g) => g.actionId && ACTIONS.find((a) => a.id === g.actionId)?.family).length;
  // K-18 Stufe 2 (B27): mit Förderlizenz zählen nur Eigengewächse, die für den Verein auflaufen (in der Aufstellung)
  const dressed = k18('COOP') && club.matchplan ? new Set([...club.matchplan.forwardLines.flat(), ...club.matchplan.defensePairs.flat(), ...club.matchplan.goalies]) : null;
  const homegrown = world.players.filter((p) => contractedTo(p, club.id) && p.youthClub === club.id && (!dressed || dressed.has(p.id))).length;
  const mv = (move === 'down' ? FANS.RELEGATION : move === 'up' ? FANS.PROMOTION : 0) + marketingLoyalty(world, club);
  const raw: Record<FanSegmentKey, number> = {
    core: mood * 4 + table * 4 + Math.min(3, homegrown * 0.5) + atmo * 2 + mv,
    casual: mood * 5 + table * 8 + Math.min(3, family * 0.5) + atmo * 3 + mv,
    business: table * 6 + sponsors * 4 + mv,
  };
  const notes: string[] = [];
  const next = { ...f };
  for (const k of FAN_SEGMENTS) {
    const step = clamp(raw[k] * FANS.RATE[k] + (start[k].loyalty - f[k].loyalty) * FANS.DRIFT, -FANS.MAX_STEP, FANS.MAX_STEP);
    const loyalty = r1(clamp(f[k].loyalty + step, 5, 95));
    if (Math.abs(loyalty - f[k].loyalty) >= 2) notes.push(`${FAN_SEGMENT_LABEL[k]} ${loyalty > f[k].loyalty ? 'treuer' : 'weniger treu'}`);
    next[k] = { ...f[k], loyalty };
  }
  // Anteile: Gelegenheitsfans wachsen mit Erfolg, schrumpfen bei Misserfolg (die anderen gleichen aus)
  const casual = clamp(f.casual.share + clamp(table * 2 * FANS.SHARE_STEP + (move === 'down' ? -FANS.SHARE_STEP : 0), -FANS.SHARE_STEP, FANS.SHARE_STEP), 0.3, 0.65);
  const rest = f.core.share + f.business.share;
  const k = (1 - casual) / Math.max(0.01, rest);
  next.casual = { ...next.casual, share: Math.round(casual * 1000) / 1000 };
  next.core = { ...next.core, share: Math.round(f.core.share * k * 1000) / 1000 };
  next.business = { ...next.business, share: Math.round((1 - next.casual.share - next.core.share) * 1000) / 1000 };
  return { fans: next, notes };
}
