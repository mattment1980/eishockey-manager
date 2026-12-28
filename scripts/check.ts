/**
 * Prüfroutinen (Entscheidung Matthias 29.11.2026: eine volle, eine für Parameter; „nah“ seit 28.12.2026, A-97).
 *
 *   pnpm check:nah [Ordner oder Datei …] [--seit <Stand>]   beim Bauen, nach jedem Schritt
 *       Typecheck ‖ alle schnellen Tests und die langsamen aus den Bereichen der geänderten Dateien (scripts/test-auswahl.ts).
 *       Mit Angabe (z. B. `market`, `lead/planziel`) nur die langsamen von dort. Ersetzt check:full vor dem Merge nicht.
 *   pnpm check:params [bereich …]   reine Parameteränderung (≈ 1 Min.)
 *       Typecheck → Tests des Bereichs ‖ Kennzahlen vorher/nachher (scripts/kennzahlen.ts), parallel.
 *       Kein Fingerabdruck (eine gewollte Änderung verändert ihn ohnehin).
 *   pnpm check:full [--umbau] [--frisch]   Funktionen und Umbauten (≈ 18 Min. auf 2 Kernen, Messung 28.12.2026)
 *       Typecheck ‖ alle Tests → Fingerabdruck ki (mit Kennzahlen an derselben Welt) ‖ Fingerabdruck manager.
 *       --umbau: Fingerabdruck muss gleich der gespeicherten Basis sein (reiner Umbau), sonst Fehler.
 *       Zwischenspeicher: Ein vollständig grüner Lauf wird unter einem Hash über alle Dateien außer Doku gemerkt
 *       (node_modules/.cache/check-full.json). Gleicher Stand → Ergebnis aus dem Speicher, Basisvergleich neu.
 *       --frisch (und --save) rechnen immer neu.
 *
 * Zusätze: --save speichert Kennzahlen (und bei full den Fingerabdruck) als neue Basis – nach einer gewollten Änderung.
 * Bereiche: siehe AREAS unten (z. B. engine, market, stadium …); ohne Bereich nur Typecheck + Kennzahlen.
 */
