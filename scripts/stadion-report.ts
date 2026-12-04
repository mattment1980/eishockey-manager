/**
 * Auswertung der Halle im Langzeit-Test (S-02a): Was machen die KI-Vereine mit ihren Stadien?
 *   npx tsx scripts/stadion-report.ts <eingabe=sim-ergebnisse/<name>/laeufe> [ausgabe=<eingabe>/stadion.json]
 * Liest die Rohdaten eines Welt-Laufs der Simulationsumgebung (`pnpm simlab --name <name>` schreibt sie nach `sim-ergebnisse/<name>/laeufe/`) und schreibt je Saison und Liga:
 * Plätze, Auslastung, Ausverkauft-Anteil, Komfort, Räume, Logen, eigene Hallen, Raten, Bauaufträge nach Art, Ergebnis.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const dir = process.argv[2];
if (!dir) { console.log('Aufruf: npx tsx scripts/stadion-report.ts sim-ergebnisse/<name>/laeufe'); process.exit(1); }
const outFile = process.argv[3] ?? `${dir}/stadion.json`;
type V = { own: string; seats: number; cap: number; comfort: number; fac: Record<string, number>; loges: number; rates: number; upkeep: number; building: number; fill: number; soldOut: number; turned: number };
type C = { id: string; lv: number; venue: V | null; budget: number; result: number; income: number; balance: number; strength: number | null };
type Order = { id: string; lv: number; key: string; cost: number; funding: string };
type Season = { season: number; clubs: C[]; venueOrders?: Order[]; leagues: { lv: number; income: number; expense: number; personnel: number }[] };

const runs = readdirSync(dir).filter((f) => /^basis-\d+\.json$/.test(f)).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as { seed: number; data: Season[]; names: Record<string, string> });
const kindOf = (k: string) => (k.startsWith('facility:') ? k.split(':')[1] : k.split(':')[0]);
const avg = (a: number[]) => (a.length ? a.reduce((t, x) => t + x, 0) / a.length : 0);
const r2 = (x: number) => Math.round(x * 100) / 100;

const seasons = Math.max(...runs.map((r) => r.data.length));
const rows: unknown[] = [];
const orders: Record<string, Record<string, number>> = {};
const money: Record<string, { cash: number; loan: number; operator: number; n: number }> = {};
for (let i = 0; i < seasons; i++) {
  for (const lv of [1, 2, 3]) {
    const cs = runs.flatMap((r) => (r.data[i]?.clubs ?? []).filter((c) => c.lv === lv && c.venue));
    if (!cs.length) continue;
    const v = cs.map((c) => c.venue!);
    const lg = runs.map((r) => r.data[i]?.leagues.find((l) => l.lv === lv)).filter(Boolean) as Season['leagues'];
    const inc = lg.reduce((t, l) => t + l.income, 0), exp = lg.reduce((t, l) => t + l.expense, 0), pers = lg.reduce((t, l) => t + l.personnel, 0);
    rows.push({
      season: i + 1, lv, clubs: cs.length,
      seats: Math.round(avg(v.map((x) => x.seats))), fill: r2(avg(v.map((x) => x.fill))), soldOut: r2(avg(v.map((x) => x.soldOut))), turned: Math.round(avg(v.map((x) => x.turned))),
      comfort: r2(avg(v.map((x) => x.comfort))),
      rooms: Object.fromEntries(['vip', 'kiosks', 'press', 'homeLocker', 'awayLocker', 'medical', 'gym'].map((f) => [f, r2(avg(v.map((x) => x.fac[f] ?? 0)))])),
      loges: r2(avg(v.map((x) => x.loges))), own: r2(v.filter((x) => x.own === 'own').length / v.length),
      ratesShare: r2(avg(cs.map((c) => (c.venue!.rates / Math.max(1, c.budget)) * 100))), upkeepShare: r2(avg(cs.map((c) => (c.venue!.upkeep / Math.max(1, c.budget)) * 100))),
      resultPct: r2(((inc - exp) / Math.max(1, inc)) * 100), personnelPct: r2((pers / Math.max(1, inc)) * 100),
      strength: r2(avg(cs.map((c) => c.strength ?? 0).filter((x) => x > 0))),
    });
  }
  for (const r of runs) for (const o of r.data[i]?.venueOrders ?? []) {
    const k = kindOf(o.key);
    orders[k] ??= {};
    orders[k][`L${o.lv}`] = (orders[k][`L${o.lv}`] ?? 0) + 1;
    money[k] ??= { cash: 0, loan: 0, operator: 0, n: 0 };
    money[k][o.funding as 'cash' | 'loan' | 'operator'] += o.cost; money[k].n++;
  }
}
// Ausreißer: größte Hallen am Ende, Neubauten
const last = runs.map((r) => ({ seed: r.seed, d: r.data[r.data.length - 1], first: r.data[0], names: r.names }));
const growth = last.flatMap(({ seed, d, first, names }) => d.clubs.filter((c) => c.venue).map((c) => {
  const f = first.clubs.find((x) => x.id === c.id);
  return { seed, name: names[c.id], lv: c.lv, from: f?.venue?.seats ?? null, to: c.venue!.seats, comfort: c.venue!.comfort, own: c.venue!.own };
})).filter((x) => x.from !== null && x.to - x.from! >= 500).sort((a, b) => (b.to - b.from!) - (a.to - a.from!)).slice(0, 15);
const arenas = runs.flatMap((r) => r.data.flatMap((d) => (d.venueOrders ?? []).filter((o) => o.key.startsWith('newArena') || o.key === 'buy').map((o) => ({ seed: r.seed, season: d.season, name: r.names[o.id], lv: o.lv, key: o.key, cost: o.cost }))));
writeFileSync(outFile, JSON.stringify({ worlds: runs.map((r) => r.seed), seasons, rows, orders, money, growth, arenas }, null, 1));
console.log(`Welten ${runs.map((r) => r.seed).join(', ')} · ${seasons} Saisons → ${outFile}`);
console.log('Bauaufträge nach Art:', JSON.stringify(orders));
for (const lv of [1, 2, 3]) {
  const rs = (rows as { season: number; lv: number; seats: number; fill: number; soldOut: number; comfort: number; resultPct: number }[]).filter((x) => x.lv === lv);
  console.log(`Liga ${lv}: ` + rs.map((x) => `S${x.season} ${x.seats}/${Math.round(x.fill * 100)}%/aus ${Math.round(x.soldOut * 100)}%/K ${x.comfort}/Erg ${x.resultPct}%`).join(' · '));
}
console.log('Neubauten/Übernahmen:', JSON.stringify(arenas));
