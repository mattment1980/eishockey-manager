/** Läufe des Entwickler-Labors auf mehrere Web Worker verteilen (X-12). Die Basis wird je Profil für die Sitzung gemerkt. */
import type { LAB } from '@ehm/data';
import type { LabRequest, LabResponse } from './lab.worker.ts';

type Run = LAB.Run;
export type Job = { key: string; seed: number; seasons: number; params: Record<string, unknown> };

const basisCache = new Map<string, Run[]>();
export const cachedBasis = (profil: string) => basisCache.get(profil);
export const rememberBasis = (profil: string, runs: Run[]) => basisCache.set(profil, runs);

export const workerCount = (jobs: number) => Math.max(1, Math.min(jobs, (navigator.hardwareConcurrency || 2) - 1 || 1));

/** Führt alle Läufe aus; `onProgress(gespielte Saisons gesamt)`. Liefert eine Stopp-Funktion und das Ergebnis je Job-Schlüssel. */
export function runJobs(jobs: Job[], onProgress: (seasons: number) => void): { stop: () => void; result: Promise<Map<string, Run[]>> } {
  const workers: Worker[] = [];
  let stopped = false;
  const out = new Map<string, Run[]>();
  const progress = new Map<number, number>();
  const result = new Promise<Map<string, Run[]>>((resolve, reject) => {
    const queue = jobs.map((j, id) => ({ ...j, id }));
    let open = queue.length;
    if (!open) return resolve(out);
    const next = (w: Worker) => {
      const j = queue.shift();
      if (!j || stopped) { w.terminate(); return; }
      w.onmessage = (e: MessageEvent<LabResponse>) => {
        const m = e.data;
        if (m.type === 'progress') { progress.set(m.id, m.done); onProgress([...progress.values()].reduce((a, b) => a + b, 0)); return; }
        if (m.type === 'error') { stopped = true; workers.forEach((x) => x.terminate()); reject(new Error(m.message)); return; }
        if (m.type === 'done') out.set(j.key, [...(out.get(j.key) ?? []), m.run]);
        if (--open === 0) { workers.forEach((x) => x.terminate()); resolve(out); } else next(w);
      };
      w.onerror = (ev) => { stopped = true; workers.forEach((x) => x.terminate()); reject(new Error(ev.message || 'Fehler im Labor-Worker')); };
      w.postMessage({ kind: 'run', id: j.id, seed: j.seed, seasons: j.seasons, params: j.params } satisfies LabRequest);
    };
    for (let i = 0; i < workerCount(queue.length); i++) {
      const w = new Worker(new URL('./lab.worker.ts', import.meta.url), { type: 'module' });
      workers.push(w);
      next(w);
    }
  });
  return { stop: () => { stopped = true; workers.forEach((w) => w.terminate()); }, result };
}

/** Vereinsliste einer Startwelt (im Worker erzeugt, damit die Oberfläche nicht hängt) */
export function loadClubs(seed: number): Promise<LAB.LabClub[]> {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL('./lab.worker.ts', import.meta.url), { type: 'module' });
    w.onmessage = (e: MessageEvent<LabResponse>) => { w.terminate(); if (e.data.type === 'clubs') resolve(e.data.clubs); else if (e.data.type === 'error') reject(new Error(e.data.message)); };
    w.onerror = (ev) => { w.terminate(); reject(new Error(ev.message)); };
    w.postMessage({ kind: 'clubs', id: 0, seed } satisfies LabRequest);
  });
}

/** Spielserien je Szenario auf Worker verteilen; `onProgress(gespielte Spiele gesamt)` */
export function runSeries(list: LAB.SeriesOptions[], onProgress: (games: number) => void): { stop: () => void; result: Promise<LAB.SeriesStats[]> } {
  const workers: Worker[] = [];
  let stopped = false;
  const out: LAB.SeriesStats[] = [];
  const progress = new Map<number, number>();
  const result = new Promise<LAB.SeriesStats[]>((resolve, reject) => {
    const queue = list.map((opts, id) => ({ opts, id }));
    let open = queue.length;
    if (!open) return resolve(out);
    const next = (w: Worker) => {
      const j = queue.shift();
      if (!j || stopped) { w.terminate(); return; }
      w.onmessage = (e: MessageEvent<LabResponse>) => {
        const m = e.data;
        if (m.type === 'progress') { progress.set(m.id, m.done); onProgress([...progress.values()].reduce((a, b) => a + b, 0)); return; }
        if (m.type === 'error') { stopped = true; workers.forEach((x) => x.terminate()); reject(new Error(m.message)); return; }
        if (m.type === 'series') out[j.id] = m.stats;
        if (--open === 0) { workers.forEach((x) => x.terminate()); resolve(out); } else next(w);
      };
      w.onerror = (ev) => { stopped = true; workers.forEach((x) => x.terminate()); reject(new Error(ev.message || 'Fehler im Labor-Worker')); };
      w.postMessage({ kind: 'series', id: j.id, opts: j.opts } satisfies LabRequest);
    };
    for (let i = 0; i < workerCount(queue.length); i++) {
      const w = new Worker(new URL('./lab.worker.ts', import.meta.url), { type: 'module' });
      workers.push(w);
      next(w);
    }
  });
  return { stop: () => { stopped = true; workers.forEach((w) => w.terminate()); }, result };
}
