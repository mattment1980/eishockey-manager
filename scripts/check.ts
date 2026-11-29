/**
 * Prüfroutinen (Entscheidung Matthias 29.11.2026: eine volle, eine für Parameter).
 *
 *   pnpm check:params [bereich …]   reine Parameteränderung (≈ 1–3 Min.)
 *       Typecheck → Tests des Bereichs → Kennzahlen vorher/nachher (scripts/kennzahlen.ts).
 *       Kein Fingerabdruck (eine gewollte Änderung verändert ihn ohnehin).
 *   pnpm check:full [--umbau]        Funktionen und Umbauten (≈ 6–8 Min.)
 *       Typecheck → alle Tests → Fingerabdruck → Kennzahlen.
 *       --umbau: Fingerabdruck muss gleich der gespeicherten Basis sein (reiner Umbau), sonst Fehler.
 *
 * Zusätze: --save speichert Kennzahlen (und bei full den Fingerabdruck) als neue Basis – nach einer gewollten Änderung.
 * Bereiche: siehe AREAS unten (z. B. engine, market, stadium …); ohne Bereich nur Typecheck + Kennzahlen.
 */
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

/** Bereich (= Datei in packages/core/src/config/) → zugehörige Testdateien; extra = zusätzliche Prüfung */
const AREAS: Record<string, { tests: string[]; extra?: string }> = {
  engine: { tests: ['engine', 'season'], extra: 'pnpm sim calibrate 10' },
  development: { tests: ['development', 'leagues'], extra: 'pnpm sim seasons 10' },
  condition: { tests: ['team', 'training'] },
  training: { tests: ['training', 'team'] },
  chemistry: { tests: ['team'] },
  injuries: { tests: ['injuries'] },
  market: { tests: ['market'] },
  scouting: { tests: ['team', 'season'] },
  stadium: { tests: ['stadium'] },
  events: { tests: ['events'] },
  sponsors: { tests: ['stadium', 'market'] },
  economy: { tests: ['stadium', 'season'] },
  board: { tests: ['summer', 'team'] },
  season: { tests: ['summer'] },
  leagues: { tests: ['leagues'], extra: 'npx tsx scripts/league-check.ts 2' },
  commentary: { tests: ['commentary'], extra: 'npx tsx scripts/commentary-check.ts 10' },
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

if (mode === 'params') {
  const areas = args.slice(1).filter((a) => !a.startsWith('--'));
  const unknown = areas.filter((a) => !AREAS[a]);
  if (unknown.length) { console.log(`Unbekannter Bereich: ${unknown.join(', ')}. Bekannt: ${Object.keys(AREAS).join(', ')}`); process.exit(1); }
  run('Typecheck', 'pnpm -s typecheck');
  const tests = [...new Set(areas.flatMap((a) => AREAS[a].tests))];
  if (tests.length) run(`Tests: ${tests.join(', ')}`, `pnpm -s vitest run ${tests.map((t) => `tests/${t}.test.ts`).join(' ')}`);
  run('Kennzahlen', `npx tsx scripts/kennzahlen.ts${save ? ' --save' : ''}`);
  const extras = areas.map((a) => AREAS[a].extra).filter(Boolean);
  if (extras.length) console.log(`\nHinweis: für diesen Bereich zusätzlich lesen/prüfen: ${[...new Set(extras)].join(' · ')}`);
  console.log('\nDoku: eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, wichtigste Kennzahl).');
} else if (mode === 'full') {
  const umbau = args.includes('--umbau');
  run('Typecheck', 'pnpm -s typecheck');
  run('Alle Tests', 'pnpm -s test');
  const fp = run('Fingerabdruck', 'npx tsx scripts/fingerprint.ts', true).split('\n').filter((l) => l.trim()).join('\n');
  console.log(fp.split('\n').map((l) => '  ' + l).join('\n'));
  const base = existsSync(FP_BASE) ? readFileSync(FP_BASE, 'utf8').trim() : null;
  if (base === null) console.log('  (noch keine Fingerabdruck-Basis gespeichert – mit --save anlegen)');
  else if (base === fp) console.log('  Fingerabdruck gleich der Basis.');
  else {
    console.log('  Fingerabdruck WEICHT von der Basis ab.');
    if (umbau) { console.log('\n✗ Reiner Umbau, aber das Spielverhalten hat sich geändert – Prüfung fehlgeschlagen.'); process.exit(1); }
  }
  if (save) { writeFileSync(FP_BASE, fp + '\n'); console.log('  Neue Fingerabdruck-Basis gespeichert (scripts/fingerprint-basis.txt).'); }
  run('Kennzahlen', `npx tsx scripts/kennzahlen.ts${save ? ' --save' : ''}`);
  console.log('\nBei Engine-Änderungen zusätzlich: pnpm sim calibrate 10 (Ergebnis in docs/kalibrierung.md).');
} else {
  console.log('Aufruf: pnpm check:params [bereich …] [--save]  |  pnpm check:full [--umbau] [--save]');
  console.log(`Bereiche: ${Object.keys(AREAS).join(', ')}`);
}
