/**
 * Gemeinsame Testwelten (scripts/test-fixtures.ts, zwei Prozesse parallel) – gerechnet wird nur, wenn sich Spielcode geändert hat.
 * Der Stand (Hash über den Code, der eine Welt erzeugt oder spielt) liegt neben den Welten; `EHM_FRISCH=1` rechnet immer neu.
 */
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..'), DIR = join(import.meta.dirname, '.fixtures'), STAND = join(DIR, 'stand.txt');

/** Alles, was Testwelten bestimmt; das Labor (`data/src/lab`) liest Welten nur */
function codeStand(): string {
  const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', 'packages/schema', 'packages/core', 'packages/data', 'scripts/test-fixtures.ts', 'pnpm-lock.yaml'], { cwd: ROOT, encoding: 'utf8' })
    .split('\n').filter((f) => f && !f.startsWith('packages/data/src/lab/') && existsSync(join(ROOT, f))).sort();
  const h = createHash('sha256').update(process.version);
  for (const f of files) h.update(f).update('\0').update(readFileSync(join(ROOT, f))).update('\0');
  return h.digest('hex');
}

const run = (kind: string) => new Promise<void>((resolve, reject) => {
  const p = spawn('npx', ['tsx', 'scripts/test-fixtures.ts', kind], { stdio: 'inherit', cwd: ROOT });
  p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`Testwelt ${kind} fehlgeschlagen (${code})`))));
});

export default async function setup() {
  const stand = codeStand();
  if (!process.env.EHM_FRISCH && existsSync(STAND) && readFileSync(STAND, 'utf8') === stand) return;
  const t = Date.now();
  rmSync(DIR, { recursive: true, force: true });
  mkdirSync(DIR, { recursive: true });
  await Promise.all([run('ai'), run('human')]);
  // erst jetzt gültig: Ein abgebrochener Lauf rechnet beim nächsten Mal neu
  writeFileSync(STAND, stand);
  console.log(`Testwelten vorgerechnet (${((Date.now() - t) / 1000).toFixed(0)} s)`);
}
