/**
 * Kostenposten der Vereine (Entscheidung Matthias 30.11.2026, Projekt `kostenstruktur.md`): statt eines Restpostens „Verwaltung“
 * hat jeder Posten einen echten Treiber. Mit der Liga skalieren nur Lizenz/Verband/Schiedsrichter und Reisen (Entfernung);
 * alles andere hängt an Gehältern, Zuschauern, Ticketumsatz, Kader, Verletzungen, Fanbasis bzw. Etat.
 * Dieselben Formeln nutzen Monatsbuch (economy.ts), Etatplanung, Saisonkalkulation (budget.ts) und Liquiditätsprognose.
 * Stellschrauben: config/economy.ts COSTS.
 */
import { posGroup } from '../base/index.ts';
import { perkCost } from '../base/index.ts';
import { STAFF_ROLE_LABEL } from '../people/index.ts';
import { medicalCostFactor, awayBelowMin } from '../base/index.ts';
import { ROOMS } from '../config/venue.ts';
import type { Club, World } from '@ehm/schema';
import { CALC, COSTS, E } from '../config/economy.ts';
import { levelOfClub } from '../base/index.ts';
import { dealOf } from '../marketing/index.ts';
import { toDisplay } from '../base/index.ts';
import { clubOf, playClubId, contractSquadOf, squadOf, contractedTo } from '../base/index.ts';
import { academyCost } from '../academy/index.ts';
import { groundsUpkeep, isDerby, venueUpkeep } from '../arena/index.ts';
import { EQUIPMENT } from '../config/business.ts';
import { licenceFine } from '../arena/index.ts';
import { standardPenalty } from '../academy/index.ts';
import { adminEfficiency, bizOf, keeperAmp, outfitterCover } from '../business/index.ts';
import { adminPerSeason, fanCarePerSeason, marketingCost, mediaTeamCost, salesPerSeason, securityCost, tripOf, averageTrip } from '../business/index.ts';
import { equipmentCostT } from '../business/index.ts';
import { loanSalaryShare } from '../base/index.ts';
import { fixturesOfClub, k22Income, p23On } from '../base/index.ts';
import { injuryStatus, loanRates } from '../base/index.ts';

/** Sozialabgaben & Versicherung auf eine Gehaltssumme */
export const socialOf = (payroll: number) => payroll * COSTS.SOCIAL;

/**
 * Nachwuchs je Saison (S-01): Kosten der Akademie (Teams, Übungsleiter, Unterhalt, Wohnraum, Leistungszentrum, Ausrüstung, Raten) – für
 * KI und Manager gleich. Der frühere Mindestbetrag der KI (`AI_YOUTH_FLOOR`, Richtwert über der Akademie ohne Gegenwert) ist entfallen
 * (Matthias 10.12.2026, T-10 Haltepunkt 1/2): Die KI baut ihre Akademie nach Vereinstyp und Kostenziel aus (data/academy.ts).
 */
export const youthPerSeason = (club: Club, season?: number) => academyCost(club, season ?? 0).total;

/** Spieltagsbetrieb eines Heimspiels (Eis, Energie, Sanitäter, Einlass); Security getrennt (S-02b: `securityCost`). Einkauf über die Verwaltung */
export const gamedayCost = (spectators: number, highRisk: boolean, club?: Club) => (COSTS.GAMEDAY_BASE + spectators * COSTS.GAMEDAY_PER_FAN) * (highRisk ? COSTS.HIGH_RISK : 1) * adminEfficiency(club);
export { securityCost };

/** Ticketing-Gebühren auf Ticketeinnahmen */
export const ticketFee = (tickets: number) => tickets * COSTS.TICKET_FEE;

/** Reisekosten einer Auswärtsfahrt (S-02b: echte Entfernung, Leitlinie); ohne Gastgeber: Mittel der Liga (Planung der Playoffs) */
export function travelPerGame(world: World, clubId: string, homeId?: string): number {
  const club = clubOf(world, clubId);
  if (!club) return E.TRAVEL_PER_GAME;
  return homeId ? tripOf(world, club, clubOf(world, homeId)).cost : averageTrip(world, club);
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
  const roster = contractSquadOf(world, club.id);
  const n = roster.length || 26;
  const pay = roster.reduce((t, p) => t + (p.contract?.salary ?? 0), 0);
  // S-02b: Stufe der Ausrüstung, Einkauf über die Verwaltung, Zeugwart spart Material; Ausrüster-Sponsor übernimmt je Stufe einen Anteil
  const keeper = 1 - Math.max(0, keeperAmp(world, club.id) - EQUIPMENT.KEEPER_BASE) / 0.6 * EQUIPMENT.KEEPER_SAVE;
  const base = (n * COSTS.EQUIP_PER_PLAYER + pay * COSTS.EQUIP_SALARY_SHARE) * equipmentCostT()[bizOf(club).equipment] * adminEfficiency(club) * keeper;
  return base * (dealOf(club, 'outfitter', world.season) ? 1 - outfitterCover(club) : 1);
}

