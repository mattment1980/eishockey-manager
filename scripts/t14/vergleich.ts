/**
 * Vollvergleich zweier Varianten eines simlab-Laufs (alle Zielzeilen, Urteil je Zeile): erste gegen zweite Variante aus ergebnis.json.
 *   pnpm tsx scripts/t14/vergleich.ts sim-ergebnisse/<lauf>/ergebnis.json
 */
import { readFileSync } from 'node:fs';
import { compare, order } from '@ehm/sim';
const e = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const [a, b] = e.varianten;
const rows = order(compare(a.laeufe, b.laeufe, ['result']));
const f = (x: number) => (Number.isFinite(x) ? x.toFixed(2).replace('.', ',') : '–');
console.log(`${a.key} → ${b.key}: ${rows.length} Zeilen`);
const verdicts: Record<string, number> = {};
for (const r of rows) verdicts[r.verdict] = (verdicts[r.verdict] ?? 0) + 1;
console.log(verdicts);
for (const r of rows) if ((r.verdict !== 'gleich' && r.verdict !== 'nicht unterscheidbar') || r.ampelChange) console.log(`${r.line.label} · ${r.line.liga} | ${f(r.line.value)} (${r.line.ampel}) → ${f(r.variant.value)} (${r.variant.ampel}) | ${f(r.diff)} | ${r.up}/${r.n} | ${r.verdict}${r.ampelChange ? ' · Ampelwechsel' : ''}`);
