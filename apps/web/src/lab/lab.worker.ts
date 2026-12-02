/** Entwickler-Labor (X-12): ein Langzeit-Lauf einer Welt mit überschriebenen Stellschrauben, getrennt vom Spiel */
import { LAB } from '@ehm/data';

export type LabRequest = { id: number; seed: number; seasons: number; params: Record<string, unknown> };
export type LabResponse =
  | { id: number; type: 'progress'; done: number }
  | { id: number; type: 'done'; run: LAB.Run }
  | { id: number; type: 'error'; message: string };

self.onmessage = (e: MessageEvent<LabRequest>) => {
  const { id, seed, seasons, params } = e.data;
  const post = (r: LabResponse) => (self as unknown as Worker).postMessage(r);
  let undo = () => {};
  try {
    undo = LAB.applyParams(params);
    const run = LAB.simulateLab('basis', seed, seasons, (_r, done) => post({ id, type: 'progress', done }));
    post({ id, type: 'done', run });
  } catch (err) {
    post({ id, type: 'error', message: err instanceof Error ? err.message : String(err) });
  } finally {
    undo();
  }
};
