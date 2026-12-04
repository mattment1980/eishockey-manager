import type { World } from '@ehm/schema';
import { advanceSummerToNext, offseasonDay } from '@ehm/data';
import { simulateMatch, playDay, playDays, nextFixtureOf, type MatchInput, type MatchResult, humanComp, compOf, advanceToNextEvent, advanceDay } from '@ehm/core';

export type WorkerRequest =
  | { type: 'match'; input: MatchInput }
  | { type: 'day'; world: World; preplayed: Record<string, MatchResult> }
  | { type: 'days'; world: World; count: number; untilOwnGameOf?: string; untilRegularEnd?: boolean; askLineupOf?: string; coverLineupOf?: string }
  | { type: 'next'; world: World; clubId: string }
  | { type: 'oneDay'; world: World }
  | { type: 'summerNext'; world: World; clubId: string }
  | { type: 'summerDay'; world: World };

export type WorkerResponse =
  | { type: 'match'; result: MatchResult }
  | { type: 'world'; world: World }
  | { type: 'error'; message: string };

self.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const req = e.data;
  const post = (r: WorkerResponse) => (self as unknown as Worker).postMessage(r);
  try {
    handle(req, post);
  } catch (err) {
    post({ type: 'error', message: err instanceof Error ? err.message : String(err) });
  }
};

function handle(req: WorkerRequest, post: (r: WorkerResponse) => void) {
  if (req.type === 'match') post({ type: 'match', result: simulateMatch(req.input) });
  if (req.type === 'day') post({ type: 'world', world: playDay(req.world, req.preplayed).world });
  if (req.type === 'next') post({ type: 'world', world: advanceToNextEvent(req.world, req.clubId) });
  if (req.type === 'oneDay') post({ type: 'world', world: advanceDay(req.world).world });
  if (req.type === 'summerNext') post({ type: 'world', world: advanceSummerToNext(req.world, req.clubId) });
  if (req.type === 'summerDay') post({ type: 'world', world: offseasonDay(req.world) });
  if (req.type === 'days') {
    const world = playDays(req.world, req.count, (w) => {
      const c = humanComp(w);
      if (req.untilRegularEnd && c?.finalStandings) return true;
      const own = req.untilOwnGameOf ? compOf(w, req.untilOwnGameOf) : null;
      if (req.untilOwnGameOf && own && nextFixtureOf(own, req.untilOwnGameOf)) return true;
      return false;
    }, { askLineupOf: req.askLineupOf, coverLineupOf: req.coverLineupOf });
    post({ type: 'world', world });
  }
}
