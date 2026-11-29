/**
 * Ligensystem prüfen: Welt erzeugen, Saisons durchspielen (inkl. Sommerpause und Auf-/Abstieg),
 * je Liga Stärke, Meister, Absteiger, Rechenzeit und Spielstandgröße ausgeben.
 * Aufruf: npx tsx scripts/league-check.ts [Saisons=1] [Startwert=2026]
 */
import { generateWorld, advanceOffseason, offseasonPhase } from '@ehm/data';
import { playDays, teamStrength, leaguesByLevel, toDisplay, overall } from '@ehm/core';
import type { World } from '@ehm/schema';

const seasons = Number(process.argv[2] ?? 1);
const seed = Number(process.argv[3] ?? 2026);
let t0 = Date.now();
let w: World = generateWorld(seed);
console.log(`Welt: ${w.clubs.length} Vereine, ${w.players.length} Spieler, ${(JSON.stringify(w).length / 1e6).toFixed(1)} MB, ${Date.now() - t0} ms`);
const strength = (w: World, leagueId: string) => {
  const byId = new Map(w.players.map((p) => [p.id, p]));
  const cs = w.clubs.filter((c) => c.leagueId === leagueId && c.matchplan);
  const v = cs.map((c) => teamStrength(c.matchplan!, byId) / 10);
  return v.length ? `${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)} (${Math.min(...v).toFixed(1)}–${Math.max(...v).toFixed(1)})` : '–';
};
const avgPlayer = (w: World, leagueId: string) => {
  const ids = new Set(w.clubs.filter((c) => c.leagueId === leagueId).map((c) => c.id));
  const ps = w.players.filter((p) => p.contract && ids.has(p.contract.clubId));
  return ps.length ? (ps.reduce((s, p) => s + toDisplay(overall(p)), 0) / ps.length).toFixed(1) : '–';
};
for (let s = 0; s < seasons; s++) {
  for (const l of leaguesByLevel(w)) console.log(`  ${l.name.padEnd(22)} ${String(w.clubs.filter((c) => c.leagueId === l.id).length).padStart(2)} Vereine · Stärke ${strength(w, l.id)} · Ø Spieler ${avgPlayer(w, l.id)}`);
  t0 = Date.now();
  w = playDays(w, 400);
  const tSeason = Date.now() - t0;
  const days = Math.max(...w.competitions.map((c) => c.day));
  console.log(`Saison ${w.season}: ${days} Spieltage in ${tSeason} ms (${(tSeason / days).toFixed(0)} ms je Spieltag)`);
  for (const c of w.competitions) {
    const name = (id: string | null) => (id ? w.clubs.find((x) => x.id === id)?.name ?? id : '–');
    console.log(`  ${w.leagues.find((l) => l.id === c.leagueId)!.name}: Meister ${name(c.champion)} · Absteiger ${c.down.map(name).join(', ') || '–'} · Serien ${c.series.length}`);
  }
  t0 = Date.now();
  while (offseasonPhase(w) !== null) w = advanceOffseason(w);
  console.log(`Spieler ${w.players.length} (vereinslos ${w.players.filter((p) => !p.contract).length}), Staff ${w.staff.length}, Archiv ${w.archive.length}, News ${w.market.news.length}`);
  console.log(`Sommerpause ${Date.now() - t0} ms · neue Saison ${w.season} · Spielstand ${(JSON.stringify(w).length / 1e6).toFixed(1)} MB · Vereine gesamt ${w.clubs.length}`);
}
