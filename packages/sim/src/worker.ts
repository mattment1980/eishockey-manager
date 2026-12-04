/** Worker der Simulationsumgebung (Node `worker_threads`): bekommt einen Job, meldet Fortschritt, liefert das Ergebnis */
import { parentPort, workerData } from 'node:worker_threads';
import { runJob, runMatchJob, runTeamsJob, type Job } from './job.ts';
import type { MatchJob, TeamsJob } from './match/play.ts';
import type { Overrides } from './overrides.ts';

const job = workerData as Job | ((MatchJob | TeamsJob) & { params: Overrides });
if (job.kind === 'spiel') parentPort!.postMessage({ type: 'done', res: runMatchJob(job) });
else if (job.kind === 'teams') parentPort!.postMessage({ type: 'done', res: runTeamsJob(job) });
else {
  const res = runJob(job, (done, seconds) => parentPort!.postMessage({ type: 'progress', done, seconds }));
  parentPort!.postMessage({ type: 'done', res });
}
