/**
 * T-12 Phase 1.4: Welt-Läufe vergleichen (Engine gegen gewürfelt mit alter und neuer Würfeltabelle), aus den Berichten der Läufe.
 *   npx tsx scripts/t12/welt-vergleich.ts <engine/bericht.md> <wuerfel-alt/bericht.md> [<wuerfel-neu/bericht.md>]
 */
import { readFileSync } from 'node:fs';

const files = process.argv.slice(2);
const KEYS = ['Tore pro Spiel', 'Spiele mit 10+ Toren', 'Spiele mit Verlängerung', 'Heimsiege', 'Spiele mit einem Tor Unterschied', 'Spiele mit 3+ Toren Unterschied',
  'Siegchance bei +1 Stärkepunkt', 'Siegchance bei +3 Stärkepunkten', 'Top 4 gewinnen gegen Bottom 4 (Hauptrunde)', 'Punkte/Spiel: Erster minus Letzter',
  'Jahresüberschuss in % vom Umsatz', 'Verletzte je Spieltag', 'Fitness'];
const parse = (f: string) => {
  const m = new Map<string, { v: number; ci: string }>();
  for (const line of readFileSync(f, 'utf8').split('\n')) {
    const c = line.split('|').map((x) => x.trim());
    if (c.length < 7 || !/^Liga \d$/.test(c[2])) continue;
    const k = `${c[1].replace(/\*\*/g, '')}|${c[2]}`;
    if (!m.has(k)) m.set(k, { v: Number(c[3].replace(',', '.')), ci: c[4] });
  }
  return m;
};
const runs = files.map(parse);
const names = ['Engine', 'gewürfelt (alt)', 'gewürfelt (neu)'].slice(0, files.length);
const all = [...new Set(runs.flatMap((r) => [...r.keys()]))];
const rows = all.filter((k) => KEYS.some((x) => k.startsWith(x + '|') || (x.length > 8 && k.startsWith(x))));
const f = (x?: number) => (x === undefined || !Number.isFinite(x) ? '–' : x.toFixed(2).replace('.', ','));
console.log(`| Kennzahl | Liga | ${names.map((n) => `${n} (Intervall)`).join(' | ')} | ${names.slice(1).map((n) => `${n} − Engine`).join(' | ')} |`);
console.log(`|---|---|${names.map(() => '---').join('|')}|${names.slice(1).map(() => '---').join('|')}|`);
for (const k of rows.sort()) {
  const [kz, lv] = k.split('|');
  const v = runs.map((r) => r.get(k));
  console.log(`| ${kz} | ${lv} | ${v.map((x) => (x ? `${f(x.v)} (${x.ci})` : '–')).join(' | ')} | ${v.slice(1).map((x) => (x && v[0] ? (x.v - v[0].v >= 0 ? '+' : '') + f(x.v - v[0].v) : '–')).join(' | ')} |`);
}