import { spawn, execSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { KENNZAHLEN_TRENNER } from './kennzahlen-trenner.ts';
import { changedFiles, select, testFolders } from './test-auswahl.ts';

/** Bereich (= Datei in packages/core/src/config/) → zugehörige Testdateien; extra = zusätzliche Prüfung */
const AREAS: Record<string, { tests: string[]; extra?: string }> = {
  engine: { tests: ['engine/engine', 'season/season'], extra: 'pnpm simlab spiel liga1 (liga2, liga3) · nach Engine-Änderung pnpm simlab eichen' },
  development: { tests: ['training/development', 'season/leagues'], extra: 'pnpm simlab --welten 3 --saisons 10 --spiele wuerfel' },
  condition: { tests: ['team/team', 'training/training'] },
  playerState: { tests: ['engine/zustand', 'engine/engine', 'team/team'], extra: 'Messung gesammelt nach docs/p22-testprotokoll.md' },
  training: { tests: ['training/training', 'team/team'] },
  load: { tests: ['training/belastung', 'engine/zustand', 'training/training', 'team/team'] },
  camp: { tests: ['season/summer', 'training/belastung'] },
  chemistry: { tests: ['team/team'] },
  injuries: { tests: ['training/injuries', 'lineup/personalnot'] },
  market: { tests: ['market/market'] },
  scouting: { tests: ['team/team', 'season/season'] },
  stadium: { tests: ['arena/stadium', 'effects/eventKatalog'] },
  venue: { tests: ['arena/venue', 'arena/stadium', 'finance/budget'], extra: 'pnpm simlab --welten 3 --saisons 4 --spiele wuerfel' },
  business: { tests: ['business/business', 'arena/stadium', 'finance/budget', 'media/feed'], extra: 'pnpm simlab --welten 3 --saisons 4 --spiele wuerfel' },
  events: { tests: ['effects/eventKatalog', 'effects/events', 'media/news'], extra: 'npx tsx scripts/event-check.ts [id …] [--sim]' },
  sponsors: { tests: ['arena/stadium', 'market/market'] },
  economy: { tests: ['arena/stadium', 'season/season', 'finance/budget'] },
  board: { tests: ['season/summer', 'team/team'] },
  season: { tests: ['season/summer', 'effects/eventKatalog', 'media/matchInfo'] },
  leagues: { tests: ['season/leagues'], extra: 'pnpm simlab --welten 3 --saisons 4 --spiele wuerfel' },
  young: { tests: ['lineup/u23', 'market/u23-kaderplanung', 'youth/foerderlizenz', 'struktur/einsatzverein', 'lineup/personalnot', 'market/market', 'season/summer'], extra: 'pnpm simlab --welten 3 --saisons 6 --spiele wuerfel' },
  commentary: { tests: ['media/commentary'], extra: 'npx tsx scripts/commentary-check.ts 10' },
  grades: { tests: ['media/grades', 'media/magazine'], extra: 'npx tsx scripts/noten-check.ts 2' },
};

const FP_BASE = new URL('./fingerprint-basis.txt', import.meta.url);
const args = process.argv.slice(2);
const mode = args[0];
const save = args.includes('--save');
/** Mehrere Befehle gleichzeitig; Ausgabe gesammelt und je Befehl am Stück gezeigt. Bricht ab, wenn einer scheitert. */
async function parallel(jobs: { label: string; cmd: string }[]): Promise<string[]> {
  console.log(`\n▶ parallel: ${jobs.map((j) => j.label).join(' ‖ ')}`);
  const t = Date.now();
  const outs = await Promise.all(jobs.map((j) => new Promise<{ ok: boolean; out: string }>((resolve) => {
    let out = '';
    const tj = Date.now();
    const p = spawn(j.cmd, { shell: true });
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('exit', (code) => { console.log(`  · ${j.label}: ${((Date.now() - tj) / 1000).toFixed(0)} s`); resolve({ ok: code === 0, out }); });
  })));
  outs.forEach((o, i) => { if (jobs[i].label !== 'Fingerabdruck ki' && jobs[i].label !== 'Fingerabdruck manager') console.log(`\n— ${jobs[i].label} —\n` + o.out.split('\n').filter((l) => !l.startsWith('npm notice')).join('\n')); });
  const bad = outs.findIndex((o) => !o.ok);
  if (bad >= 0) { console.log(`\n✗ ${jobs[bad].label} fehlgeschlagen – Prüfung abgebrochen.\n${outs[bad].out}`); process.exit(1); }
  console.log(`  ✓ parallel fertig (${((Date.now() - t) / 1000).toFixed(0)} s)`);
  return outs.map((o) => o.out);
}

/**
 * Hash über den Stand, der das Ergebnis von check:full bestimmt: alle Dateien im Repo (eingecheckt oder neu, ohne
 * ignorierte) außer Doku (`docs/`, `*.md`), dazu Node-Version und gesetzte EHM_*-Variablen. Im Zweifel lieber zu viel:
 * jede andere Datei – Code, Tests, Skripte, Basen, Abhängigkeiten – führt zu einem neuen Lauf.
 */
function stateHash(): string {
  const files = execSync('git ls-files -co --exclude-standard', { encoding: 'utf8' }).split('\n')
    .filter((f) => f && !f.startsWith('docs/') && !f.endsWith('.md') && existsSync(f)).sort();
  const h = createHash('sha256');
  h.update(process.version);
  h.update(JSON.stringify(Object.entries(process.env).filter(([k]) => k.startsWith('EHM_')).sort()));
  for (const f of files) { h.update(f); h.update('\0'); h.update(readFileSync(f)); h.update('\0'); }
  return h.digest('hex');
}
const CACHE = new URL('../node_modules/.cache/check-full.json', import.meta.url);
type CachedRun = { key: string; date: string; fpKi: string; fpMan: string };
function cachedRun(key: string): CachedRun | null {
  try { const c = JSON.parse(readFileSync(CACHE, 'utf8')) as CachedRun; return c.key === key ? c : null; } catch { return null; }
}
function rememberRun(key: string, fpKi: string, fpMan: string): void {
  mkdirSync(new URL('.', CACHE), { recursive: true });
  writeFileSync(CACHE, JSON.stringify({ key, date: new Date().toLocaleString('de-DE'), fpKi, fpMan } satisfies CachedRun));
}

if (mode === 'nah') {
  const since = args.includes('--seit') ? args[args.indexOf('--seit') + 1] : undefined, given = args.slice(1).filter((a, i, xs) => !a.startsWith('--') && xs[i - 1] !== '--seit');
  let targets: string[], all = false;
  if (given.length) {
    targets = given.map((g) => g.replace(/^tests\//, '').replace(/\/$/, '')).map((g) => (existsSync(new URL(`../tests/${g}.test.ts`, import.meta.url)) ? `${g}.test.ts` : g));
    const unknown = targets.filter((t) => !existsSync(new URL(`../tests/${t}`, import.meta.url)));
    if (unknown.length) { console.log(`Unbekannt: ${unknown.join(', ')}. Ordner: ${testFolders().join(', ')}`); process.exit(1); }
  } else {
    const c = changedFiles(since);
    ({ targets, all } = select(c.files));
    console.log(`\n${c.files.length} geänderte Dateien (gegen ${c.against})`);
  }
  console.log(`Langsame Tests: ${all ? 'alle (Grundlagen geändert)' : targets.join(', ') || 'keine'}`);
  if (!all) process.env.EHM_LANGSAM = targets.join(',');
  await parallel([{ label: 'Typecheck', cmd: 'pnpm -s typecheck' }, { label: 'Tests', cmd: 'pnpm -s vitest run' }]);
  console.log('\nVor dem Merge weiterhin: pnpm check:full (reiner Umbau: --umbau).');
} else if (mode === 'params') {
  const areas = args.slice(1).filter((a) => !a.startsWith('--'));
  const unknown = areas.filter((a) => !AREAS[a]);
  if (unknown.length) { console.log(`Unbekannter Bereich: ${unknown.join(', ')}. Bekannt: ${Object.keys(AREAS).join(', ')}`); process.exit(1); }
  const tests = [...new Set(areas.flatMap((a) => AREAS[a].tests))];
  // Typprüfung gleichzeitig mit Tests und Kennzahlen (P-10 Block P)
  const jobs = [{ label: 'Typecheck', cmd: 'pnpm -s typecheck' }, { label: 'Kennzahlen', cmd: `npx tsx scripts/kennzahlen.ts${save ? ' --save' : ''}` }];
  if (tests.length) jobs.unshift({ label: `Tests: ${tests.join(', ')}`, cmd: `pnpm -s vitest run ${tests.map((t) => `tests/${t}.test.ts`).join(' ')}` });
  await parallel(jobs);
  const extras = areas.map((a) => AREAS[a].extra).filter(Boolean);
  if (extras.length) console.log(`\nHinweis: für diesen Bereich zusätzlich lesen/prüfen: ${[...new Set(extras)].join(' · ')}`);
  console.log('\nDoku: eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, wichtigste Kennzahl).');
} else if (mode === 'full') {
  // P-27 V8: der teure Test Speichern → Laden → Weiterspielen läuft nur hier (vor dem Schlüssel setzen, damit der Zwischenspeicher passt)
  process.env.EHM_RUNDREISE ??= '1';
  const umbau = args.includes('--umbau');
  const t0 = Date.now();
  const key = stateHash();
  const hit = !save && !args.includes('--frisch') ? cachedRun(key) : null;
  let fpKi: string, fpMan: string;
  if (hit) {
    console.log(`\n▶ Stand unverändert seit dem letzten grünen Lauf (${hit.date}) – Typecheck, Tests und Fingerabdruck aus dem Zwischenspeicher (--frisch rechnet neu).`);
    [fpKi, fpMan] = [hit.fpKi, hit.fpMan];
  } else {
    // Typprüfung gleichzeitig mit den Tests (P-10 Block P)
    await parallel([{ label: 'Typecheck', cmd: 'pnpm -s typecheck' }, { label: 'Alle Tests', cmd: 'pnpm -s test' }]);
    [fpKi, fpMan] = await parallel([
      // Kennzahlen an der Welt des Fingerabdrucks „ki“ (gleicher Startwert, keine eigene Rechnung)
      { label: 'Fingerabdruck ki', cmd: `npx tsx scripts/fingerprint.ts ki --kennzahlen${save ? ' --save' : ''}` },
      { label: 'Fingerabdruck manager', cmd: 'npx tsx scripts/fingerprint.ts manager' },
    ]);
  }
  const [fpKiOnly, kpiText = ''] = fpKi.split(KENNZAHLEN_TRENNER);
  console.log(`\n— Kennzahlen —${kpiText.split('\n').filter((l) => !l.startsWith('npm notice')).join('\n')}`);
  const fp = (fpKiOnly + fpMan).split('\n').filter((l) => l.trim() && !l.startsWith('npm notice')).join('\n');
  console.log('\n— Fingerabdruck —');
  console.log(fp.split('\n').map((l) => '  ' + l).join('\n'));
  const base = existsSync(FP_BASE) ? readFileSync(FP_BASE, 'utf8').trim() : null;
  if (base === null) console.log('  (noch keine Fingerabdruck-Basis gespeichert – mit --save anlegen)');
  else if (base === fp) console.log('  Fingerabdruck gleich der Basis.');
  else {
    console.log('  Fingerabdruck WEICHT von der Basis ab.');
    if (umbau) { console.log('\n✗ Reiner Umbau, aber das Spielverhalten hat sich geändert – Prüfung fehlgeschlagen.'); process.exit(1); }
  }
  if (save) { writeFileSync(FP_BASE, fp + '\n'); console.log('  Neue Fingerabdruck-Basis gespeichert (scripts/fingerprint-basis.txt).'); }
  // nur einen vollständig grünen Lauf merken; nach --save hat sich der Stand (Basen) geändert, der Schlüssel neu berechnet
  if (!hit) rememberRun(save ? stateHash() : key, fpKi, fpMan);
  console.log(`\nGesamtdauer ${((Date.now() - t0) / 1000).toFixed(0)} s.`);
  console.log('\nBei Engine-Änderungen zusätzlich: pnpm simlab spiel liga1 (liga2, liga3) und pnpm simlab eichen.');
  // Würfeltabelle der Simulationsumgebung: gehört zum Stand der Engine (docs/simlab.md)
  try {
    const cal = JSON.parse(readFileSync(new URL('../packages/sim/calibration.json', import.meta.url), 'utf8')) as { engineStand: string };
    const { engineStand } = await import('./simlab-lib.ts');
    if (cal.engineStand !== engineStand()) console.log('Hinweis: Die Würfeltabelle (packages/sim/calibration.json) passt nicht mehr zur Engine – vor Wirtschaftsläufen mit gewürfelten Ergebnissen `pnpm simlab eichen` (rund 2–5 Minuten).');
    else console.log('Würfeltabelle der Simulationsumgebung passt zum Stand der Engine.');
  } catch { console.log('Hinweis: keine Würfeltabelle gefunden (pnpm simlab eichen).'); }
} else {
  console.log('Aufruf: pnpm check:nah [Ordner …] [--seit <Stand>]  |  pnpm check:params [bereich …] [--save]  |  pnpm check:full [--umbau] [--save] [--frisch]');
  console.log(`Bereiche: ${Object.keys(AREAS).join(', ')}`);
}
