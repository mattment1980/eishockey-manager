/** Faktenticker (I-75, Prototyp): hält fest, was passiert ist, ohne Wertung. Quelle sind nur Ereignisse und Szenenprotokoll. */
import type { MatchResult, Side } from '@ehm/core';

export interface FactItem {
  t: number; period: number; clock: string; kind: 'goal' | 'penalty' | 'period' | 'goalie' | 'timeout' | 'shootout' | 'end';
  team?: Side; score?: string; player?: string; title: string; detail?: string;
}
const PERIOD = ['1. Drittel', '2. Drittel', '3. Drittel', 'Verlängerung'];

export function factItems(r: MatchResult, name: (id?: string) => string, seasonGoals: (id: string) => number): FactItem[] {
  const out: FactItem[] = [], score: [number, number] = [0, 0], shots: [number, number] = [0, 0], tonight = new Map<string, number>();
  const at = (t: number) => { const period = Math.min(4, Math.floor(Math.max(0, t - 0.01) / 1200) + 1), s = Math.round(t - (period - 1) * 1200); return { t, period, clock: `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` }; };
  const pen = (r.scenes ?? []).filter((s) => s.kind === 'penalty');
  for (const e of r.events) {
    const T = at(e.t);
    if (e.type === 'shot' && e.result === 'saved') shots[e.team]++;
    if (e.type === 'goal') {
      score[e.team]++; shots[e.team]++;
      const id = e.players!.scorer!, n = (tonight.get(id) ?? 0) + 1; tonight.set(id, n);
      const [mine, theirs] = e.strength.split('v').map(Number);
      const how = [theirs >= 6 ? 'Leeres Tor' : mine > theirs && mine <= 5 ? `Überzahl ${mine} gegen ${theirs}` : mine < theirs ? `Unterzahl ${mine} gegen ${theirs}` : '', `${seasonGoals(id) + n}. Saisontor`].filter(Boolean).join(' · ');
      const a = [e.players?.assist1, e.players?.assist2].filter(Boolean).map((x) => name(x)).join(', ');
      out.push({ ...T, kind: 'goal', team: e.team, score: score.join(':'), player: id, title: name(id), detail: `${a ? `Vorlage: ${a}` : 'Ohne Vorlage'}\n${how}` });
    }
    if (e.type === 'penalty') {
      const p = pen.find((x) => x.player === e.players?.player && Math.abs(x.t - e.t) <= 1), m = Number(p?.minutes ?? 2);
      out.push({ ...T, kind: 'penalty', team: e.team, title: `${m} Min. ${name(e.players?.player)}`, detail: (e.result ?? '').replace(/ \((5 Min|2\+2)\)$/, '') });
    }
    if (e.type === 'periodEnd') out.push({ ...T, kind: 'period', score: score.join(':'), title: `Ende ${PERIOD[e.period - 1] ?? 'Verlängerung'}`, detail: `Schüsse gesamt ${shots.join(':')}` });
    if (e.type === 'shootoutAttempt') out.push({ ...T, kind: 'shootout', team: e.team, title: `Penalty ${name(e.players?.shooter)}`, detail: e.result === 'goal' ? 'verwandelt' : 'nicht verwandelt' });
  }
  for (const s of r.scenes ?? []) {
    if (s.kind === 'torhueter_raus') out.push({ ...at(s.t), kind: 'goalie', team: s.side, title: 'Torhüter vom Eis', detail: 'Sechster Feldspieler' });
    if (s.kind === 'torhueter_zurueck') out.push({ ...at(s.t), kind: 'goalie', team: s.side, title: 'Torhüter zurück' });
    if (s.kind === 'torhueterwechsel') out.push({ ...at(s.t), kind: 'goalie', team: s.side, title: 'Torhüterwechsel' });
    if (s.kind === 'auszeit') out.push({ ...at(s.t), kind: 'timeout', team: s.side, title: 'Auszeit' });
  }
  const order = { goal: 0, penalty: 1, timeout: 2, goalie: 2, shootout: 3, period: 4, end: 5 };
  out.sort((a, b) => Math.round(a.t) - Math.round(b.t) || order[a.kind] - order[b.kind]);
  const last = out[out.length - 1];
  out.push({ t: (last?.t ?? 3600) + 0.01, period: last?.period ?? 3, clock: last?.clock ?? '20:00', kind: 'end', score: r.score.join(':'), title: r.decidedIn === 'SO' ? 'Endstand nach Penaltyschießen' : r.decidedIn === 'OT' ? 'Endstand nach Verlängerung' : 'Endstand', detail: `Drittel ${r.periodScores.map((x) => x.join(':')).join(', ')}` });
  return out;
}