/** Geschäftsstelle: Verwaltung (S-02b; Liga, Verträge, Umsatz) */
export const officePerSeason = (world: World, club: Club) => adminPerSeason(world, club);
/** Geschäftsstelle: Marketing (S-02b: Stadtgröße × Liga × Stufe) */
export const marketingPerSeason = (world: World, club: Club) => marketingCost(world, club);

/** Medizin & Reha im Monat: verletzte Spieler, guter Physio spart */
export function medicalMonth(world: World, club: Club): number {
  const injured = world.players.filter((p) => playClubId(p) === club.id && injuryStatus(p, world.date) === 'injured').length;
  return injured * medicalPerInjured(world, club);
}

/** Medizinkosten je Verletztem und Monat: Physio und Medizinraum des Vereins */
function medicalPerInjured(world: World, club: Club): number {
  const physio = world.staff.find((s) => contractedTo(s, club.id) && s.role === 'physio');
  const skill = physio ? toDisplay(physio.ratings.medical) : 0;
  return COSTS.MEDICAL_PER_INJURED * (1 - (skill / 20) * COSTS.PHYSIO_SAVE) * medicalCostFactor(club);
}

/** Erwartete Medizinkosten je Saison: übliche Zahl Verletzter zu den Kosten des Vereins, dazu die Reha-Klinik aus den eigenen Büchern der letzten Saisons (T-14 S3) */
export function expectedMedical(world: World, club: Club): number {
  const books = (club.finances.history ?? []).slice(-CALC.IN_SEASON_SEASONS);
  const clinic = books.reduce((t, h) => t - (h.details?.medical?.clinic ?? 0), 0) / Math.max(1, books.length);
  return COSTS.EXPECTED_INJURED * 12 * medicalPerInjured(world, club) + clinic;
}

/** Feste Monatskosten (ohne Gehälter/Sozialabgaben und Spielkosten): Nachwuchs, Ausrüstung, Lizenz, Geschäftsstelle, Marketing */
export function fixedMonth(world: World, club: Club): { youth: number; equipment: number; license: number; office: number; marketing: number; sales: number; fancare: number; mediaTeam: number; rent: number; venue: number; build: number; grounds: number } {
  return {
    youth: youthPerSeason(club, world.season) / 12,
    equipment: equipmentPerSeason(world, club) / 12,
    // Gästekabine unter der Mindeststufe der Liga (S-02a): Geldstrafe je Saison
    // Lizenzauflagen der Halle (S-02b): Strafe nach Ablauf der Frist
    license: (licensePerSeason(world, club.id) + (awayBelowMin(club, levelOfClub(world, club.id)) ? ROOMS.AWAY_FINE[levelOfClub(world, club.id)] ?? 0 : 0) + licenceFine(club, levelOfClub(world, club.id), world.season) + standardPenalty(world, club)) / 12,
    // Ligaumlage entfällt (P-06): als fester Betrag in der Liga-Lizenzgebühr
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
    // P-23: Unterhalt der Prestigebauten auf dem Vereinsgelände (nur eingeschaltete Bauwerke)
    grounds: p23On() ? groundsUpkeep(club).total / 12 : 0,
  };
}

export type InvestLevel = 'low' | 'normal' | 'high';
export const INVEST_LABEL: Record<InvestLevel, string> = { low: 'sparsam', normal: 'normal', high: 'kräftig' };

/** Summe der festen Monatskosten (fixedMonth) */
export const fixedMonthTotal = (f: ReturnType<typeof fixedMonth>) => Object.values(f).reduce((t, v) => t + v, 0);

