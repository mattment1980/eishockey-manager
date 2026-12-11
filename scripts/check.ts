/**
 * Prüfroutinen (Entscheidung Matthias 29.11.2026: eine volle, eine für Parameter).
 *
 *   pnpm check:params [bereich …]   reine Parameteränderung (≈ 1 Min.)
 *       Typecheck → Tests des Bereichs ‖ Kennzahlen vorher/nachher (scripts/kennzahlen.ts), parallel.
 *       Kein Fingerabdruck (eine gewollte Änderung verändert ihn ohnehin).
 *   pnpm check:full [--umbau]        Funktionen und Umbauten (≈ 2–2,5 Min. auf 2 Kernen)
 *       Typecheck → alle Tests → Fingerabdruck (2 Läufe) ‖ Kennzahlen, parallel.
 *       --umbau: Fingerabdruck muss gleich der gespeicherten Basis sein (reiner Umbau), sonst Fehler.
 *
 *   pnpm check:full --k18-aus       wie --umbau, aber mit Hauptschalter K-18 aus (`YOUNG.ON = false`) gegen die Fallback-Basis
 *       `scripts/fingerprint-basis-vor-k18.txt` – Nachweis, dass abgeschaltet das Verhalten von vor K-18 herauskommt.
 *
 *   pnpm check:full --k18-stufe1    wie --umbau, aber mit allen Schaltern der Stufe 2 aus (COOP, FEE, YIELD_UP, YIELD_DOWN, Strafe 0) gegen
 *       `scripts/fingerprint-basis-k18-stufe1.txt` – Nachweis, dass ohne Stufe 2 das Verhalten des Zweigs `k18-stufe1` herauskommt.
 *
 * Zusätze: --save speichert Kennzahlen (und bei full den Fingerabdruck) als neue Basis – nach einer gewollten Änderung.
 * Bereiche: siehe AREAS unten (z. B. engine, market, stadium …); ohne Bereich nur Typecheck + Kennzahlen.
 */
