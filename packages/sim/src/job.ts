/**
 * Ein Lauf der Simulationsumgebung: eine Welt, eine Variante, n Saisons. Ohne Node-APIs – läuft im Worker (Node oder Browser).
 * Die Kennzahlen je Saison sammelt vorerst `LAB.simulateLab` aus dem alten Labor; es zieht mit Lieferung 6 hierher um.
 */
import { LAB } from '@ehm/data';
import { applyOverrides, configHash, type Overrides } from './overrides.ts';

export interface Job { mode: 'basis' | 'strategie'; seed: number; seasons: number; params: Overrides }
export interface JobResult { job: Job; configHash: string; seconds: number; run: LAB.Run }

export function runJob(job: Job, onSeason?: (done: number, seconds: number) => void): JobResult {
  const t0 = Date.now();
  applyOverrides(job.params);
  const hash = configHash();
  const run = LAB.simulateLab(job.mode, job.seed, job.seasons, (_r, done, seconds) => onSeason?.(done, seconds));
  return { job, configHash: hash, seconds: Math.round((Date.now() - t0) / 100) / 10, run };
}
