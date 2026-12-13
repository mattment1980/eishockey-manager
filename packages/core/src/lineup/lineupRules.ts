/**
 * K-18 1l „eine Prüfung“: Regeln und Zusammenhang eines Vereins für die gemeinsame Prüfung (Ausländer + U23/U21) – damit alle
 * Stellen gleich rechnen: `autoMatchplan` (Generator, `rebuild.ts`, Neuaufbau nach Transfer und Ausfällen, Saisonziel, Vorschau,
 * Knopf „KI stellt auf“), `coverPlan`, Personalnot/Auffüllen am Spieltag, Oberfläche.
 */
import type { Matchplan, Player, World } from '@ehm/schema';
import type { LineupOptions } from './lineup.ts';
import { checkPlan, type CheckContext, type CheckRules, type RuleCheck } from '../base/index.ts';
import { homeNation, rulesOf, type Rules } from '../base/index.ts';
import { belowYouthLicence } from '../academy/index.ts';
import { clubOf, coachGrid, squadOf } from '../base/index.ts';
import type { Club } from '@ehm/schema';
import { SQUAD } from '../config/lead.ts';

/** Regeln und Zusammenhang der Prüfung für einen Verein (Saison = laufende Saison der Welt) */
export function ruleContext(world: World, clubId: string, roster: Player[] = squadOf(world, clubId)): { rules: Rules; ctx: CheckContext } {
  const rules = rulesOf(world, clubId);
  const club = clubOf(world, clubId);
  // 1g/N6: Hochgezogene zählen unter der Lizenzschwelle nicht für die Pflicht
  const ups = rules.young && club ? roster.filter((p) => p.youth?.upUntil) : [];
  const noCount = ups.length && belowYouthLicence(world, club!) ? new Set(ups.map((p) => p.id)) : undefined;
  return { rules, ctx: { season: world.season, nation: homeNation(world, clubId), noCount } };
}

/** Angabe `slots` für `autoMatchplan` (fehlt in Ligen ohne Regel – dann ohne Pflichtplätze) */
export function slotsOption(world: World, clubId: string, roster?: Player[]): LineupOptions['slots'] {
  const { rules, ctx } = ruleContext(world, clubId, roster);
  return rules.young ? { young: rules.young, season: ctx.season, noCount: ctx.noCount } : undefined;
}

/** Prüfung der gespeicherten (oder einer anderen) Aufstellung eines Vereins – für Oberfläche und Kennzahlen */
export function planCheck(world: World, clubId: string, plan: Matchplan | null | undefined = clubOf(world, clubId)?.matchplan): RuleCheck | null {
  if (!plan) return null;
  const roster = squadOf(world, clubId);
  const { rules, ctx } = ruleContext(world, clubId, roster);
  return checkPlan(plan, new Map(roster.map((p) => [p.id, p])), rules, ctx);
}

/** Angabe für `coverPlan`: Ersatz nach der gemeinsamen Prüfung wählen */
export function coverCheck(world: World, clubId: string, roster?: Player[]): { rules: CheckRules; ctx: CheckContext } | undefined {
  return ruleContext(world, clubId, roster);
}

/** Alle Angaben der gemeinsamen Prüfung für `autoMatchplan` (Heimatnation, Ausländergrenze, Pflichtplätze) und das Raster des Trainerteams */
export function lineupOptions(world: World, clubId: string, roster?: Player[]): Pick<LineupOptions, 'countryCode' | 'importSlotsGame' | 'slots' | 'grid'> {
  const { rules, ctx } = ruleContext(world, clubId, roster);
  return { countryCode: ctx.nation, importSlotsGame: rules.importSlotsGame, slots: rules.young ? { young: rules.young, season: ctx.season, noCount: ctx.noCount } : undefined, grid: coachGrid(world, clubId) };
}

/** E28: Option für die Aufstellung des KI-Trainers nach der Leitlinie Zeithorizont (null = kein Vorsprung) */
export function youngOption(world: World, club: Club): { born: string; bonus: number } | undefined {
  if (!club.lead || club.controller.type !== 'ai') return undefined;
  const bonus = SQUAD.YOUNG_BONUS[club.lead.guide.horizon] ?? 0;
  // Es zählt der Jahrgang: Saisonalter bis YOUNG_AGE (K-18 3b)
  const born = `${world.season - SQUAD.YOUNG_AGE - 1}-12-31`;
  return bonus ? { born, bonus } : undefined;
}