import { execSync, spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

/** Bereich (= Datei in packages/core/src/config/) → zugehörige Testdateien; extra = zusätzliche Prüfung */
const AREAS: Record<string, { tests: string[]; extra?: string }> = {
  engine: { tests: ['engine', 'season'], extra: 'pnpm sim calibrate 10' },
  development: { tests: ['development', 'leagues'], extra: 'pnpm sim seasons 10' },
  condition: { tests: ['team', 'training'] },
  training: { tests: ['training', 'team'] },
  chemistry: { tests: ['team'] },
  injuries: { tests: ['injuries', 'shortage'] },
  market: { tests: ['market'] },
  scouting: { tests: ['team', 'season'] },
  stadium: { tests: ['stadium', 'eventKatalog'] },
  venue: { tests: ['venue', 'stadium', 'budget'], extra: 'pnpm simlab --welten 3 --saisons 4 --spiele wuerfel' },
  business: { tests: ['business', 'stadium', 'budget', 'feed'], extra: 'pnpm simlab --welten 3 --saisons 4 --spiele wuerfel' },
  events: { tests: ['eventKatalog', 'events', 'news'], extra: 'npx tsx scripts/event-check.ts [id …] [--sim]' },
  sponsors: { tests: ['stadium', 'market'] },
  economy: { tests: ['stadium', 'season', 'budget'] },
  board: { tests: ['summer', 'team'] },
  season: { tests: ['summer', 'eventKatalog', 'matchInfo'] },
  leagues: { tests: ['leagues'], extra: 'pnpm simlab --welten 3 --saisons 4 --spiele wuerfel' },
  k18: { tests: ['u23', 'k18', 'k18stufe2', 'einsatzverein', 'shortage', 'market', 'summer'], extra: 'pnpm check:full --k18-aus · pnpm check:full --k18-stufe1 · pnpm simlab --welten 3 --saisons 6 --spiele wuerfel' },
  commentary: { tests: ['commentary'], extra: 'npx tsx scripts/commentary-check.ts 10' },
  grades: { tests: ['grades', 'magazine'], extra: 'npx tsx scripts/noten-check.ts 2' },
};

const FP_BASE = new URL('./fingerprint-basis.txt', import.meta.url);
const args = process.argv.slice(2);
const mode = args[0];
const save = args.includes('--save');
const run = (label: string, cmd: string, capture = false): string => {
  console.log(`\n▶ ${label}`);
  const t = Date.now();
  try {
    const out = execSync(cmd, { stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit', encoding: 'utf8' });
    console.log(`  ✓ ${label} (${((Date.now() - t) / 1000).toFixed(0)} s)`);
    return out ?? '';
  } catch {
    console.log(`\n✗ ${label} fehlgeschlagen – Prüfung abgebrochen.`);
    process.exit(1);
  }
};

/** Mehrere Befehle gleichzeitig; Ausgabe gesammelt und je Befehl am Stück gezeigt. Bricht ab, wenn einer scheitert. */
async function parallel(jobs: { label: string; cmd: string }[]): Promise<string[]> {
  console.log(`\n▶ parallel: ${jobs.map((j) => j.label).join(' ‖ ')}`);
  const t = Date.now();
  const outs = await Promise.all(jobs.map((j) => new Promise<{ ok: boolean; out: string }>((resolve) => {
    let out = '';
    const p = spawn(j.cmd, { shell: true });
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('exit', (code) => resolve({ ok: code === 0, out }));
  })));
  outs.forEach((o, i) => { if (jobs[i].label !== 'Fingerabdruck ki' && jobs[i].label !== 'Fingerabdruck manager') console.log(`\n— ${jobs[i].label} —\n` + o.out.split('\n').filter((l) => !l.startsWith('npm notice')).join('\n')); });
  const bad = outs.findIndex((o) => !o.ok);
  if (bad >= 0) { console.log(`\n✗ ${jobs[bad].label} fehlgeschlagen – Prüfung abgebrochen.\n${outs[bad].out}`); process.exit(1); }
  console.log(`  ✓ parallel fertig (${((Date.now() - t) / 1000).toFixed(0)} s)`);
  return outs.map((o) => o.out);
}

if (mode === 'params') {
  const areas = args.slice(1).filter((a) => !a.startsWith('--'));
  const unknown = areas.filter((a) => !AREAS[a]);
  if (unknown.length) { console.log(`Unbekannter Bereich: ${unknown.join(', ')}. Bekannt: ${Object.keys(AREAS).join(', ')}`); process.exit(1); }
  run('Typecheck', 'pnpm -s typecheck');
  const tests = [...new Set(areas.flatMap((a) => AREAS[a].tests))];
  const jobs = [{ label: 'Kennzahlen', cmd: `npx tsx scripts/kennzahlen.ts${save ? ' --save' : ''}` }];
  if (tests.length) jobs.unshift({ label: `Tests: ${tests.join(', ')}`, cmd: `pnpm -s vitest run ${tests.map((t) => `tests/${t}.test.ts`).join(' ')}` });
  await parallel(jobs);
  const extras = areas.map((a) => AREAS[a].extra).filter(Boolean);
  if (extras.length) console.log(`\nHinweis: für diesen Bereich zusätzlich lesen/prüfen: ${[...new Set(extras)].join(' · ')}`);
  console.log('\nDoku: eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, wichtigste Kennzahl).');
} else if (mode === 'full') {
  const k18Off = args.includes('--k18-aus');
  const stage1 = args.includes('--k18-stufe1');
  const umbau = args.includes('--umbau') || k18Off || stage1;
  if (stage1 && save) { console.log('--k18-stufe1 und --save schließen sich aus.'); process.exit(1); }
  if (k18Off && save) { console.log('--k18-aus und --save schließen sich aus.'); process.exit(1); }
  // Schemaversion der Fallback-Basis (vor K-18: 32) – der Spielstand trägt seit K-18 die 33, das Verhalten muss gleich sein
  // Stufe 1 trug Schemaversion 33; ihre Strafe unter dem Mindeststandard war 0
  const STAGE1 = { 'YOUNG.COOP': false, 'YOUNG.FEE': false, 'YOUNG.YIELD_UP': false, 'YOUNG.YIELD_DOWN': false, 'YOUNG.STANDARD_PENALTY.1': 0, 'YOUNG.STANDARD_PENALTY.2': 0 };
  const fpEnv = k18Off ? `EHM_PARAMS='{"YOUNG.ON":false}' EHM_FP_SCHEMA=32 ` : stage1 ? `EHM_PARAMS='${JSON.stringify(STAGE1)}' EHM_FP_SCHEMA=33 ` : '';
  const fpBase = k18Off ? new URL('./fingerprint-basis-vor-k18.txt', import.meta.url) : stage1 ? new URL('./fingerprint-basis-k18-stufe1.txt', import.meta.url) : FP_BASE;
  run('Typecheck', 'pnpm -s typecheck');
  run('Alle Tests', 'pnpm -s test');
  const [fpKi, fpMan] = await parallel([
    { label: 'Fingerabdruck ki', cmd: `${fpEnv}npx tsx scripts/fingerprint.ts ki` },
    { label: 'Fingerabdruck manager', cmd: `${fpEnv}npx tsx scripts/fingerprint.ts manager` },
    { label: 'Kennzahlen', cmd: `npx tsx scripts/kennzahlen.ts${save ? ' --save' : ''}` },
  ]);
  const fp = (fpKi + fpMan).split('\n').filter((l) => l.trim() && !l.startsWith('npm notice')).join('\n');
  console.log('\n— Fingerabdruck —');
  console.log(fp.split('\n').map((l) => '  ' + l).join('\n'));
  if (k18Off) console.log('  (Hauptschalter K-18 aus, Vergleich mit der Fallback-Basis vor K-18)');
  if (stage1) console.log('  (Schalter der Stufe 2 aus, Vergleich mit dem Stand des Zweigs k18-stufe1)');
  const base = existsSync(fpBase) ? readFileSync(fpBase, 'utf8').trim() : null;
  if (base === null) console.log('  (noch keine Fingerabdruck-Basis gespeichert – mit --save anlegen)');
  else if (base === fp) console.log('  Fingerabdruck gleich der Basis.');
  else {
    console.log('  Fingerabdruck WEICHT von der Basis ab.');
    if (umbau) { console.log('\n✗ Reiner Umbau, aber das Spielverhalten hat sich geändert – Prüfung fehlgeschlagen.'); process.exit(1); }
  }
  if (save) { writeFileSync(FP_BASE, fp + '\n'); console.log('  Neue Fingerabdruck-Basis gespeichert (scripts/fingerprint-basis.txt).'); }
  console.log('\nBei Engine-Änderungen zusätzlich: pnpm sim calibrate 10 (Ergebnis in docs/kalibrierung.md).');
  // Würfeltabelle der Simulationsumgebung: gehört zum Stand der Engine (docs/simlab.md)
  try {
    const cal = JSON.parse(readFileSync(new URL('../packages/sim/calibration.json', import.meta.url), 'utf8')) as { engineStand: string };
    const { engineStand } = await import('./simlab-lib.ts');
    if (cal.engineStand !== engineStand()) console.log('Hinweis: Die Würfeltabelle (packages/sim/calibration.json) passt nicht mehr zur Engine – vor Wirtschaftsläufen mit gewürfelten Ergebnissen `pnpm simlab eichen` (rund 2–5 Minuten).');
    else console.log('Würfeltabelle der Simulationsumgebung passt zum Stand der Engine.');
  } catch { console.log('Hinweis: keine Würfeltabelle gefunden (pnpm simlab eichen).'); }
} else {
  console.log('Aufruf: pnpm check:params [bereich …] [--save]  |  pnpm check:full [--umbau] [--save]');
  console.log(`Bereiche: ${Object.keys(AREAS).join(', ')}`);
}
