/** Kreditraten der Bauten je Saison: Halle (nach Art) und Akademie. Grenzen: `VENUE.LOAN_MAX_*`, `AI_VENUE.LOAN_*` (T-14 E3, W2) */
import type { Club, ClubVenue, VenueLoan } from '@ehm/schema';

/** Raten der Halle in einer Saison; mit `kind` nur diese Art */
export const loanRates = (v: ClubVenue, season: number, kind?: VenueLoan['kind']): number =>
  v.loans.filter((l) => l.fromSeason <= season && l.untilSeason >= season && (!kind || l.kind === kind)).reduce((t, l) => t + l.perYear, 0);

/** Raten der Akademie; ein laufender Bau zählt ab dem Auftrag */
export const academyRates = (club: Club, season: number): number => club.academy.loans.filter((l) => l.untilSeason >= season).reduce((t, l) => t + l.perYear, 0);

/** Raten aller Bauten von Halle und Akademie */
export const buildRates = (club: Club, season: number): number => loanRates(club.venue, season) + academyRates(club, season);
