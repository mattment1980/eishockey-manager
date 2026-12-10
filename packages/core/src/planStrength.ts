/**
 * K-18 4a/N10: Stärke einer Aufstellung, wie sie am Spieltag wirklich aufläuft – mit Pflichtplätzen (Tausch, Platzhalter der
 * eigenen Akademie nach 1i) bzw. mit drei Reihen und dem Abschlag aus 1m, wenn Pflichtplätze leer bleiben. Für Saisonziel,
 * Vorschau und die Bewertungen der KI: Sonst gälte eine Aufstellung mit zu vielen Älteren als stärker, als sie spielen darf.
 */
import type { Fixture, Matchplan, Player, World } from '@ehm/schema';
import { teamStrength } from './lineup.ts';
import { applyYoungRule } from './shortage.ts';
import { ruleContext } from './lineupRules.ts';
import { belowYouthLicence, fillStrength } from './youthStandard.ts';
import { threeLinesCost } from './u23.ts';
import { k18 } from './config/k18.ts';
import { levelOfClub } from './leagues.ts';
import { clubOf, rosterOf } from './update.ts';

/** Aufstellung nach der Regel (ohne Ausfälle): Plan und die Spieler dazu (Kader plus Platzhalter) */
export function ruleLineup(world: World, clubId: string, plan: Matchplan, roster: Player[] = rosterOf(world, clubId)): { plan: Matchplan; players: Player[] } {
  const club = clubOf(world, clubId);
  const { rules, ctx } = ruleContext(world, clubId, roster);
  if (!club || !rules.young) return { plan, players: roster };
  const fill = k18('FILL') && !belowYouthLicence(world, club) ? fillStrength(world, club) : null;
  const r = applyYoungRule(plan, roster, club, { id: 'plan', date: world.date } as Fixture, rules, ctx, fill, roster.find((p) => p.position !== 'G'));
  return { plan: r.plan, players: r.temps.length ? [...roster, ...r.temps] : roster };
}

/**
 * Mannschaftsstärke (intern, wie `teamStrength`) nach der Regel: Pflichtplätze gefüllt bzw. drei Reihen mit Abschlag.
 * Ohne Regel und bei vier Reihen ohne Platzhalter identisch mit `teamStrength`.
 */
export function ruleStrength(world: World, clubId: string, plan: Matchplan, roster: Player[] = rosterOf(world, clubId), byId?: Map<string, Player>): number {
  const r = ruleLineup(world, clubId, plan, roster);
  const map = r.players === roster && byId ? byId : new Map(r.players.map((p) => [p.id, p]));
  // Abschlag in Anzeigepunkten → intern (× 10)
  return teamStrength(r.plan, map) - threeLinesCost(r.plan, levelOfClub(world, clubId)) * 10;
}
