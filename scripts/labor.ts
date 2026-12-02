/**
 * Parameter-Labor Stufe 1 (X-12): Varianten von Stellschrauben im Langzeit-Test gegen die Basis vergleichen.
 *
 *   npx tsx scripts/labor.ts <variante> [<variante> …] [--profil schnell|mittel|voll] [--name <ordner>]
 *   npx tsx scripts/labor.ts --liste                      fertige Varianten und Profile anzeigen
 *
 * <variante> = Name aus `labor-varianten.ts`, Pfad zu einer JSON-Datei oder JSON direkt, z. B. '{"PROMOTION.PHASE":[0.3,0.7]}'.
 * Ablauf: je Welt ein `langzeit-check.ts`-Lauf (parallel auf allen Kernen); die Basis wird je Code-Stand und Profil
 * zwischengespeichert (/tmp/labor/basis-<stand>-<profil>). Ergebnis: Konsole + vergleich.md/.csv in /tmp/labor/<name>/<variante>/.
 * Einschätzung je Kennzahl: „klar“ = Unterschied größer als die doppelte Streuung zwischen den Welten (erst ab 3 Welten),
 * „Tendenz“ = so bei 2 Welten, sonst „eher Zufall“. Auf der Konsole stehen nur Ampelwechsel und klare/tendenzielle
 * Unterschiede von nennenswerter Größe (≥ 20 % der Zielspanne), sortiert nach Größe; alles andere in vergleich.md.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { LAB } from '@ehm/data';
import { csv, type Row, type Run } from './langzeit-lib.ts';
import { PROFILE, VARIANTEN } from './labor-varianten.ts';

const args = process.argv.slice(2);
const opt = (k: string) => { const i = args.indexOf(k); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
if (args.includes('--liste') || !args.length) {
  console.log('Fertige Varianten:');
  for (const [k, v] of Object.entries(VARIANTEN)) console.log(`  ${k.padEnd(18)} ${v.text}`);
  console.log('\nProfile (--profil):');
  for (const [k, v] of Object.entries(PROFILE)) console.log(`  ${k.padEnd(8)} ${v.text}`);
  console.log('\nBeispiel: npx tsx scripts/labor.ts aufsteiger-hart miete-hoch --profil schnell');
  process.exit(0);
}
const profilName = opt('--profil') ?? 'schnell';
const profil = PROFILE[profilName];
if (!profil) throw new Error(`Unbekanntes Profil ${profilName} (schnell, mittel, voll)`);
const name = opt('--name') ?? new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const ROOT = new URL('..', import.meta.url).pathname;
const seeds = Array.from({ length: profil.welten }, (_, i) => 2026 + i);

/** Variante aus Name, Datei oder JSON */
function variante(x: string): { key: string; params: Record<string, unknown> } {
  if (VARIANTEN[x]) return { key: x, params: VARIANTEN[x].params };
  if (existsSync(x)) return { key: x.replace(/^.*\//, '').replace(/\.json$/, ''), params: JSON.parse(readFileSync(x, 'utf8')) };
  const params = JSON.parse(x);
  return { key: 'eigen-' + createHash('sha1').update(x).digest('hex').slice(0, 6), params };
}
const varianten = args.map(variante);

/** Code-Stand: Prüfsumme über alle Quelltexte der Pakete (Basis neu rechnen, sobald sich etwas ändert) */
function stand(): string {
  const h = createHash('sha1');
  const walk = (d: string) => { for (const f of readdirSync(d).sort()) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.ts')) h.update(readFileSync(p)); } };
  for (const pkg of ['core', 'data', 'schema']) walk(join(ROOT, 'packages', pkg, 'src'));
  return h.digest('hex').slice(0, 10);
}

type Job = { dir: string; seed: number; params: Record<string, unknown> };
const done = (j: Job) => {
  const f = join(j.dir, `basis-${j.seed}.json`);
  if (!existsSync(f)) return false;
  try { return (JSON.parse(readFileSync(f, 'utf8')) as Run).data.length >= profil.saisons; } catch { return false; }
};
function run(j: Job): Promise<void> {
  mkdirSync(j.dir, { recursive: true });
  return new Promise((res, rej) => {
    const p = spawn('npx', ['tsx', join(ROOT, 'scripts/langzeit-check.ts'), 'basis', String(j.seed), String(profil.saisons)], {
      cwd: ROOT, env: { ...process.env, LANGZEIT_DIR: j.dir, LANGZEIT_PARAMS: JSON.stringify(j.params) }, stdio: ['ignore', 'ignore', 'pipe'],
    });
    let err = '';
    p.stderr.on('data', (d) => { err += d; const last = String(d).trim().split('\n').at(-1); if (last?.includes('fertig')) process.stderr.write(`  ${j.dir.split('/').slice(-1)[0]} · ${last}\n`); });
    p.on('close', (code) => (code === 0 ? res() : rej(new Error(`Lauf ${j.dir} ${j.seed} fehlgeschlagen:\n${err.slice(-2000)}`))));
  });
}
async function pool(jobs: Job[], n: number) {
  const queue = [...jobs];
  await Promise.all(Array.from({ length: Math.min(n, queue.length) }, async () => { while (queue.length) await run(queue.shift()!); }));
}

const load = (dir: string): Run[] => seeds.map((s) => JSON.parse(readFileSync(join(dir, `basis-${s}.json`), 'utf8')) as Run);

const SYM: Record<string, string> = { 'grün': '✓', gelb: '~', rot: '✗' };

async function main() {
  const cores = availableParallelism();
  const code = stand();
  const basisDir = `/tmp/labor/basis-${code}-${profilName}`;
  const jobs: Job[] = [];
  for (const s of seeds) { const j = { dir: basisDir, seed: s, params: {} }; if (!done(j)) jobs.push(j); }
  // Varianten: fertige Läufe mit gleichem Code-Stand und gleichen Parametern wiederverwenden
  for (const v of varianten) {
    const dir = `/tmp/labor/${name}/${v.key}`;
    const marke = `${code}-${profilName}-${JSON.stringify(v.params)}`;
    const alt = existsSync(join(dir, 'stand.txt')) ? readFileSync(join(dir, 'stand.txt'), 'utf8') : '';
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'stand.txt'), marke);
    for (const s of seeds) { const j = { dir, seed: s, params: v.params }; if (alt !== marke || !done(j)) jobs.push(j); }
  }
  const rounds = Math.ceil(jobs.length / cores);
  console.log(`Parameter-Labor · Profil ${profilName} (${profil.welten} Welten × ${profil.saisons} Saisons) · ${jobs.length} Läufe auf ${cores} Kernen, Basis ${jobs.some((j) => j.dir === basisDir) ? 'wird gerechnet' : 'aus dem Zwischenspeicher'}`);
  if (!jobs.length) console.log('Alle Läufe liegen schon vor – nur Auswertung.');
  console.log(`Geschätzte Dauer: ≈ ${Math.round((rounds * profil.saisons * 65) / 60)} Min\n`);
  const t0 = Date.now();
  await pool(jobs, cores);

  const basisRuns = load(basisDir);
  for (const v of varianten) {
    const dir = `/tmp/labor/${name}/${v.key}`;
    const { zeilen, gruenBasis, gruenVariante } = LAB.vergleiche(basisRuns, load(dir));
    const rows: Row[] = [['kennzahl', 'liga', 'ziel', 'basis', 'ampel_basis', 'variante', 'ampel_variante', 'differenz', 'streuung', 'einschaetzung']];
    for (const z of zeilen) rows.push([z.label, z.liga, z.ziel, z.basis, z.ampelBasis, z.variante, z.ampelVariante, z.diff, z.streuung, z.urteil]);
    const lines = zeilen.filter((z) => z.wichtig).sort((x, y) => y.gewicht + (y.wechsel ? 10 : 0) - x.gewicht - (x.wechsel ? 10 : 0))
      .map((z) => `${SYM[z.ampelBasis] ?? '·'}→${SYM[z.ampelVariante] ?? '·'} ${z.key}: ${fmt(z.basis)} → ${fmt(z.variante)} (${z.diff >= 0 ? '+' : ''}${fmt(z.diff)}, ${z.urteil}; Ziel ${z.ziel})`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'vergleich.csv'), csv(rows));
    const desc = VARIANTEN[v.key]?.text ?? JSON.stringify(v.params);
    writeFileSync(join(dir, 'vergleich.md'), `# Labor: ${v.key}\n\n${desc}\n\nProfil ${profilName} (${profil.welten} Welten × ${profil.saisons} Saisons), Parameter \`${JSON.stringify(v.params)}\`\n\n| Kennzahl | Liga | Ziel | Basis | Variante | Δ | Einschätzung |\n|---|---|---|---|---|---|---|\n${rows.slice(1).map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} | ${SYM[String(r[4])] ?? ''} ${fmt(r[3] as number)} | ${SYM[String(r[6])] ?? ''} ${fmt(r[5] as number)} | ${fmt(r[7] as number)} | ${r[9]} |`).join('\n')}\n`);
    console.log(`\n=== ${v.key}: ${desc}`);
    console.log(`  Kennzahlen im Ziel: Basis ${gruenBasis} → Variante ${gruenVariante} von ${zeilen.length}`);
    console.log(lines.length ? lines.map((l) => '  ' + l).join('\n') : '  keine nennenswerten Unterschiede und kein Ampelwechsel');
    console.log(`  Tabelle: ${join(dir, 'vergleich.md')}`);
  }
  console.log(`\nFertig nach ${Math.round((Date.now() - t0) / 60000)} Min.${profilName === 'schnell' ? ' Hinweis: „schnell“ ist nur ein erster Eindruck – Kandidaten mit --profil mittel oder voll bestätigen.' : ''}`);
}
const fmt = (x: number) => (Number.isFinite(x) ? (Math.abs(x) >= 100 ? x.toFixed(0) : x.toFixed(2)) : '–');
main().catch((e) => { console.error(e.message); process.exit(1); });
