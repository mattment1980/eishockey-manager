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
import { injuryStatus } from './injuries.ts';
import { dealOf } from './sponsors/offers.ts';
import { toDisplay } from './ratings.ts';
import { updateClub } from './update.ts';
import { academyCost, youthTarget } from './academy.ts';
import { loanRates, venueUpkeep } from './venue/money.ts';
import { EQUIPMENT } from './config/business.ts';
import { licenceFine } from './venue/requirements.ts';
import { adminEfficiency, bizOf, keeperAmp, outfitterCover } from './business/effects.ts';
import { adminPerSeason, fanCarePerSeason, marketingCost, mediaTeamCost, salesPerSeason, securityCost, tripOf, averageTrip } from './business/costs.ts';

/** Sozialabgaben & Versicherung auf eine Gehaltssumme */
export const socialOf = (payroll: number) => payroll * COSTS.SOCIAL;

/**
 * Nachwuchs je Saison (S-01): Kosten der Akademie (Teams, Übungsleiter, Unterhalt, Wohnraum, Leistungszentrum, Ausrüstung, Raten).
 * KI-Vereine bauen ihre Akademie nach Vereinstyp aus (data/academy.ts); solange `COSTS.AI_YOUTH_FLOOR` an ist, zahlen sie mindestens den
 * früheren Richtwert (Anteil am Etat × Typ × Stufe), sonst nur die Akademie.
 */
export const youthPerSeason = (club: Club, season?: number) => {
  const academy = academyCost(club, season ?? 0).total;
  // Strategie „Nachwuchs auf dem Minimum“ (Simulationsumgebung): kein Mindestbetrag, nur die Akademie
  return COSTS.AI_YOUTH_FLOOR && club.controller.type !== 'human' && club.controller.policy?.youth !== 'min' ? Math.max(academy, youthGuide(club)) : academy;
};
/** Früherer Richtwert der KI-Nachwuchskosten (Anteil am Etat × Vereinstyp × Stufe) – nur noch Planungsgröße der KI-Akademie */
export const youthGuide = (club: Club) => youthTarget(club) * INVEST.COST[club.investments?.youth ?? 'normal'];

/** Spieltagsbetrieb eines Heimspiels (Eis, Energie, Sanitäter, Einlass); Security getrennt (S-02b: `securityCost`). Einkauf über die Verwaltung */
export const gamedayCost = (spectators: number, highRisk: boolean, club?: Club) => (COSTS.GAMEDAY_BASE + spectators * COSTS.GAMEDAY_PER_FAN) * (highRisk ? COSTS.HIGH_RISK : 1) * adminEfficiency(club);
export { securityCost };

/** Ticketing-Gebühren auf Ticketeinnahmen */
export const ticketFee = (tickets: number) => tickets * COSTS.TICKET_FEE;

/** Reisekosten einer Auswärtsfahrt (S-02b: echte Entfernung, Leitlinie); ohne Gastgeber: Mittel der Liga (Planung der Playoffs) */
export function travelPerGame(world: World, clubId: string, homeId?: string): number {
  const club = world.clubs.find((c) => c.id === clubId);
  if (!club) return E.TRAVEL_PER_GAME;
  return homeId ? tripOf(world, club, world.clubs.find((c) => c.id === homeId)).cost : averageTrip(world, club);
}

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
  // S-02b: Stufe der Ausrüstung, Einkauf über die Verwaltung, Zeugwart spart Material; Ausrüster-Sponsor übernimmt je Stufe einen Anteil
  const keeper = 1 - Math.max(0, keeperAmp(world, club.id) - EQUIPMENT.KEEPER_BASE) / 0.6 * EQUIPMENT.KEEPER_SAVE;
  const base = (n * COSTS.EQUIP_PER_PLAYER + pay * COSTS.EQUIP_SALARY_SHARE) * EQUIPMENT.COST[bizOf(club).equipment] * adminEfficiency(club) * keeper;
  return base * (dealOf(club, 'outfitter', world.season) ? 1 - outfitterCover(club) : 1);
}

