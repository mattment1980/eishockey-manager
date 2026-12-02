/**
 * Spielernoten prüfen (L-02): Welten erzeugen, Saison(s) durchspielen, Verteilung der Noten je Position und Liga,
 * Saisonschnitte und Zusammenhang mit der Spielerstärke ausgeben.
 * Je Liga wird ein Verein zum Manager-Verein, damit die Einzelnoten aller Ligen gespeichert werden.
 * Aufruf: npx tsx scripts/noten-check.ts [Welten=2] [Startwert=2026] [--json datei]
 * Zielverteilung (Projekt spielernoten.md): Schnitt ≈ 3,3 · 1,0–1,5 ≈ 3 % · 2,0–2,5 ≈ 20 % · 3,0–3,5 ≈ 45 % · 4,0–4,5 ≈ 25 % · 5,0–6,0 ≈ 7 %.
 */
import { writeFileSync } from 'node:fs';
import { generateWorld } from '@ehm/data';
import { playDays, overall, toDisplay, posGroup, GRADES, gradesOf } from '@ehm/core';
import type { World, Position } from '@ehm/schema';

const args = process.argv.slice(2);
const jsonAt = args.indexOf('--json');
const jsonFile = jsonAt >= 0 ? args[jsonAt + 1] : null;
const plain = args.filter((_, i) => jsonAt < 0 || (i !== jsonAt && i !== jsonAt + 1));
const worlds = Number(plain[0] ?? 2);
const seed0 = Number(plain[1] ?? 2026);

const BANDS = [
  { key: '1,0–1,5', from: 2, to: 3, target: 3 },
  { key: '2,0–2,5', from: 4, to: 5, target: 20 },
  { key: '3,0–3,5', from: 6, to: 7, target: 45 },
  { key: '4,0–4,5', from: 8, to: 9, target: 25 },
  { key: '5,0–6,0', from: 10, to: 12, target: 7 },
];

type Row = { g2: number; group: 'F' | 'D' | 'G'; league: string; pos: Position };
const rows: Row[] = [];
const seasonAvg: { avg: number; ovr: number; group: string; league: string; n: number }[] = [];
const samples: { what: string; g2: number }[] = [];

