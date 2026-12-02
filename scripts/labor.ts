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
import { csv, mean, stufe1, type Row, type Run } from './langzeit-lib.ts';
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

// Ergebnis je Zielzeile: Wert gesamt + Werte je Welt (Streuung)
type Res = { label: string; liga: string; unit: string; ziel: string; value: number; ampel: string; worlds: number[] };
function auswerten(runs: Run[]): Map<string, Res> {
  const total = stufe1(runs).ziele.slice(1);
  const per = runs.map((r) => stufe1([r]).ziele.slice(1));
  const out = new Map<string, Res>();
  total.forEach((row: Row, i) => {
    const key = `${row[1]} · ${row[3]}`;
    out.set(key, { label: String(row[1]), liga: String(row[3]), unit: String(row[2] ?? ''), ziel: String(row[5]), value: typeof row[4] === 'number' ? row[4] : NaN, ampel: String(row[6]), worlds: per.map((p) => (typeof p[i]?.[4] === 'number' ? (p[i][4] as number) : NaN)).filter((x) => !Number.isNaN(x)) });
  });
  return out;
}
const sd = (xs: number[]) => { const m = mean(xs); return xs.length > 1 ? Math.sqrt(xs.reduce((t, x) => t + (x - m) ** 2, 0) / (xs.length - 1)) : NaN; };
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

  const base = auswerten(load(basisDir));
  for (const v of varianten) {
    const dir = `/tmp/labor/${name}/${v.key}`;
    const res = auswerten(load(dir));
    const rows: Row[] = [['kennzahl', 'liga', 'ziel', 'basis', 'ampel_basis', 'variante', 'ampel_variante', 'differenz', 'streuung', 'einschaetzung']];
    const lines: [number, string][] = [];
    for (const [key, b] of base) {
      const x = res.get(key); if (!x) continue;
      const d = x.value - b.value;
      const se = Math.sqrt(((sd(b.worlds) || 0) ** 2 + (sd(x.worlds) || 0) ** 2) / Math.max(1, Math.min(b.worlds.length, x.worlds.length)));
      const deutlich = Number.isFinite(d) && se > 0 ? Math.abs(d) > 2 * se : Number.isFinite(d) && d !== 0;
      const wechsel = b.ampel !== x.ampel && !['Info', 'keine Daten'].includes(b.ampel + x.ampel);
      const n = Math.min(b.worlds.length, x.worlds.length);
      const urteil = !Number.isFinite(d) ? 'keine Daten' : d === 0 ? 'gleich' : deutlich ? (n >= 3 ? 'klar' : 'Tendenz') : 'eher Zufall';
      const gewicht = Number.isFinite(d) ? Math.abs(d) / spanne(b.ziel, b.value) : 0;
      rows.push([b.label, b.liga, b.ziel, b.value, b.ampel, x.value, x.ampel, d, se, urteil]);
      if (wechsel || (urteil !== 'eher Zufall' && urteil !== 'gleich' && gewicht >= 0.2))
        lines.push([gewicht + (wechsel ? 10 : 0), `${SYM[b.ampel] ?? '·'}→${SYM[x.ampel] ?? '·'} ${key}: ${fmt(b.value)} → ${fmt(x.value)} (${d >= 0 ? '+' : ''}${fmt(d)}, ${urteil}; Ziel ${b.ziel})`]);
    }
    lines.sort((a, z) => z[0] - a[0]);
    const zaehl = (m: Map<string, Res>) => [...m.values()].filter((r) => r.ampel === 'grün').length;
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'vergleich.csv'), csv(rows));
    const desc = VARIANTEN[v.key]?.text ?? JSON.stringify(v.params);
    writeFileSync(join(dir, 'vergleich.md'), `# Labor: ${v.key}\n\n${desc}\n\nProfil ${profilName} (${profil.welten} Welten × ${profil.saisons} Saisons), Parameter \`${JSON.stringify(v.params)}\`\n\n| Kennzahl | Liga | Ziel | Basis | Variante | Δ | Einschätzung |\n|---|---|---|---|---|---|---|\n${rows.slice(1).map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} | ${SYM[String(r[4])] ?? ''} ${fmt(r[3] as number)} | ${SYM[String(r[6])] ?? ''} ${fmt(r[5] as number)} | ${fmt(r[7] as number)} | ${r[9]} |`).join('\n')}\n`);
    console.log(`\n=== ${v.key}: ${desc}`);
    console.log(`  Kennzahlen im Ziel: Basis ${zaehl(base)} → Variante ${zaehl(res)} von ${base.size}`);
    console.log(lines.length ? lines.map((l) => '  ' + l[1]).join('\n') : '  keine nennenswerten Unterschiede und kein Ampelwechsel');
    console.log(`  Tabelle: ${join(dir, 'vergleich.md')}`);
  }
  console.log(`\nFertig nach ${Math.round((Date.now() - t0) / 60000)} Min.${profilName === 'schnell' ? ' Hinweis: „schnell“ ist nur ein erster Eindruck – Kandidaten mit --profil mittel oder voll bestätigen.' : ''}`);
}
/** Zielspanne aus dem Zieltext („60 bis 80“, „höchstens 8“, „mind. 4“), Ersatz 10 % des Werts */
function spanne(ziel: string, wert: number): number {
  const z = (ziel.match(/-?\d+(?:[.,]\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));
  if (z.length >= 2 && z[1] > z[0]) return z[1] - z[0];
  if (z.length === 1 && z[0] > 0) return z[0] * 0.5;
  return Math.max(0.01, Math.abs(wert) * 0.1);
}
const fmt = (x: number) => (Number.isFinite(x) ? (Math.abs(x) >= 100 ? x.toFixed(0) : x.toFixed(2)) : '–');
main().catch((e) => { console.error(e.message); process.exit(1); });
