/**
 * Kostenposten der Vereine (Entscheidung Matthias 30.11.2026, Projekt `kostenstruktur.md`): statt eines Restpostens „Verwaltung“
 * hat jeder Posten einen echten Treiber. Mit der Liga skalieren nur Lizenz/Verband/Schiedsrichter und Reisen (Entfernung);
 * alles andere hängt an Gehältern, Zuschauern, Ticketumsatz, Kader, Verletzungen, Fanbasis bzw. Etat.
 * Dieselben Formeln nutzen Monatsbuch (economy.ts), Etatplanung, Saisonkalkulation (budget.ts) und Liquiditätsprognose.
 * Stellschrauben: config/economy.ts COSTS.
 */
import { medicalCostFactor, awayBelowMin } from './venue/effects.ts';
import { ROOMS } from './config/venue.ts';
import type { Club, World } from '@ehm/schema';
import { COSTS, E, INVEST } from './config/economy.ts';
import { levelOfClub } from './leagues.ts';
import { cityClassOf } from './stadium/catchment.ts';
import { injuryStatus } from './injuries.ts';
import { dealOf } from './sponsors/offers.ts';
import { toDisplay } from './ratings.ts';
import { updateClub } from './update.ts';
import { academyCost, youthTarget } from './academy.ts';
import { loanRates, venueUpkeep } from './venue/money.ts';

/** Sozialabgaben & Versicherung auf eine Gehaltssumme */
export const socialOf = (payroll: number) => payroll * COSTS.SOCIAL;

/**
 * Nachwuchs je Saison (S-01): Kosten der Akademie (Teams, Übungsleiter, Unterhalt, Wohnraum, Leistungszentrum, Ausrüstung, Raten).
 * KI-Vereine geben mindestens den bisherigen Betrag aus (Anteil am Etat × Vereinstyp × Investitionsstufe) – so bleiben
 * ihre Geldflüsse wie vor S-01 (Grobprüfung); der Rest steckt in Personal, das nicht einzeln geführt wird.
 */
export const youthPerSeason = (club: Club, season?: number) => {
  const academy = academyCost(club, season ?? 0).total;
  return club.controller.type === 'human' ? academy : Math.max(academy, youthTarget(club) * INVEST.COST[club.investments?.youth ?? 'normal']);
};

/** Spieltagsbetrieb eines Heimspiels (Ordner, Security, Sanitäter, Eis, Energie) */
export const gamedayCost = (spectators: number, highRisk: boolean) => (COSTS.GAMEDAY_BASE + spectators * COSTS.GAMEDAY_PER_FAN) * (highRisk ? COSTS.HIGH_RISK : 1);

/** Ticketing-Gebühren auf Ticketeinnahmen */
export const ticketFee = (tickets: number) => tickets * COSTS.TICKET_FEE;

/** Reisekosten je Auswärtsspiel nach Entfernung der Liga */
export const travelPerGame = (world: World, clubId: string) => E.TRAVEL_PER_GAME * (COSTS.DISTANCE[levelOfClub(world, clubId)] ?? 1);

/** Schiedsrichter je Heimspiel bzw. Lizenz/Verband je Saison nach Ligaebene */
/** Hallenmiete je Heimspiel: Plätze × Satz × Ligafaktor (städtische Eismiete in tieferen Ligen vergünstigt) */
/** Hallenmiete je Heimspiel; große Arenen kosten je Platz mehr (W-14) */
export const arenaPerGame = (world: World, club: Club) =>
  club.venue?.ownership === 'own' ? 0 : club.arena.capacity * E.ARENA_PER_SEAT * (E.ARENA_LEAGUE[levelOfClub(world, club.id)] ?? 1) * Math.max(1, Math.pow(club.arena.capacity / E.ARENA_SIZE_REF, E.ARENA_SIZE_EXP));

export const refereePerGame = (world: World, clubId: string) => COSTS.REFEREE[levelOfClub(world, clubId)] ?? COSTS.REFEREE[3];
export const licensePerSeason = (world: World, clubId: string) => COSTS.LICENSE[levelOfClub(world, clubId)] ?? COSTS.LICENSE[3];

