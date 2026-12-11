/**
 * O-36: Nachwuchsförderung der Liga (Vorbild: Sterne-Programm des DEB). Topf je Wettbewerb aus einem Teil des Ligageldes und einer Abgabe
 * je Ausländer im Kader; Verteilung 70 % nach den Sternen der Jugendarbeit (absolut aus dem Ausbaugrad der Akademie), 30 % nach der
 * Eiszeit junger Deutscher in der Hauptrunde (`Competition.youngToi`). Abgerechnet beim Saisonwechsel, gebucht zum Saisonstart.
 * Gleiche Regeln für KI und Manager. Stellschrauben: `config/youthFund.ts`.
 */
import type { Club, Competition, World } from '@ehm/schema';
import { HousingSchema } from '@ehm/schema';
import { ACADEMY as A } from './config/youth.ts';
import { YOUTH_FUND as YF } from './config/youthFund.ts';
import { contractSquadOf } from './update.ts';
import { homeNation, levelOfClub } from './leagues.ts';

const HOUSING = HousingSchema.options;
const EQUIP = ['basic', 'good', 'top'] as const;

/** Laufende Kosten einer Akademie-Ausstattung (ohne Kredite und Stilllegung) – Maßstab für den Ausbaugrad */
function setupCost(rinks: number, center: number, housing: number, equipment: number, helpers: number, u17: number, u20: number): number {
  return rinks * A.BASIS_AGE_GROUPS * A.BASIS_TEAM_COST + (A.TEAM_COST[u17] ?? 0) + (A.TEAM_COST[u20] ?? 0) + (rinks - 1) * A.RINK_UPKEEP
    + A.HOUSING_COST[HOUSING[housing]] + (A.CENTER_COST[center] ?? 0) + A.EQUIPMENT_COST[EQUIP[equipment]] + helpers * A.HELPER_COST;
}
const helpersFor = (rinks: number) => rinks * A.BASIS_AGE_GROUPS + 2;
// als Funktionen (nicht auf Modulebene ausgerechnet), damit Overrides der Akademie-Kosten im Labor wirken
const minCost = () => setupCost(1, 0, 0, 0, 0, 3, 3);
const maxCost = () => setupCost(3, A.CENTER_COST.length - 1, HOUSING.length - 1, EQUIP.length - 1, helpersFor(3), 1, 1);

/**
 * Ausbaugrad der Akademie 0–1: aktive Eisflächen, Leistungszentrum, Wohnraum, Ausrüstung, Übungsleiter (bis zum Bedarf) und Stufe der
 * Nachwuchsligen, gewogen mit ihren laufenden Kosten; 0 = Mindestausbau, 1 = Vollausbau. Stillgelegte Stufen zählen nicht.
 */
export function academyDegree(club: Club): number {
  const ac = club.academy;
  const cost = setupCost(ac.rinks, ac.center, HOUSING.indexOf(ac.housing), EQUIP.indexOf(ac.equipment as typeof EQUIP[number]), Math.min(ac.helpers, helpersFor(ac.rinks)), ac.tiers.u17, ac.tiers.u20);
  const lo = minCost();
  return Math.max(0, Math.min(1, (cost - lo) / (maxCost() - lo)));
}

/** Sterne der Jugendarbeit 1–5 (absolut): 1 = Mindestausbau, 5 ab `FULL_STARS_AT` des Vollausbaus, dazwischen gleichmäßige Stufen */
export const youthWorkStars = (club: Club): number => 1 + Math.min(4, Math.floor((academyDegree(club) / YF.FULL_STARS_AT) * 4 + 1e-9));

/** Zählt die Eiszeit eines Spielers für die Nachwuchsförderung? Feldspieler mit dem Pass der Heimatnation, höchstens U23 nach Saisonalter */
export const countsYoungToi = (p: { birthDate: string; position: string; nationalities: string[] }, season: number, nation: string, maxAge: number): boolean =>
  p.position !== 'G' && p.nationalities.includes(nation) && season - Number(p.birthDate.slice(0, 4)) <= maxAge;

export interface FundLine { season: number; stars: number; toiShare: number; payout: number; starPart: number; levy: number; imports: number; booked: boolean }

const clubsOf = (world: World, comp: Competition) => {
  const ids = new Set(comp.groups.length ? comp.groups : [comp.leagueId]);
  return world.clubs.filter((c) => c.matchplan && ids.has(c.leagueId));
};

/** Abrechnung je Verein für die abgelaufene Saison (alle Wettbewerbe der Welt; Topf je Wettbewerb) */
export function youthFundSettlement(world: World): Map<string, FundLine> {
  const out = new Map<string, FundLine>();
  for (const comp of world.competitions) {
    const clubs = clubsOf(world, comp);
    if (!clubs.length) continue;
    const level = levelOfClub(world, clubs[0].id);
    const rows = clubs.map((c) => {
      const nation = homeNation(world, c.id);
      const imports = contractSquadOf(world, c.id).filter((p) => !p.nationalities.includes(nation)).length;
      const levy = imports * (YF.IMPORT_LEVY[level] ?? 0);
      // Beitrag aus dem Ligageld: der einbehaltene Anteil (gebucht wurde nur der Rest, `mediaIncome`)
      const media = YF.MEDIA_SHARE < 1 ? (c.finances.mediaIncome ?? 0) * (YF.MEDIA_SHARE / (1 - YF.MEDIA_SHARE)) : 0;
      return { c, imports, levy, media, stars: youthWorkStars(c), toi: comp.youngToi?.[c.id] ?? 0 };
    });
    const pot = rows.reduce((t, r) => t + r.levy + r.media, 0);
    const starSum = rows.reduce((t, r) => t + r.stars, 0);
    const toiSum = rows.reduce((t, r) => t + r.toi, 0);
    // ohne Eiszeit junger Deutscher in der ganzen Liga geht alles nach Sternen
    const starShare = toiSum > 0 ? YF.STAR_SHARE : 1;
    for (const r of rows) {
      const toiShare = toiSum > 0 ? r.toi / toiSum : 0;
      const starPart = pot * starShare * (r.stars / Math.max(1, starSum));
      const payout = Math.round((starPart + pot * (1 - starShare) * toiShare) / 1000) * 1000;
      out.set(r.c.id, { season: comp.year, stars: r.stars, toiShare: Math.round(toiShare * 1000) / 1000, payout, starPart: Math.round(starPart), levy: Math.round(r.levy), imports: r.imports, booked: false });
    }
  }
  return out;
}

/** Erwarteter Saldo aus der Förderung für die Planung: zuletzt abgerechnete Auszahlung minus Abgabe (0 ohne Abrechnung) */
export const expectedYouthFund = (club: Club): number => (club.youthFund ? club.youthFund.payout - club.youthFund.levy : 0);
