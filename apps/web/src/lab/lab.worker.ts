/** Entwickler-Labor (X-12): Langzeit-Lauf einer Welt oder Spielserie mit überschriebenen Stellschrauben, getrennt vom Spiel */
import { LAB } from '@ehm/data';

export type LabRequest =
  | { kind: 'run'; id: number; seed: number; seasons: number; params: Record<string, unknown> }
  | { kind: 'series'; id: number; opts: LAB.SeriesOptions }
  | { kind: 'clubs'; id: number; seed: number };
export type LabResponse =
  | { id: number; type: 'progress'; done: number }
  | { id: number; type: 'done'; run: LAB.Run }
  | { id: number; type: 'series'; stats: LAB.SeriesStats }
  | { id: number; type: 'clubs'; clubs: ReturnType<typeof LAB.labClubs> }
  | { id: number; type: 'error'; message: string };

self.onmessage = (e: MessageEvent<LabRequest>) => {
  const m = e.data;
  const post = (r: LabResponse) => (self as unknown as Worker).postMessage(r);
  try {
    if (m.kind === 'clubs') return post({ id: m.id, type: 'clubs', clubs: LAB.labClubs(m.seed) });
    if (m.kind === 'series') return post({ id: m.id, type: 'series', stats: LAB.matchSeries(m.opts, (done) => post({ id: m.id, type: 'progress', done })) });
    const undo = LAB.applyParams(m.params);
    try {
      const run = LAB.simulateLab('basis', m.seed, m.seasons, (_r, done) => post({ id: m.id, type: 'progress', done }));
      post({ id: m.id, type: 'done', run });
    } finally {
      undo();
    }
  } catch (err) {
    post({ id: m.id, type: 'error', message: err instanceof Error ? err.message : String(err) });
  }
};
