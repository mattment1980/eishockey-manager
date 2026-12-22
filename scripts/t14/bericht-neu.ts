/**
 * Berichte eines Welt-Laufs aus den Rohdaten neu erzeugen – ohne zu rechnen (z. B. nach neuen Zielzeilen oder mit einem anderen Stand als Basis).
 *   npx tsx scripts/t14/bericht-neu.ts <ergebnis.json> <Zielordner> [Stand]
 * Stand: Schlüssel der Variante, die geprüft wird (Vorgabe: letzte Variante, sonst die Basis). Schreibt ziele.md, schicht3.md, schicht4.md, t10.md, p25.md.
 * Rohdaten vor dem Messfühler `liga` (z. B. t14-l4) werden aus vorhandenen Feldern nachgebildet: Staffel der Liga 3 aus der Stadt,
 * Serien aus den Spielen der Nachsaison, Saisonziel aus erreichter Runde und Platz. Leer bleiben Lizenzgründe und Strafen der Halle;
 * Niederlagenserien schließen dort die Playoffs ein.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LAB, CLUBS_L1, CLUBS_L3N, CLUBS_L3S, NEWCOMER_CITIES, REGION_L2 } from '@ehm/data';

const [file, out, wanted] = process.argv.slice(2);
const d = JSON.parse(readFileSync(file, 'utf8'));
const stands = [{ key: 'Basis', runs: d.basis.laeufe }, ...d.varianten.map((v: { key: string; laeufe: unknown }) => ({ key: v.key, runs: v.laeufe }))];
const main = wanted ? stands.find((s) => s.key === wanted) : stands.at(-1);
if (!main) throw new Error(`Stand ${wanted} fehlt; vorhanden: ${stands.map((s) => s.key).join(', ')}`);
const NORTH = new Set([...[...CLUBS_L1, ...CLUBS_L3N, ...CLUBS_L3S].filter((c) => c.region === 'north').map((c) => `c-${c.shortName.toLowerCase()}`), ...Object.entries(REGION_L2).filter(([, r]) => r === 'north').map(([k]) => `c-${k.toLowerCase()}`)]);
const TEMPLATE = new Set([...[...CLUBS_L1, ...CLUBS_L3N, ...CLUBS_L3S].map((c) => `c-${c.shortName.toLowerCase()}`), ...Object.keys(REGION_L2).map((k) => `c-${k.toLowerCase()}`)]);
const GOAL: Record<string, number> = { title: 4, semifinal: 3, quarterfinal: 2, prePlayoffs: 1, survival: 0 };
type OldClub = LAB.Cl & { lead?: { goal?: string } | null };
let rebuilt = false;
for (const r of main.runs as LAB.Run[]) for (const s of r.data) for (const l of s.leagues) {
  if (l.liga) continue;
  rebuilt = true;
  const cs = (s.clubs as OldClub[]).filter((c) => c.lv === l.lv).sort((x, y) => x.rank - y.rank);
  const north = (id: string) => (TEMPLATE.has(id) ? NORTH.has(id) : NEWCOMER_CITIES.north.some(([city]) => (r.names[id] ?? '').startsWith(`${city} `)));
  const byLid = new Map<string, OldClub[]>();
  for (const c of cs) { c.lid = l.lv === 3 ? (north(c.id) ? 'N' : 'S') : `L${l.lv}`; const g = byLid.get(c.lid) ?? []; g.push(c); c.place = g.length; byLid.set(c.lid, g); }
  if (l.lv === 3 && (byLid.get('N')?.length !== 12 || byLid.get('S')?.length !== 14)) throw new Error(`Staffeln der Saison ${s.season} (Welt ${r.seed}) nicht erkannt: ${byLid.get('N')?.length} / ${byLid.get('S')?.length}`);
  const of = new Map(cs.map((c) => [c.id, c]));
  // Serien: je Paarung zählt, wer mehr Spiele gewann (Spiel: Heim, Gast, …, Sieg Heim 1/−1)
  const wins = new Map<string, [OldClub, OldClub, number, number]>();
  for (const g of l.state?.po ?? []) {
    const [a, b] = [of.get(g[0]), of.get(g[1])].sort((x, y) => x!.place! - y!.place! || x!.id.localeCompare(y!.id));
    if (!a || !b || !g[6]) continue;
    const x = wins.get(`${a.id}|${b.id}`) ?? [a, b, 0, 0];
    x[(g[6] > 0) === (g[0] === a.id) ? 2 : 3]++; wins.set(`${a.id}|${b.id}`, x);
  }
  const stage = (a: OldClub, b: OldClub): LAB.SeriesLg[0] => (a.place! >= 11 ? 'playdowns' : a.lid === b.lid && a.place! >= 7 && a.place! + b.place! === 17 ? 'prePlayoffs' : 'playoffs');
  const all = [...wins.values()];
  const champ = cs.find((c) => c.champion);
  const finale = all.filter(([a, b]) => a === champ || b === champ).at(-1);
  for (const c of cs) {
    const rounds = all.filter(([a, b]) => (a === c || b === c) && stage(a, b) === 'playoffs').length;
    c.post = c === champ ? 3 : finale?.includes(c) ? 2 : rounds ? 1 : 0;
    // Stufen wie die Saisonbilanz (`board.ts`): 5 Meister, 4 Finale … 1 Pre-Playoffs/Achtelfinale, 0 Klassenerhalt, −1 Abstieg
    const level = c === champ ? 5 : rounds ? Math.max(1, rounds + (l.lv === 3 ? 0 : 1)) : (s.levelAfter[c.id] ?? 4) > l.lv ? -1 : c.place! <= 10 ? 1 : 0;
    if (c.lead?.goal) c.goalOk = level >= GOAL[c.lead.goal];
  }
  l.liga = {
    groups: [...byLid].map(([id, g]) => {
      // nur die drei längsten Serien der Ebene sind gespeichert; ohne Eintrag gilt die kürzeste davon als Obergrenze
      const t = l.streak?.top.find(([c]) => of.get(c)?.lid === id) ?? ['', l.streak?.top.at(-1)?.[1] ?? 0];
      return { id, top: g[0].ppg, bottom: g[g.length - 1].ppg, first: g[0].id, last: g[g.length - 1].id, streak: t[1] as number, streakClub: t[0] as string };
    }),
    series: all.filter(([a, b]) => a.place !== b.place).map(([a, b, wa, wb]): LAB.SeriesLg => [stage(a, b), a.place!, b.place!, wb > wa ? 1 : 0]),
    champFirst: champ?.place === 1, champUp: l.lv === 1 || !champ ? null : s.levelAfter[champ.id] === l.lv - 1, noneUp: false, denied: [], venueFine: NaN,
  };
}
mkdirSync(out, { recursive: true });
const head = `Aus den Rohdaten von \`${d.name}\` (Code ${d.codeStand}, ${d.seeds.length} Welten × ${d.saisons} Saisons) neu erzeugt, kein neuer Lauf. Stand: \`${main.key}\`.\n\n`;
const ziele = LAB.stufe1(main.runs).ziele;
const f = (v: unknown) => (typeof v === 'number' ? v.toFixed(2).replace('.', ',') : v ?? '–');
writeFileSync(join(out, 'ziele.md'), `# Zielzeilen\n\n${head}| Bereich | Kennzahl | Liga | Wert | Ziel | Ampel |\n|---|---|---|---|---|---|\n${ziele.slice(1).map((r) => `| ${r[0]} | ${r[1]} | ${r[3]} | ${f(r[4])} | ${r[5]} | ${r[6]} |`).join('\n')}\n`);
writeFileSync(join(out, 'schicht3.md'), head + LAB.stateReport([{ key: main.key, runs: main.runs }])!.md);
const liga = LAB.leagueReport([{ key: main.key, runs: main.runs }]);
if (liga) writeFileSync(join(out, 'schicht4.md'), head + (rebuilt ? '**Aus älteren Rohdaten nachgebildet:** verweigerte Lizenzen (Zahl, Gründe, „niemand“) und Strafen der Halle sind nicht gemessen – 0 heißt dort „unbekannt“. Niederlagenserien einschließlich Playoffs.\n\n' : '') + liga.md);
writeFileSync(join(out, 't10.md'), head + LAB.t10Report(main.runs, []).md);
const p25 = LAB.loadReport([{ key: main.key, runs: main.runs }]);
if (p25) writeFileSync(join(out, 'p25.md'), head + p25.md);
