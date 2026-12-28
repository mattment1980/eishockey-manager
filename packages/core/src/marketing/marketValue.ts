/**
 * Marktwert eines Vereins (Deployment 2 Wirtschaft, Entscheidung Matthias 30.11.2026):
 * Ligabasis × Standort × Vereinstyp × Fanbasis × Erfolg × Image – Grundlage der Sponsorenangebote und damit des Etats.
 * Stellschrauben: config/economy.ts MARKET_VALUE.
 */
import { businessImage } from '../business/index.ts';
import { pressImage, comfortImage } from '../base/index.ts';
import type { CityClass, Club, World } from '@ehm/schema';
import { MARKET_VALUE as MV } from '../config/economy.ts';
import { compOf, k22Income } from '../base/index.ts';
import { fanLoyalty, loyaltyLabel } from './fans.ts';
import { phasedByLevel } from '../competition/index.ts';
import { cityClassOf } from '../business/index.ts';
export { cityClassOf };
import { sponsorManager, sponsorWork } from '../people/index.ts';

/** Standort-Faktor (fester Wert aus dem Editor hat Vorrang) */
export function locationFactor(club: Club): number {
  if (club.location?.factor) return club.location.factor;
  return 1 + (MV.CITY[cityClassOf(club)] - 1) * MV.SPREAD;
}

/** Erfolg der letzten Saisons: relative Endplatzierung (1 = Erster, 0 = Letzter), gewichtet; ohne Archiv 0,5 */
export function successScore(world: World, clubId: string): number {
  const seasons = world.archive
    .filter((a) => a.finalStandings?.includes(clubId))
    .sort((a, b) => b.season - a.season)
    .slice(0, MV.SUCCESS_WEIGHTS.length);
  if (!seasons.length) return 0.5;
  let sum = 0, w = 0;
  seasons.forEach((a, i) => {
    const n = a.finalStandings!.length;
    const place = a.finalStandings!.indexOf(clubId);
    sum += (n > 1 ? 1 - place / (n - 1) : 0.5) * MV.SUCCESS_WEIGHTS[i];
    w += MV.SUCCESS_WEIGHTS[i];
  });
  return sum / w;
}

/** Erfolg gemessen am Saisonziel der letzten Saisons (K-22 L22): Ziel erreicht = 1; fehlende Saisons zählen wie ein erreichtes Ziel */
export const goalSuccess = (club: Club): number =>
  1 + Math.max(-MV.GOAL_MAX, Math.min(MV.GOAL_MAX, club.goalRecord.slice(0, MV.SUCCESS_WEIGHTS.length).reduce((t, r, i) => t + r.diff * MV.SUCCESS_WEIGHTS[i], 0) * MV.GOAL_STEP));

export interface MarketValue {
  total: number;
  league: number;
  location: number;
  type: number;
  fans: number;
  success: number;
  image: number;
  /** Sponsorenarbeit (Sponsorenmanager) */
  work: number;
}

/** Marktwert (Sponsoring-Potenzial pro Saison) mit Aufschlüsselung */
export function marketValue(world: World, club: Club): MarketValue {
  // M-06: nach einem Aufstieg stufenweise (PROMOTION.PHASE)
  const league = phasedByLevel(world, club.id, (lv) => MV.LEAGUE_BASE[lv] ?? MV.LEAGUE_BASE[4]);
  const location = locationFactor(club);
  const type = MV.TYPE[club.profile];
  const fans = 1 + (club.fanBase - 50) * MV.FANS + (fanLoyalty(club) - 50) * MV.FANS_LOYALTY;
  const success = k22Income() ? goalSuccess(club) : 1 + (successScore(world, club.id) - 0.5) * MV.SUCCESS;
  // Image: „Stadionerlebnis“ aus dem Komfort der Halle (S-02a); später Vereinsereignisse
  // Halle (S-02a) und Betrieb (S-02b: Marketing, Medienteam)
  const image = comfortImage(club) * pressImage(club) * businessImage(world, club);
  const work = sponsorWork(world, club.id);
  return { total: Math.round((league * location * type * fans * success * image * work) / 1000) * 1000, league, location, type, fans, success, image, work };
}

