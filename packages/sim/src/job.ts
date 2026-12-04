/**
 * Ein Lauf der Simulationsumgebung: eine Welt, eine Variante, n Saisons. Ohne Node-APIs – läuft im Worker (Node oder Browser).
 * Die Kennzahlen je Saison sammelt vorerst `LAB.simulateLab` aus dem alten Labor; es zieht mit Lieferung 6 hierher um.
 */
import { LAB } from '@ehm/data';
import { applyOverrides, configHash, type Overrides } from './overrides.ts';
import { buildTeams, playMatches, type MatchJob, type Rec, type TeamsJob } from './match/play.ts';
import type { LabLeague } from './match/teams.ts';
import { quickPlayer, type Calibration } from './match/quick.ts';

export interface Job { kind?: 'welt'; mode: 'basis' | 'strategie'; seed: number; seasons: number; params: Overrides; /** Würfeltabelle: Spiele würfeln statt mit der Engine rechnen */ cal?: Calibration | null }
export interface JobResult { job: Job; configHash: string; seconds: number; run: LAB.Run }

export function runJob(job: Job, onSeason?: (done: number, seconds: number) => void): JobResult {
  const t0 = Date.now();
  applyOverrides(job.params);
  const hash = configHash();
  const run = LAB.simulateLab(job.mode, job.seed, job.seasons, (_r, done, seconds) => onSeason?.(done, seconds), { play: job.cal ? quickPlayer(job.cal) : undefined });
  return { job, configHash: hash, seconds: Math.round((Date.now() - t0) / 100) / 10, run };
}

/** Spiel-Labor: ein Abschnitt von Spielen einer Welt mit einer Variante */
export interface MatchJobResult { configHash: string; seconds: number; recs: Rec[] }
export function runMatchJob(job: MatchJob & { params: Overrides }): MatchJobResult {
  const t0 = Date.now();
  applyOverrides(job.params);
  const hash = configHash();
  const recs = playMatches(job);
  return { configHash: hash, seconds: Math.round((Date.now() - t0) / 100) / 10, recs };
}

/** Spiel-Labor: Mannschaften einer Welt unter den Stellschrauben der Variante bauen */
export function runTeamsJob(job: TeamsJob & { params: Overrides }): LabLeague[] {
  applyOverrides(job.params);
  return buildTeams(job);
}
