/**
 * Regressionsprüfung (A-89, `docs/t14-testkonzept.md`): Kennzahlen freigegebener Schichten einfrieren und neue Läufe dagegen prüfen.
 *   pnpm regression basis <Laufordner> --schicht 4 --welten 2026-2029   schreibt docs/t14-daten/basen/schicht4.csv
 *   pnpm regression vergleich <Laufordner>                              schreibt <Laufordner>/regression.md (alle Basen)
 * Der Laufordner enthält `laeufe/basis-<Startwert>.json`. `pnpm simlab` ruft den Vergleich am Ende selbst auf.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LAB } from '@ehm/data';
import { against, firstSeasons, freeze, type BaseRow } from '@ehm/sim';

const BASEN = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 't14-daten', 'basen');
const HEAD = ['bereich', 'kennzahl', 'liga', 'wert', 'ziel', 'ampel', 'saisons', 'quelle'];
const load = (dir: string, seed: number): LAB.Run | null => { const f = join(dir, 'laeufe', `basis-${seed}.json`); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) as LAB.Run : null; };
const f = (v: number) => (Number.isFinite(v) ? (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(2)).replace('.', ',') : '–');

/** Zeilen einer CSV-Datei im Format von `LAB.csv` (Texte in Anführungszeichen) */
function readCsv(text: string): string[][] {
  return text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).map((line) => {
    const out: string[] = [];
    let cur = '', quoted = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (quoted && c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') quoted = !quoted;
      else if (c === ',' && !quoted) { out.push(cur); cur = ''; } else cur += c;
    }
    return [...out, cur];
  });
}

/** wie `LAB.csv`, aber ungerundet: sonst gilt schon ein Rundungsrest als Verschiebung */
const exactCsv = (rows: (string | number | null)[][]) => `${rows.map((r) => r.map((v) => (v === null ? '' : typeof v === 'number' ? String(v) : `"${v.replaceAll('"', '""')}"`)).join(',')).join('\n')}\n`;

export function writeBase(dir: string, schicht: string, seeds: number[], out = BASEN): number {
  const runs = seeds.map((s) => { const r = load(dir, s); if (!r) throw new Error(`Welt ${s} fehlt in ${dir}`); return r; }), rows = freeze(runs), seasons = Math.min(...runs.map((r) => r.data.length));
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, `schicht${schicht}.csv`), exactCsv([[...HEAD, ...seeds.map((s) => `welt_${s}`)], ...rows.map((r) => [r.group, r.label, r.liga, r.value, r.ziel, r.ampel, seasons, basename(dir), ...r.worlds])]));
  return rows.length;
}
export function readBase(file: string): { seeds: number[]; seasons: number; source: string; rows: BaseRow[] } {
  const [head, ...lines] = readCsv(readFileSync(file, 'utf8')), n = HEAD.length;
  const rows = lines.map((x) => ({ group: x[0], label: x[1], liga: x[2], value: Number(x[3]), ziel: x[4], ampel: x[5], worlds: x.slice(n).map((v) => (v === '' ? null : Number(v))) }));
  return { seeds: head.slice(n).map((h) => Number(h.replace('welt_', ''))), seasons: Number(lines[0][6]), source: lines[0][7], rows };
}

/** Vergleich eines Laufs mit allen Basen; null, wenn keine Basis zu seinen Welten passt */
export function regression(dir: string, basen = BASEN): { md: string[]; shifted: number } | null {
  if (!existsSync(basen)) return null;
  const md = [`# Regressionsprüfung ${basename(dir)}`, '', 'Verschoben = Ampel schlechter oder Unterschied außerhalb des 95-%-Intervalls über die gemeinsamen Welten. Bei so vielen Zeilen liegt rund jede zwanzigste zufällig außerhalb; Zeilen mit schlechterer Ampel zuerst ansehen.', ''];
  let shifted = 0, done = false;
  for (const file of readdirSync(basen).filter((x) => x.endsWith('.csv')).sort()) {
    const b = readBase(join(basen, file)), found = b.seeds.map((s) => load(dir, s)), at = found.flatMap((r, i) => (r ? [i] : []));
    md.push(`## ${file.replace('.csv', '').replace('schicht', 'Schicht ')}`, '');
    if (!at.length) { md.push(`Keine gemeinsame Welt mit der Basis (${b.seeds.join(', ')}).`, ''); continue; }
    done = true;
    const runs = at.map((i) => firstSeasons(found[i]!, b.seasons)), short = runs.some((r) => r.data.length < b.seasons);
    const { rows, missing } = against(b.rows.map((r) => ({ ...r, worlds: at.map((i) => r.worlds[i]) })), runs), out = rows.filter((r) => r.worse || r.outside).sort((x, y) => Number(y.worse) - Number(x.worse));
    shifted += out.length;
    md.push(`Basis ${b.source}, Welten ${at.map((i) => b.seeds[i]).join(', ')}, erste ${b.seasons} Saisons: ${out.length} von ${rows.length} Zeilen verschoben, davon ${out.filter((r) => r.worse).length} mit schlechterer Ampel.`, '');
    if (at.length < b.seeds.length) md.push(`**Achtung:** Der Lauf enthält nur ${at.length} der ${b.seeds.length} Welten; der Basiswert gilt für alle.${at.length < 2 ? ' Mit einer Welt gibt es kein Intervall, nur die Ampel zählt.' : ''}`, '');
    if (short) md.push(`**Achtung:** Der Lauf hat weniger als ${b.seasons} Saisons.`, '');
    if (out.length) md.push('| Bereich | Kennzahl | Liga | Basis | Jetzt | Unterschied (Intervall) | Ziel | Grund |', '|---|---|---|---|---|---|---|---|',
      ...out.map((r) => `| ${r.row.group} | ${r.row.label} | ${r.row.liga} | ${f(r.row.value)} (${r.row.ampel}) | ${f(r.value)} (${r.ampel}) | ${f(r.diff)} (${f(r.lo)} bis ${f(r.hi)}) | ${r.ziel}${r.ziel !== r.row.ziel ? `, vorher ${r.row.ziel}` : ''} | ${[r.worse ? 'Ampel' : '', r.outside ? 'Wert' : ''].filter(Boolean).join(', ')} |`), '');
    if (missing.length) md.push(`Nicht mehr gemessen: ${missing.map((r) => `${r.label} (${r.liga})`).join('; ')}.`, '');
  }
  return done ? { md, shifted } : null;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd, dir] = process.argv.slice(2), opt = (k: string) => { const i = process.argv.indexOf(k); return i < 0 ? undefined : process.argv[i + 1]; };
  if (cmd === 'basis' && dir) {
    const [a, b] = (opt('--welten') ?? '').split('-').map(Number), schicht = opt('--schicht');
    if (!a || !schicht) throw new Error('--schicht und --welten 2026-2029 angeben');
    console.log(`${writeBase(dir, schicht, Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i))} Zeilen eingefroren`);
  } else if (cmd === 'vergleich' && dir) {
    const r = regression(dir);
    if (!r) throw new Error('Keine Basis mit gemeinsamen Welten');
    writeFileSync(join(dir, 'regression.md'), r.md.join('\n'));
    console.log(`${r.shifted} Zeilen verschoben – ${join(dir, 'regression.md')}`);
  } else console.log('pnpm regression basis <Laufordner> --schicht 4 --welten 2026-2029 | pnpm regression vergleich <Laufordner>');
}
