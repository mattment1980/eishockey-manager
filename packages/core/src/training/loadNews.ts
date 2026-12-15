import type { Club, News, Player, World } from '@ehm/schema';
import { myNews, squadOf } from '../base/index.ts';
import { conditionBehind } from './conditioning.ts';
import { LOAD_PHASE_LABEL } from './loadPlan.ts';

/**
 * Meldungen der Belastungssteuerung zum Wochenbeginn (P-25 F19, F29): Der Manager sieht nur die Ausnahmen.
 * Eine Sammelmeldung: was der Co-Trainer in den Spielen der letzten Woche rotiert hat und ob er die neue Woche sanfter angesetzt hat.
 * Dazu einmal je Spieler „Kondition im Keller“, wenn ein aufgestellter Spieler neu deutlich unter den Schnitt der Aufgestellten fällt.
 * `before` ist der Verein vor der neuen Trainingswoche (mit den Eingriffen der letzten Woche), `after` danach.
 */
export function loadWeekNews(world: World, before: Club, after: Club, start: string): News[] {
  const squad = squadOf(world, before.id);
  const name = (p: Player) => `${p.firstName[0]}. ${p.lastName}`;
  const out: News[] = [];
  const parts: string[] = [];
  const braked = after.training.week?.braked;
  if (braked) parts.push(`Die Mannschaft ist müde – diese Woche „${LOAD_PHASE_LABEL[braked.to]}“ statt „${LOAD_PHASE_LABEL[braked.from]}“ (zurücknehmen unter Training).`);
  const rotated = before.training.week?.rotated ?? [];
  const list = (kind: 'rest' | 'dosed') => {
    const count = new Map<string, number>();
    for (const m of rotated) if (m.kind === kind) count.set(m.playerId, (count.get(m.playerId) ?? 0) + 1);
    return [...count].map(([id, n]) => { const p = squad.find((x) => x.id === id); return p ? `${name(p)}${n > 1 ? ` (${n}×)` : ''}` : ''; }).filter(Boolean).join(', ');
  };
  const rest = list('rest'), dosed = list('dosed');
  if (rest || dosed) parts.push(`Rotation der letzten Woche: ${[rest ? `Pause für ${rest}` : '', dosed ? `dosiert ${dosed}` : ''].filter(Boolean).join('; ')}.`);
  if (parts.length) out.push(myNews(start, `Co-Trainer: ${parts.join(' ')}`, 'load.week'));

  const plan = before.matchplan;
  if (plan) {
    const lined = new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat()]);
    const ps = squad.filter((p) => lined.has(p.id) && !p.injury);
    // Stand der Vorwoche aus dem Verlauf: gemeldet wird nur, wer neu unter die Schwelle fällt
    const was = new Set(conditionBehind(ps, (p) => p.condition.trail?.at(-1)?.k ?? p.condition.conditioning).map((p) => p.id));
    const fresh = conditionBehind(ps).filter((p) => !was.has(p.id) && !!p.condition.trail?.length);
    if (fresh.length) out.push(myNews(start, `Kondition im Keller: ${fresh.map(name).join(', ')} ${fresh.length === 1 ? 'liegt' : 'liegen'} deutlich unter dem Schnitt der Mannschaft. Einzeltraining „Kondition“ hilft beim Aufholen.`, 'load.low'));
  }
  return out;
}
