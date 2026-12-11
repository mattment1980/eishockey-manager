import type { World, Club, Fixture, HomeGameReport, StandValues } from '@ehm/schema';
import type { EventCtx, Outcome } from '../../effects/events.ts';
import { AKTIONEN_SPEC } from '../../content/events/aktionen.ts';
import { fixturesOfClub } from '../../base/leagues.ts';
import type { GameCond, ActionSpec } from '../../effects/eventFormat.ts';
import { outcome } from '../../effects/eventCompile.ts';
import { out } from '../../effects/eventHooks.ts';

/** Sonderfälle der Spieltagsaktionen (Kontext mit Heimspiel-Bericht und Abnutzung k) */
export const ACTION_HOOKS: Record<string, (ctx: EventCtx & { report: HomeGameReport; k: number; won: boolean | null }) => Outcome> = {
  /** Retro-Spiel: Fanshop-Erlös aus Fanstimmung und Fanbasis, Flop bei schlechter Stimmung */
  retrospiel: ({ club, roll, k, losingStreak }) => {
    const sale = Math.round((10000 + club.mood.fans * 500 + club.fanBase * 250) * (0.75 + roll('retro') * 0.5) * k);
    if (club.mood.fans < 35 || losingStreak >= 4) return out('Schickes Trikot, aber bei der Stimmung bleibt das Merchandising liegen.', 'bad', [{ kind: 'money', amount: Math.round(sale * 0.3), cat: 'merch' }, { kind: 'fans', amount: 1 }]);
    return out(`Das Retro-Trikot ist ein Renner – rund ${Math.round(sale / 1000)} T€ im Fanshop.`, 'good', [{ kind: 'money', amount: sale, cat: 'merch' }, { kind: 'fans', amount: 3 * k }]);
  },
};

// ---------------------------------------------------------------- Spieltagsaktionen

function checkGame(c: GameCond, a: ActionCtx): boolean {
  if (c.stage && !c.stage.includes(a.fixture.stage)) return false;
  if (c.firstHomeGame && !(a.fixture.stage === 'regular' && !fixturesOfClub(a.world, a.club.id).some((f) => f.home === a.club.id && f.stage === 'regular' && f.day < a.fixture.day))) return false;
  if (c.derby && !a.club.rivals.includes(a.fixture.away)) return false;
  if (c.any && !c.any.some((x) => checkGame(x, a))) return false;
  if (c.not && checkGame(c.not, a)) return false;
  return true;
}

export function compileAction(s: ActionSpec): ActionDef {
  const { blocked, after, image, ...data } = s;
  return {
    ...data, image,
    ...(blocked && { blocked: (a: ActionCtx) => blocked.find((b) => checkGame(b.if, a))?.reason ?? null }),
    after: 'hook' in after ? ACTION_HOOKS[after.hook] : (ctx) => outcome(s.id, after, ctx, { k: ctx.k, report: ctx.report }),
  };
}

/**
 * Spieltagsaktionen (Meilenstein 12a). Eine Aktion gehört zu genau einem Heimspiel und kostet keine Trainingseinheit.
 * Die Einträge stehen als reine Daten in content/events/aktionen.ts (Format: eventFormat.ts, ActionSpec).
 *
 * Vor dem Spiel wirken `demand` (Zusatznachfrage je Bereich), `priceFactor` (Preisnachlass),
 * `freeFill` (Freikarten, Anteil der Halle), `spend` (Catering je Kopf) und `atmosphere` (Stimmung in der Halle).
 * Nach dem Spiel liefert `after` Text und Wirkungen (wie bei den Events, siehe `Effect`).
 * Wiederholungen in den letzten 4 Heimspielen schwächen die Wirkung ab (Faktor k).
 */

export interface ActionCtx { world: World; club: Club; fixture: Fixture }

export interface ActionDef {
  id: string;
  label: string;
  /** Bild in apps/web/public/images/stadium/ (ohne Endung) */
  image?: string;
  pros: string;
  cons: string;
  /** Kosten in € (werden als Spieltagskosten gebucht) */
  cost?: number;
  /** Pause in Heimspielen */
  cooldown?: number;
  /** zählt als Pflichttermin für einen Sponsor */
  sponsorTermin?: boolean;
  /** zählt für die Fanbasis als Familien-/Nachwuchsaktion */
  family?: boolean;
  /** wirkt am Wochenende nur halb (Studenten/Azubis) */
  weekdayOnly?: boolean;
  demand?: Partial<StandValues>;
  priceFactor?: Partial<StandValues>;
  freeFill?: number;
  spend?: number;
  atmosphere?: number;
  blocked?: (ctx: ActionCtx) => string | null;
  after: (ctx: EventCtx & { report: HomeGameReport; k: number; won: boolean | null }) => Outcome;
}

export const ACTIONS: ActionDef[] = AKTIONEN_SPEC.map(compileAction);

export const actionDef = (id: string) => ACTIONS.find((a) => a.id === id);
