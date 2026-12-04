/** Worker der Simulationsumgebung (Node `worker_threads`): bekommt einen Job, meldet Fortschritt, liefert das Ergebnis */
import { parentPort, workerData } from 'node:worker_threads';
import { runJob, type Job } from './job.ts';

const job = workerData as Job;
const res = runJob(job, (done, seconds) => parentPort!.postMessage({ type: 'progress', done, seconds }));
parentPort!.postMessage({ type: 'done', res });
