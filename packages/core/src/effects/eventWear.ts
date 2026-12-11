/** Abnutzung eines Events (Blattdatei, X-11): wie stark wirkt es, wenn es kürzlich schon da war */
import { EVT } from '../config/events.ts';
import type { EventCtx } from './events.ts';

export const wear = (ctx: EventCtx, id: string) => Math.pow(EVT.WEAR, ctx.recent(id, 4));
