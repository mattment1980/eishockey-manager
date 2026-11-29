import type { World, Club, Fixture, HomeGameReport, StandValues } from '@ehm/schema';
import type { EventCtx, Outcome } from '../events.ts';
import { AKTIONEN_SPEC } from '../content/events/aktionen.ts';
import { compileAction } from '../content/events/compile.ts';

/**
 * Spieltagsaktionen (Meilenstein 12a). Eine Aktion gehört zu genau einem Heimspiel und kostet keine Trainingseinheit.
 * Die Einträge stehen als reine Daten in content/events/aktionen.ts (Format: content/events/format.ts, ActionSpec).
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
