/**
 * P-12 b3a: Zusagen mit Prüfung. Eine Antwort kann eine Zusage abgeben (Wirkung `pledge`: Siege in den nächsten Tagen, Tore des
 * Betroffenen, Neuverpflichtung bis zur Frist). Täglich geprüft: erfüllt oder Frist vorbei → Ergebnis derselben Antwort mit der
 * Bedingung `pledge: 'kept' | 'broken'` (Daten im Katalog, keine Logik in Einträgen).
 */
import type { World } from '@ehm/schema';
import { clubOf, fixturesOfClub, squadOf, updateClub } from '../base/index.ts';
import { applyEffects, eventCtx, logEvent, randomDef } from './events.ts';

type Pledge = World['clubs'][number]['events']['pledges'][number];

function progress(world: World, clubId: string, p: Pledge): number {
  const games = fixturesOfClub(world, clubId).filter((f) => f.result && f.date >= p.from && f.date <= world.date);
  if (p.kind === 'wins') return games.filter((f) => (f.home === clubId ? f.result!.score[0] > f.result!.score[1] : f.result!.score[1] > f.result!.score[0])).length;
  if (p.kind === 'goals') return games.reduce((s, f) => s + (f.result!.goals ?? []).filter((g) => g.p === p.subject).length, 0);
  return squadOf(world, clubId).filter((x) => x.bond && x.bond.since >= p.from).length;
}

/** Zusagen eines Vereins prüfen (täglich aus `flow`) */
export function checkPledges(world: World, clubId: string): World {
  const club = clubOf(world, clubId);
  if (!club?.events.pledges.length) return world;
  let w = world;
  const open: Pledge[] = [];
  for (const p of club.events.pledges) {
    const kept = progress(w, clubId, p) >= p.target;
    if (!kept && w.date < p.until) { open.push(p); continue; }
    const def = randomDef(p.defId);
    const opt = def?.options.find((o) => o.id === p.option);
    if (!def || !opt) continue;
    const subject = p.subject ? w.players.find((x) => x.id === p.subject) : undefined;
    const ctx = eventCtx(w, clubId, w.date, { pledgeState: kept ? 'kept' : 'broken', ...(subject && { subject }) });
    const res = opt.resolve(ctx);
    w = applyEffects(w, clubId, res.effects, ctx);
    w = logEvent(w, clubId, { date: w.date, defId: def.id, title: def.title(ctx), text: res.text, tone: res.tone }, `${def.id}:zusage`);
  }
  return updateClub(w, clubId, (c) => ({ ...c, events: { ...c.events, pledges: open } }));
}
