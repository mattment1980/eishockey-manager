/**
 * Spielserie im Parameter-Labor (X-12): zwei Vereine n-mal gegeneinander je Szenario – wie Hauptmenü › Entwickler-Labor › Spielserie.
 *   npx tsx scripts/labor-serie.ts <heim> <gast> [spiele=200] [szenario-json …]
 *   npx tsx scripts/labor-serie.ts HAM HAN 200 '{"C.K":0.03}' '{"C.K":0.12}'
 *   npx tsx scripts/labor-serie.ts HAM HAN 200 --stufen C.K 0.03 0.12 4
 * Vereine über Kürzel oder ID der Startwelt 2026; „Basis (Spielwerte)“ ist immer dabei.
 */
import { LAB, generateWorld } from '@ehm/data';

const [h, a, n = '200', ...rest] = process.argv.slice(2);
if (!h || !a) { console.log('Aufruf: npx tsx scripts/labor-serie.ts <heim> <gast> [spiele] [szenario-json …] | --stufen <pfad> <von> <bis> <stufen>'); process.exit(0); }
const world = generateWorld(2026);
const find = (x: string) => world.clubs.find((c) => c.shortName === x.toUpperCase() || c.id === x)?.id ?? (() => { throw new Error(`Verein ${x} nicht gefunden`); })();
const home = find(h), away = find(a), games = Number(n);
let scen: { name: string; params: Record<string, number> }[] = [{ name: 'Basis (Spielwerte)', params: {} }];
if (rest[0] === '--stufen') {
  const [, path, from, to, steps] = rest;
  const k = Math.max(2, Number(steps));
  for (let i = 0; i < k; i++) { const v = Number(from) + ((Number(to) - Number(from)) * i) / (k - 1); scen.push({ name: `${path} = ${Number(v.toFixed(4))}`, params: { [path]: Number(v.toFixed(6)) } }); }
} else scen = [...scen, ...rest.map((j, i) => ({ name: `Szenario ${String.fromCharCode(65 + i)}`, params: JSON.parse(j) }))];
const nm = (id: string) => world.clubs.find((c) => c.id === id)!.name;
console.log(`${nm(home)} – ${nm(away)}, ${games} Spiele je Szenario\n`);
console.log('Szenario'.padEnd(34), 'Heimsieg %   95-%-Bereich   Verl. %  Tore  Heim:Gast  10+ %  ÜZ %');
for (const s of scen) {
  const m = LAB.seriesSummary(LAB.matchSeries({ worldSeed: 2026, home, away, games, params: s.params }));
  console.log(s.name.padEnd(34), m.homeWinPct.toFixed(1).padStart(9), `   ${m.homeWinLo.toFixed(1)}–${m.homeWinHi.toFixed(1)}`.padEnd(15), m.otPct.toFixed(1).padStart(7), m.goals.toFixed(2).padStart(6), `${m.goalsHome.toFixed(2)}:${m.goalsAway.toFixed(2)}`.padStart(10), m.ge10Pct.toFixed(1).padStart(6), m.ppPct.toFixed(1).padStart(5));
}
