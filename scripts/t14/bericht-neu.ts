/**
 * Berichte eines Welt-Laufs aus den Rohdaten neu erzeugen – ohne zu rechnen (z. B. nach neuen Zielzeilen oder mit einem anderen Stand als Basis).
 *   npx tsx scripts/t14/bericht-neu.ts <ergebnis.json> <Zielordner> [Stand]
 * Stand: Schlüssel der Variante, die geprüft wird (Vorgabe: letzte Variante, sonst die Basis). Schreibt ziele.md, schicht3.md, t10.md, p25.md.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LAB } from '@ehm/data';

const [file, out, wanted] = process.argv.slice(2);
const d = JSON.parse(readFileSync(file, 'utf8'));
const stands = [{ key: 'Basis', runs: d.basis.laeufe }, ...d.varianten.map((v: { key: string; laeufe: unknown }) => ({ key: v.key, runs: v.laeufe }))];
const main = wanted ? stands.find((s) => s.key === wanted) : stands.at(-1);
if (!main) throw new Error(`Stand ${wanted} fehlt; vorhanden: ${stands.map((s) => s.key).join(', ')}`);
mkdirSync(out, { recursive: true });
const head = `Aus den Rohdaten von \`${d.name}\` (Code ${d.codeStand}, ${d.seeds.length} Welten × ${d.saisons} Saisons) neu erzeugt, kein neuer Lauf. Stand: \`${main.key}\`.\n\n`;
const ziele = LAB.stufe1(main.runs).ziele;
const f = (v: unknown) => (typeof v === 'number' ? v.toFixed(2).replace('.', ',') : v ?? '–');
writeFileSync(join(out, 'ziele.md'), `# Zielzeilen\n\n${head}| Bereich | Kennzahl | Liga | Wert | Ziel | Ampel |\n|---|---|---|---|---|---|\n${ziele.slice(1).map((r) => `| ${r[0]} | ${r[1]} | ${r[3]} | ${f(r[4])} | ${r[5]} | ${r[6]} |`).join('\n')}\n`);
writeFileSync(join(out, 'schicht3.md'), head + LAB.stateReport([{ key: main.key, runs: main.runs }])!.md);
writeFileSync(join(out, 't10.md'), head + LAB.t10Report(main.runs, []).md);
const p25 = LAB.loadReport([{ key: main.key, runs: main.runs }]);
if (p25) writeFileSync(join(out, 'p25.md'), head + p25.md);
