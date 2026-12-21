/** Gemeinsame Teile der Simulationsumgebung für die Befehle (Node): Code-Stand, Worker-Bündel, Verteilen auf Worker */
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { build } from 'esbuild';
import { generateWorld } from '@ehm/data';
import { matchInputFor, simulateMatch } from '@ehm/core';
import { KENNZAHLEN_SEED } from './kennzahlen-lib.ts';

// fileURLToPath statt .pathname: unter Windows sonst „/C:/…“ und damit „C:\C:\…“
export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const CACHE = join(ROOT, 'node_modules', '.cache', 'simlab');

function hashFiles(dirsOrFiles: string[]): string {
  const h = createHash('sha1');
  const walk = (p: string) => {
    if (statSync(p).isDirectory()) { for (const f of readdirSync(p).sort()) walk(join(p, f)); return; }
    if (p.endsWith('.ts')) h.update(readFileSync(p));
  };
  for (const p of dirsOrFiles) walk(join(ROOT, p));
  return h.digest('hex').slice(0, 10);
}

/** Code-Stand: Prüfsumme über alle Quelltexte der Pakete (Basis neu rechnen, sobald sich etwas ändert) */
export const codeStand = () => hashFiles(['packages/core/src', 'packages/data/src', 'packages/schema/src', 'packages/sim/src']);

let engineStandMemo: string | null = null;
/**
 * Stand der Engine für die Würfeltabelle, gemessen am Spielverhalten statt am Quelltext (T-12 B10): Prüfsumme über alle Spiele des
 * ersten Spieltags aller Ligen der Kennzahlen-Welt, je einmal als Hauptrunden- und als Playoffspiel (Verlängerung bis zur Entscheidung).
 * Ändert sich genau dann, wenn sich ein Spiel ändert – durch Code oder Stellschraube; reine Umbauten lassen ihn gleich.
 */
export function engineStand(): string {
  if (engineStandMemo) return engineStandMemo;
  const h = createHash('sha1');
  const w = generateWorld(KENNZAHLEN_SEED);
  for (const comp of w.competitions) {
    for (const f of comp.fixtures.filter((x) => x.day === 1)) {
      const input = matchInputFor(w, f);
      h.update(JSON.stringify(simulateMatch(input)));
      h.update(JSON.stringify(simulateMatch({ ...input, phase: 'playoff' })));
    }
  }
  engineStandMemo = h.digest('hex').slice(0, 10);
  return engineStandMemo;
}

export function commitLabel(): string {
  try {
    const head = execSync('git rev-parse --short HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    return head + (execSync('git status --porcelain', { cwd: ROOT }).toString().trim() ? '+geändert' : '');
  } catch { return 'unbekannt'; }
}

/** Standard: höchstens 8 Worker – auf einem Rechner mit 8 Kernen / 16 Threads bringen mehr kaum etwas */
export const defaultWorkers = () => Math.min(8, availableParallelism());

/** Worker einmal je Code-Stand bündeln (esbuild; schneller als tsx und ohne Lader im Worker) */
export async function workerBundle(stand: string): Promise<string> {
  mkdirSync(CACHE, { recursive: true });
  const bundle = join(CACHE, `worker-${stand}.mjs`);
  if (!existsSync(bundle)) await build({ entryPoints: [join(ROOT, 'packages/sim/src/worker.ts')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, logLevel: 'warning' });
  return bundle;
}

/** Einen Job in einem eigenen Worker rechnen (eine Variante je Worker) */
export function runWorker<R>(bundle: string, job: unknown, onProgress?: (done: number, seconds: number) => void): Promise<R> {
  return new Promise((res, rej) => {
    const w = new Worker(bundle, { workerData: job });
    w.on('message', (m: { type: string; done?: number; seconds?: number; res?: R }) => {
      if (m.type === 'progress') onProgress?.(m.done!, m.seconds!);
      else if (m.type === 'done') res(m.res!);
    });
    w.on('error', rej);
    w.on('exit', (code) => { if (code !== 0) rej(new Error(`Worker beendet mit Code ${code}`)); });
  });
}

/** Aufgaben auf `n` Worker verteilen; Ergebnisse in der Reihenfolge der Aufgaben (unabhängig von der Zahl der Worker) */
export async function pool<T, R>(tasks: T[], n: number, run: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(tasks.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(n, tasks.length) }, async () => { while (next < tasks.length) { const i = next++; out[i] = await run(tasks[i]); } }));
  return out;
}

