/**
 * Vereinsprestige gegen die Erwartung der Vereinsführung (P-23 V2–V7, V12, V17, B1, B4, B5). Erwartung nur aus sportlichem Erfolg:
 * Saisonwert = Siegquote der Hauptrunde × `SEASON_WIN` + Playoff-Punkte, mal Faktor der Ligaebene; die Erwartung rückt je Saison um
 * `CLAIM_ADAPT` Richtung Saisonwert. Prestige = Grundausstattung (anteilig nach Lizenzauflagen) + VIP/Komfort + Vereinsgelände.
 * Rückstand über `TRUST_TOL` kostet Vertrauen je Jahr in Folge. Keine Wirkung auf die Spielmechanik (V1).
 */
import type { Club } from '@ehm/schema';
import { GROUNDS as G } from '../config/grounds.ts';
import { groundsPrestige, licenceCount, venueShortfalls } from '../arena/index.ts';
import { hash01 } from '../base/index.ts';
import { PRESTIGE_QUOTES } from '../content/grounds/texts.ts';

/** Saisonwert 0–100 (Abstieg = Stufe −1 zählt wie 0, B5); Faktor der Ligaebene, in der gespielt wurde */
export function seasonValue(winShare: number, level: number, leagueLevel: number): number {
  const f = G.LEAGUE_FACTOR[Math.min(leagueLevel, G.LEAGUE_FACTOR.length) - 1];
  return (winShare * G.SEASON_WIN + G.SEASON_PLAYOFF[Math.max(0, Math.min(level, G.SEASON_PLAYOFF.length - 1))]) * f;
}

/** Grundausstattung: `BASE_POINTS` × Anteil der erfüllten Auflagen der Ligaebene `BASE_LEVEL` (B1; Verein ohne Hallendaten voll) */
export function basePrestige(club: Club): number {
  const n = licenceCount(G.BASE_LEVEL);
  return n ? G.BASE_POINTS * (1 - venueShortfalls(club, G.BASE_LEVEL).length / n) : G.BASE_POINTS;
}

/** Prestige des Vereins: Grundausstattung, VIP und Komfort ab `HALL_FROM` (V17), Vereinsgelände mit Zustand */
export function clubPrestige(club: Club): number {
  const v = club.venue;
  const hall = v ? (v.facilities.vip >= G.HALL_FROM ? G.HALL_POINTS : 0) + (v.comfort >= G.HALL_FROM ? G.HALL_POINTS : 0) : 0;
  return basePrestige(club) + hall + groundsPrestige(club);
}

/** Erwartung des Vereins (fehlt = Startwert, V23) */
export const prestigeClaimOf = (club: Club): number => club.lead?.prestigeClaim ?? G.CLAIM_START;

/**
 * Saisonbilanz Ansehen: neue Erwartung, Jahre in Folge über der Toleranz, Vertrauensabzug, Zeile für den Bericht (in Worten, V26).
 * `rest`: Aufsteiger oder Sanierungsfall – kein Abzug, Jahre zurück auf 0; die Erwartung wird trotzdem fortgeschrieben.
 */
export function prestigeReview(club: Club, winShare: number, level: number, leagueLevel: number, rest: boolean): {
  claim: number; years: number; delta: number; line: { label: string; text: string; tone: 'good' | 'bad' } | null;
  /** Warnung der Vereinsführung gegeben (einmal je Verein, V26): bleibt gesetzt */
  warned: boolean;
} {
  const was = club.lead?.prestigeWarned ?? false;
  const old = prestigeClaimOf(club);
  const claim = Math.round((old + (seasonValue(winShare, level, leagueLevel) - old) * G.CLAIM_ADAPT) * 10) / 10;
  const gap = claim - clubPrestige(club);
  if (!rest && gap > G.TRUST_TOL) {
    const years = (club.lead?.prestigeYears ?? 0) + 1;
    const cost = G.TRUST_PER_YEAR * Math.min(years, G.TRUST_MAX_YEARS);
    return { claim, years, delta: -cost, warned: true, line: { label: 'Ansehen', text: `Das Vereinsgelände bleibt hinter dem Ansehen des Vereins zurück (Vertrauen −${cost})`, tone: 'bad' } };
  }
  const line = gap <= 0 && claim > G.BASE_POINTS ? { label: 'Ansehen', text: 'Das Vereinsgelände passt zum Ansehen des Vereins', tone: 'good' as const } : null;
  return { claim, years: 0, delta: 0, line, warned: was };
}

/** Zitat der Vereinsführung zum Vereinsgelände (Variante fest je Verein und Saison) */
export const prestigeQuote = (clubId: string, season: number): string =>
  PRESTIGE_QUOTES[Math.floor(hash01(`${clubId}:ansehen:${season}`) * PRESTIGE_QUOTES.length)];

/**
 * Stand „Ansehen des Vereins“ für die Anzeige (V18): Prestige und Erwartung als Anteil der Skala 0–100 (Balken und Marke, ohne Zahlen),
 * Satz in Worten nach dem Abstand. `years` = Jahre in Folge über der Toleranz.
 */
export function prestigeStand(club: Club, season: number): { bar: number; mark: number; title: string; text: string; tone: 'good' | 'mixed' | 'bad' } {
  const claim = prestigeClaimOf(club);
  const have = clubPrestige(club);
  const gap = claim - have;
  const years = club.lead?.prestigeYears ?? 0;
  const bar = Math.min(1, have / 100), mark = Math.min(1, claim / 100);
  if (gap > G.TRUST_TOL)
    return { bar, mark, tone: 'bad', title: 'Die Vereinsführung erwartet mehr', text: `${prestigeQuote(club.id, season)}${years > 1 ? ` Im ${years}. Jahr in Folge.` : ''}` };
  if (gap > 0)
    return { bar, mark, tone: 'mixed', title: 'Noch im Rahmen', text: 'Die Vereinsführung wünscht sich auf Dauer mehr Repräsentation.' };
  if (claim > G.BASE_POINTS)
    return { bar, mark, tone: 'good', title: 'Das Gelände passt zum Ansehen', text: 'Die Vereinsführung ist zufrieden mit dem Auftritt des Vereins.' };
  return { bar, mark, tone: 'good', title: 'Keine besonderen Erwartungen', text: 'Erst anhaltender Erfolg in der ersten Liga weckt Ansprüche an das Vereinsgelände.' };
}
