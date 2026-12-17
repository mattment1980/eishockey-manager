/**
 * P-12 b5c Pressekonferenz beantworten (Matthias 14.12.2026). Fragen wählt `effects/press.ts`; hier wirken die Antworten wie Anlässe
 * (`applyAnlass`, öffentlich, im Feed). Presseraum verstärkt gute und dämpft schlechte Ausgänge (`EVT.PRESS.ROOM`). Bleibt eine Frage offen,
 * antwortet nach `EVT.PRESS.SPOKES_DAYS` Tagen der Co-Trainer nach seinem Charakter.
 */
import { INPUT_MSG, type Refused, refuseInput } from '../base/index.ts';
import type { World } from '@ehm/schema';
import { EVT } from '../config/events.ts';
import { clubOf, daysBetween, roomLevel, staffOfClub, updateClub } from '../base/index.ts';
import { type Effect, type Outcome, randomDef } from '../effects/index.ts';
import { applyAnlass, lageCtx, leanChoice } from './lageEvents.ts';

/** Presseraum: gute Ausgänge stärker, schlechte schwächer (nur Beträge) */
function roomScaled(out: Outcome, level: number): Outcome {
  const f = out.tone === 'good' ? 1 + EVT.PRESS.ROOM * level : out.tone === 'bad' ? Math.max(0, 1 - EVT.PRESS.ROOM * level) : 1;
  if (f === 1) return out;
  return { ...out, effects: out.effects.map((e) => ('amount' in e && e.kind !== 'money' ? { ...e, amount: e.amount * f } : e) as Effect) };
}

/** Eine Frage der laufenden Pressekonferenz beantworten */
export function answerPk(world: World, clubId: string, questionId: string, answerId?: string): World;
export function answerPk(world: World, clubId: string, questionId: string, answerId?: string): World | Refused {
  const club = clubOf(world, clubId);
  const press = club?.events.press;
  const q = press?.questions.find((x) => x.id === questionId);
  if (press && !q) return refuseInput(world, INPUT_MSG.unknown);
  if (!club || !press || !q || press.answered.includes(questionId)) return world;
  const def = randomDef(questionId);
  if (!def) return world;
  const subs = q.subjects.map((id) => world.players.find((p) => p.id === id)).filter((p) => !!p);
  const ctx = lageCtx(world, clubId, world.date, { subject: subs[0], subject2: subs[1] });
  const staff = staffOfClub(world, clubId);
  const spokes = staff.find((s) => s.role === 'assistantCoach') ?? staff.find((s) => s.role === 'headCoach');
  const opt = answerId ? def.options.find((o) => o.id === answerId) : leanChoice(def, spokes, ctx.roll(`pk-wahl:${def.id}`));
  if (!opt) return world;
  const out = roomScaled(opt.resolve({ ...ctx, pendingOption: { defId: def.id, option: opt.id } }), roomLevel(club, 'press'));
  let w = applyAnlass(world, clubId, def, ctx, out, { option: opt.id, label: opt.label, popup: !!answerId, ...(!answerId && spokes && { byCoach: spokes }) });
  const answered = [...press.answered, questionId];
  w = updateClub(w, clubId, (c) => ({ ...c, events: { ...c.events, press: answered.length >= press.questions.length ? null : { ...press, answered } } }));
  return w;
}

/** Offene Fragen nach einigen Tagen: der Co-Trainer antwortet (wöchentlich aus dem Ablauf) */
export function closePress(world: World, clubId: string, date: string): World {
  const press = clubOf(world, clubId)?.events.press;
  if (!press || daysBetween(press.date, date) < EVT.PRESS.SPOKES_DAYS) return world;
  let w = world;
  for (const q of press.questions) if (!press.answered.includes(q.id)) w = answerPk(w, clubId, q.id);
  return updateClub(w, clubId, (c) => ({ ...c, events: { ...c.events, press: null } }));
}