const LEVELS = [
  { label: 'Sehr hoch', text: 'Die Sponsoren stehen Schlange.' },
  { label: 'Hoch', text: 'Partner kommen gern von selbst auf euch zu.' },
  { label: 'Gut', text: 'Eine solide Basis für Partnerschaften.' },
  { label: 'Mittel', text: 'Partner wollen überzeugt werden.' },
  { label: 'Niedrig', text: 'Es braucht viel Überzeugungsarbeit.' },
  { label: 'Sehr niedrig', text: 'Ihr müsst Klinken putzen gehen.' },
] as const;

export interface MarketFactorView { key: 'location' | 'type' | 'fans' | 'success' | 'work'; label: string; effect: 'plus' | 'neutral' | 'minus'; note: string }
export interface MarketRating { level: number; label: string; text: string; factors: MarketFactorView[] }

function workNote(world: World, club: Club): string {
  const spm = sponsorManager(world, club.id);
  if (!spm) return 'kein Sponsorenmanager';
  return `Sponsorenmanager ${spm.staff.lastName} (${spm.skill >= 15 ? 'sehr gut vernetzt' : spm.skill >= 11 ? 'gut vernetzt' : spm.skill >= 7 ? 'solide' : 'noch unerfahren'})`;
}

export const CITY_CLASS_TEXT: Record<CityClass, string> = { A: 'Großstadt mit großer Wirtschaftskraft', B: 'Großstadt', C: 'kleinere Großstadt', D: 'Mittelstadt', E: 'Kleinstadt' };
const TYPE_TEXT: Record<Club['profile'], string> = { tradition: 'Traditionsverein mit Strahlkraft', corporate: 'Konzern im Rücken', patron: 'Mäzen-Verein', development: 'Ausbildungsverein', promoted: 'Aufsteiger – noch wenig bekannt' };

/** Qualitative Einschätzung des Marktwerts für die Anzeige (Zahlen bleiben verborgen) */
export function marketRating(world: World, club: Club): MarketRating {
  const mv = marketValue(world, club);
  const ratio = mv.total / mv.league;
  const i = MV.RATING.findIndex((t) => ratio >= t);
  const level = i < 0 ? LEVELS.length - 1 : i;
  const eff = (v: number): MarketFactorView['effect'] => (v >= 1 + MV.FACTOR_NEUTRAL ? 'plus' : v <= 1 - MV.FACTOR_NEUTRAL ? 'minus' : 'neutral');
  const rel = k22Income();
  const hasHistory = rel ? club.goalRecord.length > 0 : world.archive.some((a) => a.finalStandings?.includes(club.id)) || !!compOf(world, club.id)?.finished;
  const factors: MarketFactorView[] = [
    { key: 'location', label: 'Standort', effect: eff(mv.location), note: `${club.city}: ${CITY_CLASS_TEXT[cityClassOf(club)]}` },
    { key: 'type', label: 'Vereinstyp', effect: eff(mv.type), note: TYPE_TEXT[club.profile] },
    { key: 'fans', label: 'Fanbasis', effect: eff(mv.fans), note: `${club.fanBase >= 60 ? 'große' : club.fanBase >= 40 ? 'mittelgroße' : 'kleine'} Anhängerschaft, ${loyaltyLabel(fanLoyalty(club))}` },
    { key: 'work', label: 'Sponsorenarbeit', effect: eff(mv.work), note: workNote(world, club) },
    { key: 'success', label: 'Erfolg', effect: eff(mv.success), note: !hasHistory ? 'noch keine Bilanz' : mv.success >= 1 + MV.FACTOR_NEUTRAL ? (rel ? 'Saisonziele übertroffen' : 'starke letzte Jahre') : mv.success <= 1 - MV.FACTOR_NEUTRAL ? (rel ? 'Saisonziele verfehlt' : 'schwache letzte Jahre') : rel ? 'Saisonziele im Rahmen erreicht' : 'durchwachsene letzte Jahre' },
  ];
  return { level: level + 1, label: LEVELS[level].label, text: LEVELS[level].text, factors };
}
