/**
 * Auswertung Betrieb & Geschäftsstelle im Langzeit-Test (S-02b): Was wählen die KI-Vereine, was kosten die Posten, wie oft kracht es?
 *   npx tsx scripts/betrieb-report.ts <eingabe=sim-ergebnisse/<name>/laeufe> [ausgabe=<eingabe>/betrieb.json]
 * Liest die Rohdaten eines Welt-Laufs der Simulationsumgebung (`pnpm simlab --name <name>` schreibt sie nach `sim-ergebnisse/<name>/laeufe/`) und schreibt je Saison und Liga:
 * Anteile der Stufen, Posten in % des Etats, Vorfälle und schwere Vorfälle je Verein, Mietaufschlag der Betreiber.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const dir = process.argv[2];
if (!dir) { console.log('Aufruf: npx tsx scripts/betrieb-report.ts sim-ergebnisse/<name>/laeufe'); process.exit(1); }
const outFile = process.argv[3] ?? `${dir}/betrieb.json`;
type B = { office: Record<string, string>; media: string; shops: { city: string; online: string }; security: string; travel: string; equipment: string; incidents: number; severe: number; opRent: number; items: Record<string, number> };
type C = { id: string; lv: number; biz?: B | null; budget: number; restructuring?: boolean };
type Season = { season: number; clubs: C[]; restructuring?: unknown[] };
const runs = readdirSync(dir).filter((f) => /^basis-\d+\.json$/.test(f)).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as { seed: number; data: Season[] });
const avg = (a: number[]) => (a.length ? a.reduce((t, x) => t + x, 0) / a.length : 0);
const r2 = (x: number) => Math.round(x * 100) / 100;
const share = (xs: string[], v: string) => r2(xs.filter((x) => x === v).length / Math.max(1, xs.length));
const seasons = Math.max(...runs.map((r) => r.data.length));
const rows: unknown[] = [];
const ITEMS = ['sales', 'marketing', 'fancare', 'office', 'mediaTeam', 'mediaOwn', 'security', 'gameday', 'travel', 'equipment', 'fines', 'merch', 'youth', 'fees', 'arena'];
for (let i = 0; i < seasons; i++) {
  for (const lv of [1, 2, 3]) {
    const cs = runs.flatMap((r) => (r.data[i]?.clubs ?? []).filter((c) => c.lv === lv && c.biz));
    if (!cs.length) continue;
    const b = cs.map((c) => c.biz!);
    rows.push({
      season: i + 1, lv, clubs: cs.length,
      levels: Object.fromEntries(['sales', 'marketing', 'fans', 'admin'].map((d) => [d, { low: share(b.map((x) => x.office[d]), 'low'), high: share(b.map((x) => x.office[d]), 'high') }])),
      media: { none: share(b.map((x) => x.media), 'none'), pro: share(b.map((x) => x.media), 'pro') },
      city: { small: share(b.map((x) => x.shops.city), 'small'), flagship: share(b.map((x) => x.shops.city), 'flagship') },
      online: { pro: share(b.map((x) => x.shops.online), 'pro') },
      security: { low: share(b.map((x) => x.security), 'low'), high: share(b.map((x) => x.security), 'high') },
      travel: { low: share(b.map((x) => x.travel), 'low'), high: share(b.map((x) => x.travel), 'high') },
      equipment: { standard: share(b.map((x) => x.equipment), 'standard'), top: share(b.map((x) => x.equipment), 'top') },
      pctOfBudget: Object.fromEntries(ITEMS.map((k) => [k, r2(avg(cs.map((c) => (Math.abs(c.biz!.items[k] ?? 0) / Math.max(1, c.budget)) * 100)))])),
      incidents: r2(avg(b.map((x) => x.incidents))), severe: r2(avg(b.map((x) => x.severe))),
      opRent: Math.round(avg(b.map((x) => x.opRent))), opRentClubs: b.filter((x) => x.opRent > 0).length,
    });
  }
}
writeFileSync(outFile, JSON.stringify({ worlds: runs.map((r) => r.seed), seasons, rows }, null, 1));
console.log(`Welten ${runs.map((r) => r.seed).join(', ')} · ${seasons} Saisons → ${outFile}`);
