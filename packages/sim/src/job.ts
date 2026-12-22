/**
 * Ein Lauf der Simulationsumgebung: eine Welt, eine Variante, n Saisons. Ohne Node-APIs – läuft im Worker (Node oder Browser).
 * Die Kennzahlen je Saison sammelt vorerst `LAB.simulateLab` aus dem alten Labor; es zieht mit Lieferung 6 hierher um.
 */
import { LAB, exportWorldJson } from '@ehm/data';
import type { World } from '@ehm/schema';
import { applyOverrides, configHash, type Overrides } from './overrides.ts';
import { buildTeams, playMatches, type MatchJob, type Rec, type TeamsJob } from './match/play.ts';
import type { LabLeague } from './match/teams.ts';
import { quickPlayer, type Calibration } from './match/quick.ts';

export interface Job {
  kind?: 'welt'; seed: number; seasons: number; params: Overrides; /** Würfeltabelle: Spiele würfeln statt mit der Engine rechnen */ cal?: Calibration | null;
  /** T-10 0.3: Spielstand (JSON), ab dem gerechnet wird (Verzweigen); Kennung des Stands für den Zwischenspeicher */
  start?: string; startKey?: string;
  /** T-10 0.3: nach diesen abgeschlossenen Saisons den Spielstand mitliefern */
  snapshotAfter?: number[];
  /** Rohdaten je Spiel, Woche und Spieler und die Endwelt mitliefern (`--detail`) */
  detail?: boolean;
}
export interface JobResult { job: Job; configHash: string; seconds: number; run: LAB.Run; /** Rohdaten (JSON) und Endwelt (JSON) bei `detail` */ detail?: string; endWorld?: string; /** Spielstände nach Saison n (JSON) */ snapshots?: Record<number, string>; /** Zuschauer der Saison n je Verein (im Spielstand schon geleert) */ snapshotAttendance?: Record<number, Record<string, LAB.SeasonAttendance>> }

export function runJob(job: Job, onSeason?: (done: number, seconds: number) => void): JobResult {
  const t0 = Date.now();
  applyOverrides(job.params);
  const hash = configHash();
  const snapshots: Record<number, string> = {};
  const snapshotAttendance: Record<number, Record<string, LAB.SeasonAttendance>> = {};
  const seasons: LAB.DetailSeason[] = [];
  let endWorld = '';
  let start: World | undefined;
  // Spielstand roh übernehmen (nicht über `importWorldJson`: das Laden ergänzt fehlende Teile und würde den Lauf verändern)
  if (job.start) start = JSON.parse(job.start) as World;
  const run = LAB.simulateLab(job.seed, job.seasons, (_r, done, seconds) => onSeason?.(done, seconds), {
    play: job.cal ? quickPlayer(job.cal) : undefined, start,
    onDetail: job.detail ? (d) => { seasons.push(d); } : undefined,
    onSeasonClosed: job.detail ? (w) => { if (seasons.length === job.seasons - 1) endWorld = exportWorldJson(w); } : undefined,
    snapshotAfter: job.snapshotAfter, onSnapshot: (w, done, att) => { snapshots[done] = exportWorldJson(w); snapshotAttendance[done] = att; },
  });
  // Spielstand nicht im Ergebnis-Job mitschleppen (groß)
  const { start: _s, ...jobOut } = job;
  return { job: jobOut, configHash: hash, seconds: Math.round((Date.now() - t0) / 100) / 10, run, ...(job.detail ? { detail: JSON.stringify({ seed: job.seed, params: job.params, spalten: LAB.DETAIL_COLS, namen: run.names, saisons: seasons }), endWorld } : {}), ...(Object.keys(snapshots).length ? { snapshots, snapshotAttendance } : {}) };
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
