/**
 * Auswertung des Langzeit-Testlaufs (`langzeit-check.ts`): CSV-Dateien für die beiden Berichte und eine Kurzfassung auf der Konsole.
 *   npx tsx scripts/langzeit-report.ts [eingabe=/tmp/langzeit] [ausgabe=/tmp/langzeit/report]
 * Bericht 1 (Stufe 1, nur KI): ziele.csv (Kennzahl, Liga, Wert, Ziel, Ampel), verlauf.csv (je Welt, Saison, Liga), sommer.csv
 * Bericht 2 (Stufe 2, Strategien): strategie_vereine.csv (je Verein und Saison, mit Vergleich zum unveränderten Lauf), strategie_gesamt.csv
 * Zielwerte: Testschema Matthias 01.12.2026 (docs/kalibrierung.md, CHANGELOG).
 */
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { csv, mean, LV, stufe1, type Run } from './langzeit-lib.ts';

const inDir = process.argv[2] ?? '/tmp/langzeit';
const outDir = process.argv[3] ?? `${inDir}/report`;
mkdirSync(outDir, { recursive: true });

const runs: Run[] = readdirSync(inDir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`${inDir}/${f}`, 'utf8')));
const basis = runs.filter((r) => r.mode === 'basis').sort((a, b) => a.seed - b.seed);
const strat = runs.filter((r) => r.mode === 'strategie').sort((a, b) => a.seed - b.seed);
const { ziele, verlauf, sommer } = stufe1(basis);
writeFileSync(`${outDir}/ziele.csv`, csv(ziele));
writeFileSync(`${outDir}/verlauf.csv`, csv(verlauf));
writeFileSync(`${outDir}/sommer.csv`, csv(sommer));

// ---------------------------------------------------------------- Bericht 2
const sv: (string | number | null)[][] = [['welt', 'saison', 'strategie', 'verein', 'start_liga', 'liga', 'platz', 'teams', 'punkte_pro_spiel', 'kontostand_tsd', 'ergebnis_tsd', 'staerke', 'meister', 'sanierungsfall', 'vergleich_liga', 'vergleich_platz', 'vergleich_ppg', 'vergleich_kontostand_tsd', 'vergleich_staerke']];
type Agg = { n: number; ppg: number[]; dppg: number[]; bal: number[]; dbal: number[]; str: number[]; dstr: number[]; restr: number; champ: number; up: number; down: number; baseUp: number; baseDown: number; endBal: number[]; endDbal: number[] };
const agg = new Map<string, Agg>();
for (const r of strat) {
  const base = basis.find((b) => b.seed === r.seed);
  const startLv: Record<string, number> = {};
  for (const id of Object.keys(r.strategies)) startLv[id] = r.data[0].clubs.find((c) => c.id === id)!.lv;
  r.data.forEach((s, i) => {
    for (const c of s.clubs.filter((x) => r.strategies[x.id])) {
      const b = base?.data[i]?.clubs.find((x) => x.id === c.id);
      const st = r.strategies[c.id];
      sv.push([r.seed, i + 1, st, r.names[c.id], startLv[c.id], c.lv, c.rank, c.of, c.ppg, c.balance / 1000, c.result / 1000, c.strength, c.champion ? 1 : 0, c.restructuring ? 1 : 0, b?.lv ?? null, b?.rank ?? null, b?.ppg ?? null, b ? b.balance / 1000 : null, b?.strength ?? null]);
      const key = `${st}|${startLv[c.id]}`;
      const a = agg.get(key) ?? { n: 0, ppg: [], dppg: [], bal: [], dbal: [], str: [], dstr: [], restr: 0, champ: 0, up: 0, down: 0, baseUp: 0, baseDown: 0, endBal: [], endDbal: [] };
      a.n++; a.ppg.push(c.ppg); a.bal.push(c.balance); if (c.strength !== null) a.str.push(c.strength);
      if (b) { a.dppg.push(c.ppg - b.ppg); a.dbal.push(c.balance - b.balance); if (c.strength !== null && b.strength !== null) a.dstr.push(c.strength - b.strength); }
      if (c.restructuring) a.restr++;
      if (c.champion) a.champ++;
      const after = s.levelAfter[c.id];
      if (after !== undefined && after < c.lv) a.up++;
      if (after !== undefined && after > c.lv) a.down++;
      const bAfter = base?.data[i]?.levelAfter[c.id];
      if (b && bAfter !== undefined && bAfter < b.lv) a.baseUp++;
      if (b && bAfter !== undefined && bAfter > b.lv) a.baseDown++;
      if (i === r.data.length - 1) { a.endBal.push(c.balance); if (b) a.endDbal.push(c.balance - b.balance); }
      agg.set(key, a);
    }
  });
}
const NAMES: Record<string, string> = { spar: 'Sparfuchs (Rahmen × 0,7)', allin: 'All-in (Rahmen × 1,3)', jugend: 'Nachwuchs (Investition hoch)', kontrolle: 'Kontrolle (unverändert)' };
const sg: (string | number | null)[][] = [['strategie', 'start_liga', 'vereinssaisons', 'punkte_pro_spiel', 'diff_ppg_zum_vergleich', 'staerke', 'diff_staerke', 'kontostand_ende_tsd', 'diff_kontostand_ende_tsd', 'aufstiege', 'aufstiege_vergleich', 'abstiege', 'abstiege_vergleich', 'meistertitel', 'sanierungsfaelle']];
for (const st of ['spar', 'allin', 'jugend', 'kontrolle']) for (const lv of LV) {
  const a = agg.get(`${st}|${lv}`);
  if (!a) continue;
  sg.push([NAMES[st], `Liga ${lv}`, a.n, mean(a.ppg), mean(a.dppg), mean(a.str), mean(a.dstr), mean(a.endBal) / 1000, mean(a.endDbal) / 1000, a.up, a.baseUp, a.down, a.baseDown, a.champ, a.restr]);
}
writeFileSync(`${outDir}/strategie_vereine.csv`, csv(sv));
writeFileSync(`${outDir}/strategie_gesamt.csv`, csv(sg));

// Konsole
console.log(`Stufe 1: ${basis.length} Welten × ${basis[0]?.data.length ?? 0} Saisons · Stufe 2: ${strat.length} Welten × ${strat[0]?.data.length ?? 0} Saisons`);
for (const row of ziele.slice(1)) console.log(`${row[6] === 'grün' ? '✓' : row[6] === 'gelb' ? '~' : row[6] === 'rot' ? '✗' : '·'} ${row[1]} · ${row[3]}: ${typeof row[4] === 'number' ? row[4].toFixed(2) : '–'} (Ziel ${row[5]})${row[7] ? ` – ${row[7]}` : ''}`);
console.log('\nStrategien:');
for (const row of sg.slice(1)) console.log(`  ${row[0]} ${row[1]}: ppg ${(row[3] as number).toFixed(2)} (Δ ${(row[4] as number).toFixed(2)}), Kontostand Ende ${(row[7] as number).toFixed(0)}k (Δ ${(row[8] as number).toFixed(0)}k), Auf ${row[9]}/${row[10]} Ab ${row[11]}/${row[12]}, Sanierung ${row[14]}`);
