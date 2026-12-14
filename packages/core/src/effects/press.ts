/**
 * P-12 b5c Pressekonferenz während der Saison (Matthias 14.12.2026): die Presse stellt `EVT.PRESS.QUESTIONS` Fragen nach der Lage.
 * Fragen sind Einträge mit Auslöser `press` im Eventkatalog (`content/events/presse.ts`); gewählt wird unter den passenden nach Vorrang,
 * bei gleichem Vorrang per Wurf. Beantwortet wird über den Befehl `answerPress` (flow/press.ts).
 */
import type { Club } from '@ehm/schema';
import { EVT } from '../config/events.ts';
import type { EventCtx } from './events.ts';
import { RANDOM_LIST } from './eventCatalog.ts';

/** Fragen der Pressekonferenz für diese Lage wählen */
export function openPress(ctx: EventCtx): NonNullable<Club['events']['press']> {
  const cand: { id: string; prio: number; subjects: string[] }[] = [];
  for (const def of RANDOM_LIST) {
    if (def.trigger !== 'press') continue;
    if (def.when && !def.when(ctx)) continue;
    const subs = def.subjects ? def.subjects(ctx) : [];
    if (subs === null) continue;
    cand.push({ id: def.id, prio: def.priority + ctx.roll(`pk:${def.id}`) * 0.5, subjects: subs.map((p) => p.id) });
  }
  const questions = cand.sort((a, b) => b.prio - a.prio).slice(0, EVT.PRESS.QUESTIONS).map(({ id, subjects }) => ({ id, subjects }));
  return { date: ctx.date, questions, answered: [] };
}
