/**
 * Ticker mit Schlagzeilen (I-75, Prototyp): Zu jeder Kommentarzeile Rang und Schlagzeile, abgeleitet aus Fakten des Spiels
 * (Ereignis, Lage, Szenenprotokoll). Die Sätze selbst bleiben die des Kommentators.
 */
import type { MatchEvent, MatchResult, Narrator, Side } from '@ehm/core';

type Line = ReturnType<Narrator['ticker']>[number];
export interface TickerItem {
  t: number; clock: string; period: number; text: string; team?: Side;
  /** goal = großer Block, big = Schlagzeile, small = ruhige Zeile, break = Trennzeile Drittel, end = Schluss */
  rank: 'goal' | 'big' | 'small' | 'break' | 'end';
  kind: Line['type']; head?: string; face?: string; score?: string;
}

const pick = (xs: string[], text: string, n: number) => { const free = xs.filter((x) => !text.toLowerCase().includes(x.replace(/[!?]/g, '').toLowerCase())); return (free.length ? free : xs)[n % (free.length || xs.length)]; };

function goalHead(tags: ReadonlySet<string>, wasBehind: boolean, score: string): string {
  const has = (x: string) => tags.has(x);
  if (has('otWinner') || has('sudden')) return 'Die Entscheidung!';
  if (has('equalizer')) return has('lastMinute') ? 'Ausgleich in letzter Minute!' : has('late') ? 'Später Ausgleich!' : has('comeback') ? 'Aufgeholt!' : 'Ausgleich!';
  if (has('en')) return 'Ins leere Tor!';
  if (has('goAhead')) return has('late') ? 'Spät die Führung!' : wasBehind ? 'Spiel gedreht!' : 'Wieder vorn!';
  if (has('opener')) return 'Das erste Tor!';
  if (has('shGoal')) return 'Tor in Unterzahl!';
  if (has('quickDouble')) return 'Doppelschlag!';
  if (has('hattrick')) return 'Dreierpack!';
  if (has('cut')) return 'Wieder dran!';
  if (has('brace')) return 'Doppelpack!';
  if (has('ppGoal')) return 'Powerplay sitzt!';
  return has('bigLead') ? `Schon ${score}!` : 'Nachgelegt!';
}

export function tickerItems(result: MatchResult, nar: Narrator, teams: [string, string]): TickerItem[] {
  const out: TickerItem[] = [], events = result.events, sc = result.scenes ?? [];
  const near = <T extends { t: number }>(xs: T[], t: number, ok: (x: T) => boolean, d = 1) => xs.filter((x) => Math.abs(x.t - t) <= d && ok(x)).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
  const score: [number, number] = [0, 0], behind = [false, false];
  let duel = '', row = 0, n = 0, lastCoach = -9, pulled = -99;
  const lines = nar.ticker(), endT = lines[lines.length - 1]?.t;
  for (const l of lines) {
    // Technik gehört in den Reiter „Coaching“, nicht in den Kommentar
    if (l.type === 'coach' && /Regel „/.test(l.text)) continue;
    const x: TickerItem = { t: l.t, clock: l.clock, period: l.period, text: l.text, team: l.team, rank: 'small', kind: l.type };
    n++;
    if (l.type === 'goal') {
      const e = near(events, l.t, (q: MatchEvent) => q.type === 'goal' && q.team === l.team);
      const s = l.team!;
      score[s]++;
      x.score = score.join(':'); x.rank = 'goal'; x.face = e?.players?.scorer;
      x.head = goalHead(e ? nar.tagsOf(e) : new Set(), behind[s], x.score);
      if (score[s] > score[1 - s]) behind[1 - s] = true;
    } else if (l.type === 'save') {
      const e = near(events, l.t, (q: MatchEvent) => q.type === 'shot' && q.result === 'saved' && q.team !== l.team);
      const key = `${e?.players?.goalie}:${e?.players?.shooter}`;
      row = key === duel ? row + 1 : 1; duel = key;
      x.rank = 'big'; x.face = e?.players?.goalie;
      const g = nar.lastName(e?.players?.goalie);
      x.head = row === 2 ? `Schon wieder ${g}!` : row > 2 ? `${g} gewinnt auch Duell ${row}!` : pick(['Gehalten!', 'Glanztat!', 'Was für ein Reflex!', 'Stark!'], l.text, n);
    } else if (l.type === 'penalty') {
      const p = near(sc, l.t, (q) => q.kind === 'penalty' && q.side === l.team);
      const m = Number(p?.minutes ?? 2);
      x.rank = 'big'; x.head = m >= 5 ? 'Fünf Minuten!' : `${m === 4 ? '2 + 2' : m} Minuten ${teams[l.team!]}`;
    } else if (l.type === 'shootout') { x.rank = 'big'; x.head = /gewinnt/.test(l.text) ? 'Entschieden!' : undefined; } else if (l.type === 'period') {
      x.rank = l.t === endT ? 'end' : 'break';
      if (x.rank === 'end') { const r = result.score, w = r[0] > r[1] ? 0 : 1; x.team = w; x.head = `Sieg ${teams[w]}!`; x.score = r.join(':'); }
    } else {
      const at = (kind: string) => near(sc, l.t, (q) => q.kind === kind, 0.6);
      const mom = l.type === 'info' ? at('momentum') : undefined;
      if (l.type === 'coach' && at('torhueter_raus') && l.t - pulled > 60) { pulled = l.t; x.rank = 'big'; x.head = 'Torhüter raus!'; }
      else if (l.type === 'coach' && at('auszeit')) { x.rank = 'big'; x.head = 'Auszeit'; }
      else if (mom && mom.side === l.team && l.t - (out[out.length - 1]?.rank === 'goal' ? out[out.length - 1].t : -99) > 5) { x.rank = 'big'; x.head = `Druck von ${teams[l.team!]}`; }
      else if (l.team === undefined && l.period === 3 && l.t > 3300) { x.rank = 'big'; x.head = 'Schlussphase!'; }
      // zwei Trainerzeilen zum gleichen Augenblick: eine genügt
      if (l.type === 'coach') { if (x.rank === 'small' && l.t - lastCoach < 2) continue; lastCoach = l.t; }
    }
    out.push(x);
  }
  return out;
}
