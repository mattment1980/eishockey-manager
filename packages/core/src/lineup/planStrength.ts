/**
 * K-18 4a/N10: Stärke einer Aufstellung, wie sie am Spieltag wirklich aufläuft – mit Pflichtplätzen (Tausch, Platzhalter der
 * eigenen Akademie nach 1i) bzw. mit drei Reihen und dem Abschlag aus 1m, wenn Pflichtplätze leer bleiben. Für Saisonziel,
 * Vorschau und die Bewertungen der KI: Sonst gälte eine Aufstellung mit zu vielen Älteren als stärker, als sie spielen darf.
 */
import type { Fixture, Matchplan, Player, World } from '@ehm/schema';
import { teamStrength } from './lineup.ts';
import { applyYoungRule } from './shortage.ts';
import { ruleContext } from './lineupRules.ts';
import { belowYouthLicence, fillStrength } from '../academy/index.ts';
import { threeLinesCost } from '../base/index.ts';
import { levelOfClub } from '../base/index.ts';
import { clubOf, squadOf } from '../base/index.ts';
import { autoMatchplan } from './lineup.ts';
import { slotsOption } from './lineupRules.ts';
import { coachGrid, leagueDemand, homeNation, rulesOf } from '../base/index.ts';

/** Aufstellung nach der Regel (ohne Ausfälle): Plan und die Spieler dazu (Kader plus Platzhalter) */
export function ruleLineup(world: World, clubId: string, plan: Matchplan, roster: Player[] = squadOf(world, clubId)): { plan: Matchplan; players: Player[] } {
  const club = clubOf(world, clubId);
  const { rules, ctx } = ruleContext(world, clubId, roster);
  if (!club || !rules.young) return { plan, players: roster };
  const fill = !belowYouthLicence(world, club) ? fillStrength(world, club) : null;
  const r = applyYoungRule(plan, roster, club, { id: 'plan', date: world.date } as Fixture, rules, ctx, fill, roster.find((p) => p.position !== 'G'), coachGrid(world, club.id));
  return { plan: r.plan, players: r.temps.length ? [...roster, ...r.temps] : roster };
}

/**
 * Mannschaftsstärke (intern, wie `teamStrength`) nach der Regel: Pflichtplätze gefüllt bzw. drei Reihen mit Abschlag.
 * Ohne Regel und bei vier Reihen ohne Platzhalter identisch mit `teamStrength`.
 */
export function ruleStrength(world: World, clubId: string, plan: Matchplan, roster: Player[] = squadOf(world, clubId), byId?: Map<string, Player>): number {
  const r = ruleLineup(world, clubId, plan, roster);
  const map = r.players === roster && byId ? byId : new Map(r.players.map((p) => [p.id, p]));
  // Abschlag in Anzeigepunkten → intern (× 10)
  return teamStrength(r.plan, map) - threeLinesCost(r.plan, levelOfClub(world, clubId)) * 10;
}

/** Stärke der bestmöglichen Aufstellung eines Vereins */
export function bestStrength(world: World, clubId: string, byId?: Map<string, Player>): number {
  // K-18 Stufe 2: Förderspieler zählen für das Saisonziel weder beim Stammverein noch beim Partner
  const roster = squadOf(world, clubId).filter((p) => !p.loan);
  if (!roster.length) return 0;
  const map = byId ?? new Map(roster.map((p) => [p.id, p]));
  try {
    const slots = slotsOption(world, clubId, roster);
    const plan = autoMatchplan(roster, { countryCode: homeNation(world, clubId), importSlotsGame: rulesOf(world, clubId).importSlotsGame, slots, grid: coachGrid(world, clubId), demand: leagueDemand(world, clubId) });
    // K-18 1l/N10: mit Pflichtplätzen zählt die Aufstellung, die wirklich aufläuft (Platzhalter bzw. drei Reihen mit Abschlag)
    return slots ? ruleStrength(world, clubId, plan, roster, map) : teamStrength(plan, map);
  } catch {
    // Kader zu klein für eine vollständige Aufstellung (Sommerpause): eingestellte Aufstellung, sonst 0
    const plan = world.clubs.find((c) => c.id === clubId)?.matchplan;
    try { return plan ? teamStrength(plan, map) : 0; } catch { return 0; }
  }
}
