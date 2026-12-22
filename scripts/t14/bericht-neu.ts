/**
 * Berichte eines Welt-Laufs aus den Rohdaten neu erzeugen – ohne zu rechnen (z. B. nach neuen Zielzeilen oder mit einem anderen Stand als Basis).
 *   npx tsx scripts/t14/bericht-neu.ts <ergebnis.json> <Zielordner> [Stand]
 * Stand: Schlüssel der Variante, die geprüft wird (Vorgabe: letzte Variante, sonst die Basis). Schreibt ziele.md, schicht3.md, schicht4.md, t10.md, p25.md.
 * Rohdaten vor dem Messfühler `liga` (z. B. t14-l4): Tabelle, Serien und Meister der Liga 1 und 2 werden aus vorhandenen Feldern nachgebildet;
 * Liga 3 (Staffel unbekannt), Lizenzgründe, Strafen der Halle und Saisonziel bleiben leer.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LAB } from '@ehm/data';

const [file, out, wanted] = process.argv.slice(2);
const d = JSON.parse(readFileSync(file, 'utf8'));
const stands = [{ key: 'Basis', runs: d.basis.laeufe }, ...d.varianten.map((v: { key: string; laeufe: unknown }) => ({ key: v.key, runs: v.laeufe }))];
const main = wanted ? stands.find((s) => s.key === wanted) : stands.at(-1);
if (!main) throw new Error(`Stand ${wanted} fehlt; vorhanden: ${stands.map((s) => s.key).join(', ')}`);
type OldLg = LAB.Lg; type OldRun = LAB.Run;
for (const r of main.runs as OldRun[]) for (const s of r.data) for (const l of s.leagues as OldLg[]) {
  if (l.liga || l.lv === 3) continue;
  const cs = s.clubs.filter((c) => c.lv === l.lv).sort((x, y) => x.rank - y.rank);
  const place = new Map(cs.map((c) => [c.id, c.rank]));
  // Serien aus den Spielen der Nachsaison (Heim, Gast, …, Sieg Heim 1/−1): je Paarung zählt, wer mehr Spiele gewann
  const wins = new Map<string, [string, string, number, number]>();
  for (const g of l.state?.po ?? []) {
    const [a, b] = [g[0], g[1]].sort((x, y) => (place.get(x) ?? 99) - (place.get(y) ?? 99));
    const x = wins.get(`${a}|${b}`) ?? [a, b, 0, 0]; if (!g[6]) continue;
    x[(g[6] > 0) === (g[0] === a) ? 2 : 3]++; wins.set(`${a}|${b}`, x);
  }
  const series = [...wins.values()].map(([a, b, wa, wb]): LAB.SeriesLg => {
    const h = place.get(a) ?? 99, lo = place.get(b) ?? 99;
    return [h >= 11 ? 'playdowns' : h + lo === 17 && h >= 7 ? 'prePlayoffs' : 'playoffs', h, lo, wb > wa ? 1 : 0];
  });
  const champ = cs.find((c) => c.champion);
  const [streakClub, streak] = l.streak?.top[0] ?? ['', 0];
  l.liga = {
    groups: [{ id: `L${l.lv}`, top: cs[0].ppg, bottom: cs[cs.length - 1].ppg, first: cs[0].id, last: cs[cs.length - 1].id, streak, streakClub }],
    series, champFirst: champ?.rank === 1, champUp: l.lv === 1 || !champ ? null : s.levelAfter[champ.id] === l.lv - 1, noneUp: false, denied: [], venueFine: NaN,
  };
}
mkdirSync(out, { recursive: true });
const head = `Aus den Rohdaten von \`${d.name}\` (Code ${d.codeStand}, ${d.seeds.length} Welten × ${d.saisons} Saisons) neu erzeugt, kein neuer Lauf. Stand: \`${main.key}\`.\n\n`;
const ziele = LAB.stufe1(main.runs).ziele;
const f = (v: unknown) => (typeof v === 'number' ? v.toFixed(2).replace('.', ',') : v ?? '–');
writeFileSync(join(out, 'ziele.md'), `# Zielzeilen\n\n${head}| Bereich | Kennzahl | Liga | Wert | Ziel | Ampel |\n|---|---|---|---|---|---|\n${ziele.slice(1).map((r) => `| ${r[0]} | ${r[1]} | ${r[3]} | ${f(r[4])} | ${r[5]} | ${r[6]} |`).join('\n')}\n`);
writeFileSync(join(out, 'schicht3.md'), head + LAB.stateReport([{ key: main.key, runs: main.runs }])!.md);
const liga = LAB.leagueReport([{ key: main.key, runs: main.runs }]);
if (liga) writeFileSync(join(out, 'schicht4.md'), head + liga.md);
writeFileSync(join(out, 't10.md'), head + LAB.t10Report(main.runs, []).md);
const p25 = LAB.loadReport([{ key: main.key, runs: main.runs }]);
if (p25) writeFileSync(join(out, 'p25.md'), head + p25.md);
