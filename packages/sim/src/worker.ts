/** Worker der Simulationsumgebung (Node `worker_threads`): bekommt einen Job, meldet Fortschritt, liefert das Ergebnis */
import { parentPort, workerData } from 'node:worker_threads';
import { runJob, runMatchJob, runTeamsJob, type Job } from './job.ts';
import type { MatchJob, TeamsJob } from './match/play.ts';
import type { Overrides } from './overrides.ts';
import { runStrategyJob, type StrategyJob } from './strategy.ts';
import { runPlanJob, type PlanJob } from './plan.ts';

const job = workerData as Job | StrategyJob | PlanJob | ((MatchJob | TeamsJob) & { params: Overrides });
if (job.kind === 'spiel') parentPort!.postMessage({ type: 'done', res: runMatchJob(job) });
else if (job.kind === 'teams') parentPort!.postMessage({ type: 'done', res: runTeamsJob(job) });
else if (job.kind === 'plan') parentPort!.postMessage({ type: 'done', res: runPlanJob(job, (done, seconds) => parentPort!.postMessage({ type: 'progress', done, seconds })) });
else if (job.kind === 'strategie') parentPort!.postMessage({ type: 'done', res: runStrategyJob(job, (done, seconds) => parentPort!.postMessage({ type: 'progress', done, seconds })) });
else {
  const res = runJob(job, (done, seconds) => parentPort!.postMessage({ type: 'progress', done, seconds }));
  parentPort!.postMessage({ type: 'done', res });
}