/** Ausrüstung je Saison (Kadergröße; Ausrüster-Sponsor übernimmt einen Teil) */
export function equipmentPerSeason(world: World, club: Club): number {
  const roster = world.players.filter((p) => p.contract?.clubId === club.id);
  const n = roster.length || 26;
  const pay = roster.reduce((t, p) => t + (p.contract?.salary ?? 0), 0);
  return (n * COSTS.EQUIP_PER_PLAYER + pay * COSTS.EQUIP_SALARY_SHARE) * (dealOf(club, 'outfitter', world.season) ? 1 - COSTS.OUTFITTER_COVER : 1);
}

/** Geschäftsstelle und Marketing je Saison (am Etat = erwarteter Umsatz) */
export const officePerSeason = (club: Club) => COSTS.OFFICE_BASE + club.finances.budget * COSTS.OFFICE_SHARE;
/** Marketing: Anteil am Etat, in großen Städten teurer (W-14, Idee Matthias 02.12.2026) */
export const marketingPerSeason = (club: Club) => club.finances.budget * COSTS.MARKETING_SHARE * INVEST.COST[club.investments?.marketing ?? 'normal'] * INVEST.MARKETING_CITY[cityClassOf(club)];

/** Medizin & Reha im Monat: verletzte Spieler, guter Physio spart */
export function medicalMonth(world: World, club: Club): number {
  const injured = world.players.filter((p) => p.contract?.clubId === club.id && injuryStatus(p, world.date) === 'injured').length;
  const physio = world.staff.find((s) => s.contract?.clubId === club.id && s.role === 'physio');
  const skill = physio ? toDisplay(physio.ratings.medical) : 0;
  return injured * COSTS.MEDICAL_PER_INJURED * (1 - (skill / 20) * COSTS.PHYSIO_SAVE) * medicalCostFactor(club);
}

/** Erwartete Medizinkosten je Saison (≈ 1,2 Verletzte im Schnitt) */
export const expectedMedical = () => 1.2 * COSTS.MEDICAL_PER_INJURED * 12 * (1 - 0.5 * COSTS.PHYSIO_SAVE);

/** Feste Monatskosten (ohne Gehälter/Sozialabgaben und Spielkosten): Nachwuchs, Ausrüstung, Lizenz, Geschäftsstelle, Marketing */
export function fixedMonth(world: World, club: Club): { youth: number; equipment: number; license: number; office: number; marketing: number; venue: number; build: number } {
  return {
    youth: youthPerSeason(club, world.season) / 12,
    equipment: equipmentPerSeason(world, club) / 12,
    // Gästekabine unter der Mindeststufe der Liga (S-02a): Geldstrafe je Saison
    license: (licensePerSeason(world, club.id) + (awayBelowMin(club, levelOfClub(world, club.id)) ? ROOMS.AWAY_FINE[levelOfClub(world, club.id)] ?? 0 : 0)) / 12,
    office: officePerSeason(club) / 12,
    marketing: marketingPerSeason(club) / 12,
    // Halle (S-02a): Unterhalt der Anlagen bzw. der eigenen Halle, Kreditraten für Bauten
    venue: venueUpkeep(club).total / 12,
    build: loanRates(club.venue, world.season) / 12,
  };
}

export type InvestLevel = 'low' | 'normal' | 'high';
export const INVEST_LABEL: Record<InvestLevel, string> = { low: 'sparsam', normal: 'normal', high: 'kräftig' };

/** Investitionsstufe setzen (Eingabe des Managers; wirkt ab sofort auf die Kosten, Nachwuchs beim nächsten Jahrgang, Marketing zum Saisonwechsel) */
export function setInvestment(world: World, clubId: string, area: 'youth' | 'marketing', level: InvestLevel): World {
  return updateClub(world, clubId, (c) => ({ ...c, investments: { ...c.investments, [area]: level } }));
}