/** Geschäftsstelle: Verwaltung (S-02b; Liga, Verträge, Umsatz) */
export const officePerSeason = (world: World, club: Club) => adminPerSeason(world, club);
/** Geschäftsstelle: Marketing (S-02b: Stadtgröße × Liga × Stufe) */
export const marketingPerSeason = (world: World, club: Club) => marketingCost(world, club);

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
export function fixedMonth(world: World, club: Club): { levy: number; youth: number; equipment: number; license: number; office: number; marketing: number; sales: number; fancare: number; mediaTeam: number; rent: number; venue: number; build: number } {
  return {
    youth: youthPerSeason(club, world.season) / 12,
    equipment: equipmentPerSeason(world, club) / 12,
    // Gästekabine unter der Mindeststufe der Liga (S-02a): Geldstrafe je Saison
    // Lizenzauflagen der Halle (S-02b): Strafe nach Ablauf der Frist
    license: (licensePerSeason(world, club.id) + (awayBelowMin(club, levelOfClub(world, club.id)) ? ROOMS.AWAY_FINE[levelOfClub(world, club.id)] ?? 0 : 0) + licenceFine(club, levelOfClub(world, club.id), world.season)) / 12,
    // Ligaumlage (S-02b): Anteil am Umsatz an Liga und Verband – geplant am Etat (= erwartete Einnahmen), gebucht am tatsächlichen Umsatz
    levy: (club.finances.budget * (COSTS.LEAGUE_LEVY[levelOfClub(world, club.id)] ?? 0)) / 12,
    office: officePerSeason(world, club) / 12,
    marketing: marketingPerSeason(world, club) / 12,
    // Geschäftsstelle (S-02b): Vertrieb, Fanbetreuung; Medienteam; Mietaufschlag des Betreibers für dessen Ausbauten
    sales: salesPerSeason(world, club) / 12,
    fancare: fanCarePerSeason(world, club) / 12,
    mediaTeam: mediaTeamCost(world, club) / 12,
    rent: (club.venue?.operatorRent ?? 0) / 12,
    // Halle (S-02a): Unterhalt der Anlagen bzw. der eigenen Halle, Kreditraten für Bauten
    venue: venueUpkeep(club).total / 12,
    build: loanRates(club.venue, world.season) / 12,
  };
}

export type InvestLevel = 'low' | 'normal' | 'high';
export const INVEST_LABEL: Record<InvestLevel, string> = { low: 'sparsam', normal: 'normal', high: 'kräftig' };

/** Investitionsstufe setzen (Eingabe des Managers; wirkt ab sofort auf die Kosten, Nachwuchs beim nächsten Jahrgang). Marketing = Abteilung der Geschäftsstelle (S-02b) */
export function setInvestment(world: World, clubId: string, area: 'youth' | 'marketing', level: InvestLevel): World {
  return updateClub(world, clubId, (c) => (area === 'marketing'
    ? { ...c, investments: { ...c.investments, marketing: level }, business: { ...bizOf(c), office: { ...bizOf(c).office, marketing: level } } }
    : { ...c, investments: { ...c.investments, [area]: level } }));
}

/** Summe der festen Monatskosten (fixedMonth) */
export const fixedMonthTotal = (f: ReturnType<typeof fixedMonth>) => Object.values(f).reduce((t, v) => t + v, 0);

/** Kosten eines Heimspiels (Halle, Spieltagsbetrieb, Sicherheitsdienst, Ticketing, Schiedsrichter) */
export const homeGameCosts = (world: World, club: Club, fans: number, tickets: number, highRisk = false) =>
  arenaPerGame(world, club) + gamedayCost(fans, highRisk, club) + securityCost(club, fans, highRisk) + ticketFee(tickets) + refereePerGame(world, club.id);