/**
 * Würfeltabelle laden (`pnpm simlab eichen`). Passt sie nicht mehr zum Stand der Engine, gibt es einen Hinweis – gerechnet wird trotzdem,
 * denn für Wirtschaftsfragen reicht eine Tabelle, die die Engine ungefähr trifft.
 */
export function loadCalibration(): Record<string, unknown> {
  const file = join(ROOT, 'packages/sim/calibration.json');
  if (!existsSync(file)) throw new Error('Keine Würfeltabelle gefunden – zuerst `pnpm simlab eichen` (oder mit --spiele engine rechnen).');
  const cal = JSON.parse(readFileSync(file, 'utf8')) as { engineStand: string; levels: Record<string, unknown> };
  if (cal.engineStand !== engineStand()) console.log('Hinweis: Die Würfeltabelle passt nicht mehr zum Stand der Engine (`pnpm simlab eichen`, rund 2–5 Minuten).');
  return cal.levels;
}

/**
 * Läufe mit Zwischenspeicher je Code-Stand: Ein abgebrochener oder erweiterter Auftrag rechnet nur das Fehlende.
 * Der Schlüssel entsteht aus dem Job selbst (ohne die Würfeltabelle, die als Prüfsumme eingeht).
 */
export async function cachedPool<J extends { cal?: unknown }, R>(kind: string, jobs: J[], kerne: number, frisch: boolean, label: (j: J) => string): Promise<R[]> {
  const stand = codeStand();
  const bundle = await workerBundle(stand);
  const dir = join(CACHE, `${kind}-${stand}`);
  mkdirSync(dir, { recursive: true });
  const sha = (x: unknown) => createHash('sha1').update(JSON.stringify(x)).digest('hex');
  const calSum = jobs[0]?.cal ? sha(jobs[0].cal) : '';
  let done = 0;
  const t0 = Date.now();
  return pool(jobs, kerne, async (j): Promise<R> => {
    const file = join(dir, sha([{ ...j, cal: undefined }, j.cal ? calSum : '']).slice(0, 16) + '.json');
    let res: R | null = null;
    if (!frisch && existsSync(file)) { try { res = JSON.parse(readFileSync(file, 'utf8')) as R; } catch { /* neu rechnen */ } }
    if (!res) { res = await runWorker<R>(bundle, j); writeFileSync(file, JSON.stringify(res)); }
    done++;
    process.stderr.write(`  ${done}/${jobs.length} · ${label(j)} (${Math.round((Date.now() - t0) / 1000)} s)\n`);
    return res;
  });
}

export const fmt = (v: number, d = 2) => (Number.isFinite(v) ? (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',') : '–');
export const sign = (v: number, d = 2) => (Number.isFinite(v) ? (v > 0 ? '+' : '') + fmt(v, d) : '–');

/** Variante aus Name, Datei oder JSON */
export function parseVariant(x: string, presets: Record<string, { params: Record<string, unknown> }>): { key: string; params: Record<string, unknown> } {
  if (presets[x]) return { key: x, params: presets[x].params };
  // mehrere fertige Varianten zusammen: „a+b“, die spätere überschreibt die frühere
  const teile = x.split('+');
  if (teile.length > 1 && teile.every((t) => presets[t])) return { key: x, params: Object.assign({}, ...teile.map((t) => presets[t].params)) };
  if (existsSync(x)) return { key: x.replace(/^.*\//, '').replace(/\.json$/, ''), params: JSON.parse(readFileSync(x, 'utf8')) };
  return { key: 'eigen-' + createHash('sha1').update(x).digest('hex').slice(0, 6), params: JSON.parse(x) };
}