/** Kosten eines Heimspiels (Halle, Spieltagsbetrieb, Sicherheitsdienst, Ticketing, Schiedsrichter) */
export const homeGameCosts = (world: World, club: Club, fans: number, tickets: number, highRisk = false) =>
  arenaPerGame(world, club) + gamedayCost(fans, highRisk, club) + securityCost(club, fans, highRisk) + ticketFee(tickets) + refereePerGame(world, club.id);

/** Derbys unter den Heimspielen der Hauptrunde (K-22 L67): nach dem Spielplan; steht er noch nicht, nach den Rivalen in der Liga */
export function derbyHomes(world: World, club: Club, homes: number): number {
  if (!k22Income()) return 0;
  const fx = fixturesOfClub(world, club.id).filter((f) => f.stage === 'regular' && f.home === club.id), rival = (id: string) => { const c = clubOf(world, id); return !!c && isDerby(club, c); };
  if (fx.length) return (fx.filter((f) => rival(f.away)).length * homes) / fx.length;
  const others = world.clubs.filter((c) => c.leagueId === club.leagueId && c.id !== club.id);
  return (others.filter((c) => isDerby(club, c)).length * homes) / Math.max(1, others.length);
}
/** Mehrkosten eines Derbys: Spieltagsbetrieb und Sicherheitsdienst mit Zuschlag */
export const derbyExtra = (club: Club, fans: number): number =>
  gamedayCost(fans, true, club) - gamedayCost(fans, false, club) + securityCost(club, fans, true) - securityCost(club, fans, false);

/**
 * Aufteilung der laufenden Monatsposten in Kostenarten (A-25, rein darstellend): Gewichte je Kostenart, aus denen
 * `book` die Monatsbuchung und die Saisonkalkulation den Plan je Kostenart aufteilt. Nur für den Manager-Verein genutzt.
 */
export function costSplits(world: World, club: Club): Partial<Record<'salaries' | 'perks' | 'staff' | 'social' | 'sponsors' | 'youth' | 'license', Record<string, number>>> {
  const salaries: Record<string, number> = {};
  const perks: Record<string, number> = {};
  let players = 0;
  // Gehalt mit Anteil wie payrollOf (K-18 Stufe 2: Partner trägt die Hälfte, Nebenleistungen bleiben beim Vertragsverein)
  for (const p of contractSquadOf(world, club.id)) {
    const g = posGroup(p.position);
    const sal = p.loan ? Math.round(p.contract!.salary * loanSalaryShare(p, club.id)) : p.contract!.salary;
    salaries[g] = (salaries[g] ?? 0) + sal;
    perks[g] = (perks[g] ?? 0) + perkCost(p.contract!.perks);
    players += sal;
  }
  for (const p of squadOf(world, club.id)) {
    if (!p.loan || contractedTo(p, club.id)) continue;
    const g = posGroup(p.position), sal = Math.round(p.contract!.salary * loanSalaryShare(p, club.id));
    salaries[g] = (salaries[g] ?? 0) + sal;
    players += sal;
  }
  const staff: Record<string, number> = {};
  let staffSum = 0;
  for (const s of world.staff) {
    if (!contractedTo(s, club.id)) continue;
    const k = `${s.role}:${STAFF_ROLE_LABEL[s.role]}`;
    staff[k] = (staff[k] ?? 0) + s.contract.salary;
    staffSum += s.contract.salary;
  }
  const sponsors: Record<string, number> = {};
  for (const d of club.sponsors.deals.filter((x) => x.untilSeason >= world.season)) {
    sponsors[`${d.id}:${d.name}`] = d.base * (d.slot === 'business' ? 0.8 + club.mood.sponsors / 250 : 1);
  }
  const ac = academyCost(club, world.season);
  const youth: Record<string, number> = { basis: ac.basis, teams: ac.teams, helpers: ac.helpers, rinks: ac.rinks, housing: ac.housing, center: ac.center, equipment: ac.equipment, loans: ac.loans, ...(ac.dormant ? { dormant: ac.dormant } : {}) };
  const lv = levelOfClub(world, club.id);
  const license = {
    fee: licensePerSeason(world, club.id),
    awayRoom: awayBelowMin(club, lv) ? ROOMS.AWAY_FINE[lv] ?? 0 : 0,
    // K-18 1k: Strafe unter dem Mindeststandard der Akademie (vorerst 0)
    licence: licenceFine(club, lv, world.season) + standardPenalty(world, club),
  };
  return { salaries, perks, staff, social: { players, staff: staffSum }, sponsors, youth, license };
}
