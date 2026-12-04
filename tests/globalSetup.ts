/** Rechnet die gemeinsamen Testwelten einmal je Testlauf vor (zwei Prozesse parallel), siehe scripts/test-fixtures.ts */
import { spawn } from 'node:child_process';

const run = (kind: string) => new Promise<void>((resolve, reject) => {
  const p = spawn('npx', ['tsx', 'scripts/test-fixtures.ts', kind], { stdio: 'inherit', shell: process.platform === 'win32' }); // Windows findet npx nur über die Shell
  p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`Testwelt ${kind} fehlgeschlagen (${code})`))));
});

export default async function setup() {
  const t = Date.now();
  await Promise.all([run('ai'), run('human')]);
  console.log(`Testwelten vorgerechnet (${((Date.now() - t) / 1000).toFixed(0)} s)`);
}