const t0 = Date.now();
for (let k = 0; k < worlds; k++) {
  let w: World = generateWorld(seed0 + k);
  // je Wettbewerb ein Manager-Verein → Einzelnoten überall gespeichert
  const humans = new Set(w.competitions.map((c) => c.fixtures[0]?.home).filter(Boolean));
  w = { ...w, clubs: w.clubs.map((c) => (humans.has(c.id) ? { ...c, controller: { type: 'human' as const } } : c)) };
  w = playDays(w, 400);
  const byId = new Map(w.players.map((p) => [p.id, p]));
  for (const comp of w.competitions) {
    const league = w.leagues.find((l) => l.id === comp.leagueId)?.name ?? comp.leagueId;
    for (const f of comp.fixtures) {
      if (!f.result?.grades) continue;
      for (const [id, g2] of gradesOf(f.result)) {
        const p = byId.get(id);
        if (!p) continue;
        rows.push({ g2, group: posGroup(p.position), league, pos: p.position });
      }
    }
    for (const [id, s] of Object.entries(comp.stats.regular)) {
      const p = byId.get(id);
      if (!p || !s.gn || s.gn < GRADES.MIN_GAMES_AVG * 3) continue;
      seasonAvg.push({ avg: s.gr! / s.gn / 2, ovr: toDisplay(overall(p)), group: posGroup(p.position), league, n: s.gn });
    }
    // Beispiele aus der Liga des ersten Manager-Vereins
    for (const f of comp.fixtures) {
      const r = f.result;
      if (!r?.grades || !r.goals) continue;
      const goalsBy = new Map<string, number>();
      for (const g of r.goals) goalsBy.set(g.p, (goalsBy.get(g.p) ?? 0) + 1);
      const gr = new Map(gradesOf(r).map(([id, g2]) => [id, g2]));
      for (const [id, n] of goalsBy) if (n >= 3 && gr.has(id)) samples.push({ what: 'Hattrick', g2: gr.get(id)! });
      for (const gk of r.gk ?? []) {
        const g2 = gr.get(gk.p);
        if (g2 === undefined) continue;
        if (gk.ga >= 6) samples.push({ what: 'Torhüter ≥ 6 Gegentore', g2 });
        if (gk.ga === 0 && gk.sa >= 20) samples.push({ what: 'Torhüter Shutout', g2 });
      }
    }
  }
  console.log(`Welt ${seed0 + k}: ${w.competitions.length} Wettbewerbe gespielt (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}

const fmt = (x: number) => x.toFixed(2).replace('.', ',');
const pct = (n: number, d: number) => (d ? (n / d) * 100 : 0);
function dist(list: Row[]) {
  const n = list.length;
  const mean = list.reduce((s, r) => s + r.g2, 0) / n / 2;
  const bands = BANDS.map((b) => pct(list.filter((r) => r.g2 >= b.from && r.g2 <= b.to).length, n));
  const steps = Array.from({ length: 11 }, (_, i) => pct(list.filter((r) => r.g2 === i + 2).length, n));
  return { n, mean, bands, steps };
}
const line = (label: string, d: ReturnType<typeof dist>) =>
  `${label.padEnd(24)} n=${String(d.n).padStart(6)}  Ø ${fmt(d.mean)}  ` + d.bands.map((v) => v.toFixed(1).padStart(5) + ' %').join(' ');

console.log(`\nEinzelnoten (${rows.length})    ${''.padEnd(16)}` + BANDS.map((b) => b.key.padStart(8)).join(''));
console.log(`${'Ziel'.padEnd(24)} ${''.padEnd(8)}  Ø 3,30  ` + BANDS.map((b) => String(b.target).padStart(5) + ' %').join(' '));
const all = dist(rows);
console.log(line('alle', all));
for (const g of ['F', 'D', 'G'] as const) console.log(line({ F: 'Stürmer', D: 'Verteidiger', G: 'Torhüter' }[g], dist(rows.filter((r) => r.group === g))));
for (const l of [...new Set(rows.map((r) => r.league))]) console.log(line(l, dist(rows.filter((r) => r.league === l))));
console.log('\nhalbe Schritte (alle): ' + all.steps.map((v, i) => `${fmt((i + 2) / 2).slice(0, 3)}: ${v.toFixed(1)} %`).join(' · '));

// Saisonschnitte und Spielerstärke
console.log(`\nSaisonschnitt (ab ${GRADES.MIN_GAMES_AVG * 3} benoteten Spielen, Hauptrunde): ${seasonAvg.length} Spieler`);
const sorted = [...seasonAvg].sort((a, b) => a.avg - b.avg);
const q = (p: number) => sorted[Math.floor(p * (sorted.length - 1))]?.avg ?? 0;
console.log(`  Spanne ${fmt(sorted[0]?.avg ?? 0)} – ${fmt(sorted.at(-1)?.avg ?? 0)} · 10 % ${fmt(q(0.1))} · Median ${fmt(q(0.5))} · 90 % ${fmt(q(0.9))}`);
function corr(xs: number[], ys: number[]) {
  const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
  return sxy / Math.sqrt(sxx * syy);
}
for (const g of ['F', 'D', 'G']) {
  for (const l of [...new Set(seasonAvg.map((r) => r.league))]) {
    const s = seasonAvg.filter((r) => r.group === g && r.league === l);
    if (s.length < 10) continue;
    // Stärke-Viertel innerhalb Liga und Position
    const byOvr = [...s].sort((a, b) => a.ovr - b.ovr);
    const quart = [0, 1, 2, 3].map((i) => byOvr.slice(Math.floor((i * byOvr.length) / 4), Math.floor(((i + 1) * byOvr.length) / 4)));
    const m = quart.map((qq) => qq.reduce((a, b) => a + b.avg, 0) / qq.length);
    console.log(`  ${g} ${l.padEnd(22)} r(Stärke, Note) = ${corr(s.map((r) => r.ovr), s.map((r) => r.avg)).toFixed(2).padStart(5)} · Ø Note nach Stärke-Viertel (schwach → stark): ${m.map(fmt).join(' / ')}`);
  }
}

console.log('\nBeispiele:');
for (const what of [...new Set(samples.map((s) => s.what))]) {
  const s = samples.filter((x) => x.what === what);
  const d = dist(s.map((x) => ({ g2: x.g2, group: 'F' as const, league: '', pos: 'C' as Position })));
  console.log(`  ${what.padEnd(24)} n=${String(s.length).padStart(4)} · Ø ${fmt(d.mean)} · beste ${fmt(Math.min(...s.map((x) => x.g2)) / 2)} · schlechteste ${fmt(Math.max(...s.map((x) => x.g2)) / 2)}`);
}
console.log(`\nRechenzeit ${((Date.now() - t0) / 1000).toFixed(0)} s`);

if (jsonFile) {
  const out = {
    target: BANDS.map((b) => ({ band: b.key, pct: b.target })),
    all, groups: Object.fromEntries((['F', 'D', 'G'] as const).map((g) => [g, dist(rows.filter((r) => r.group === g))])),
    leagues: Object.fromEntries([...new Set(rows.map((r) => r.league))].map((l) => [l, dist(rows.filter((r) => r.league === l))])),
    seasonAvg: seasonAvg.map((r) => ({ ...r, avg: Math.round(r.avg * 100) / 100 })),
  };
  writeFileSync(jsonFile, JSON.stringify(out));
}
