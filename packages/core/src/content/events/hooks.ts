/**
 * Sonderfälle: Events, deren Ergebnis eine eigene Formel braucht. Verweis im Katalog mit `outcomes: { hook: 'name' }`.
 * Nur benutzen, wenn das Vokabular in format.ts wirklich nicht reicht.
 */
import type { TraitId, HomeGameReport } from '@ehm/schema';
import type { EventCtx, Outcome, Effect } from '../../events.ts';
import { hasTrait } from '../../chemistry.ts';
import { toDisplay } from '../../ratings.ts';
import { contractedTo } from '../../update.ts';

const out = (text: string, tone: Outcome['tone'], effects: Effect[]): Outcome => ({ text, tone, effects });
const staffOf = (ctx: EventCtx) => ctx.world.staff.filter((s) => contractedTo(s, ctx.club.id));
/** Motivation des Cheftrainers (1–20) */
const motivation = (ctx: EventCtx) => { const h = staffOf(ctx).find((s) => s.role === 'headCoach'); return h ? toDisplay(h.ratings.motivation) : 10; };
const staffTrait = (ctx: EventCtx, t: TraitId) => staffOf(ctx).some((s) => s.traits.some((x) => x.id === t && x.strength >= 50));
const captain = (ctx: EventCtx) => ctx.roster.find((p) => p.id === ctx.club.matchplan?.captain);

export const HOOKS: Record<string, (ctx: EventCtx) => Outcome> = {
  /** Mannschaftsbesprechung: Erfolg hängt von Trainer-Motivation, Motivator, Leader-Kapitän, Krise und Ton ab */
  besprechung: (ctx) => {
    const mot = motivation(ctx) + (staffTrait(ctx, 'motivator') ? 4 : 0) + (captain(ctx) && hasTrait(captain(ctx)!, 'leader') ? 2 : 0);
    const avgMorale = ctx.roster.reduce((s, p) => s + p.condition.morale, 0) / Math.max(1, ctx.roster.length);
    const crisis = ctx.losingStreak >= 3 || avgMorale < 45;
    const demanding = ctx.option === 'fordernd';
    // Aufbauend wirkt in der Krise, fordernd wenn das Team zu satt ist
    const fit = demanding ? (crisis ? -0.15 : avgMorale > 65 ? 0.2 : 0) : crisis ? 0.2 : avgMorale > 65 ? -0.1 : 0;
    const success = ctx.roll('besprechung') < 0.35 + mot * 0.025 + fit;
    if (success) return out(demanding ? 'Klare Worte, die angekommen sind – die Spieler wirken hellwach.' : 'Die Ansprache trifft den Nerv, die Köpfe gehen wieder hoch.', 'good', [
      { kind: 'morale', target: 'team', amount: crisis ? 7 : 4, traits: { leader: 1.3, diva: demanding ? 0.3 : 1 } }, { kind: 'form', target: 'team', amount: demanding ? 4 : 2 },
    ]);
    return out(demanding ? 'Die Ansprache kam als Abrechnung an – in der Kabine brodelt es.' : 'Die Worte verpuffen, einige Spieler verdrehen die Augen.', 'bad', [
      { kind: 'morale', target: 'team', amount: demanding ? -5 : -2, traits: { diva: 1.5, egoist: 1.5, stillerArbeiter: 0.5 } },
    ]);
  },
  /** Sondertrikot: Verkaufserlös aus Fanstimmung und Fanbasis, Flop bei schlechter Stimmung */
  sondertrikot: (ctx) => {
    const mood = ctx.club.mood.fans;
    const sale = Math.round((20000 + mood * 900 + ctx.club.fanBase * 300) * (0.75 + ctx.roll('verkauf') * 0.5));
    const flop = mood < 35 || ctx.losingStreak >= 4;
    if (flop) return out('Das Trikot ist schick, aber bei der Stimmung kauft es kaum jemand.', 'bad', [{ kind: 'money', amount: -20000 + Math.round(sale * 0.4), cat: 'merch' }, { kind: 'fans', amount: 1 }]);
    return out(`Das Sondertrikot ist ein Renner – rund ${Math.round((sale - 20000) / 1000)} T€ Gewinn.`, 'good', [{ kind: 'money', amount: sale - 20000, cat: 'merch' }, { kind: 'fans', amount: 4 }]);
  },
};

/** Sonderfälle der Spieltagsaktionen (Kontext mit Heimspiel-Bericht und Abnutzung k) */
export const ACTION_HOOKS: Record<string, (ctx: EventCtx & { report: HomeGameReport; k: number; won: boolean | null }) => Outcome> = {
  /** Retro-Spiel: Fanshop-Erlös aus Fanstimmung und Fanbasis, Flop bei schlechter Stimmung */
  retrospiel: ({ club, roll, k, losingStreak }) => {
    const sale = Math.round((10000 + club.mood.fans * 500 + club.fanBase * 250) * (0.75 + roll('retro') * 0.5) * k);
    if (club.mood.fans < 35 || losingStreak >= 4) return out('Schickes Trikot, aber bei der Stimmung bleibt das Merchandising liegen.', 'bad', [{ kind: 'money', amount: Math.round(sale * 0.3), cat: 'merch' }, { kind: 'fans', amount: 1 }]);
    return out(`Das Retro-Trikot ist ein Renner – rund ${Math.round(sale / 1000)} T€ im Fanshop.`, 'good', [{ kind: 'money', amount: sale, cat: 'merch' }, { kind: 'fans', amount: 3 * k }]);
  },
};
