/**
 * T-12 Phase 1: Diagnose der Buchhaltungs-Befunde mit Ereignisliste (Bestätigungslauf mit neuen Welten und Startwerten).
 *   npx tsx scripts/t12/diagnose.ts <mannschaften.json.gz> [Spiele je Liga] [Salz]
 * Misst: (a) Schüsse aufs Tor gegen eine Mannschaft, deren Torhüter draußen ist (gehalten / Tor), (b) Spielsekunde am Ende der
 * regulären Spielzeit gegen 60:00, (c) Torhüter-Schüsse gegen Mannschaftsschüsse, (d) Tore ohne eigenen Schuss des Torschützen.
 */
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { simulateMatch, type MatchInput } from '@ehm/core';
import type { LabLeague } from '@ehm/sim';

const [file, nArg, salt = 'diag'] = process.argv.slice(2);
const N = Number(nArg ?? 800);
const lgs = JSON.parse(gunzipSync(readFileSync(file)).toString()) as LabLeague[];
const c = { games: 0, pulledSides: 0, pulledSec: 0, savedEmpty: 0, goalsWhilePulled: 0, drift: [] as number[], saSides: 0, saDiff: 0, goalNoShot: 0, goalNoShotEN: 0, goals: 0 };
for (const L of lgs) for (let g = 0; g < N; g++) {
  const h = L.teams[g % L.teams.length], a = L.teams[(g * 7 + 3) % L.teams.length];
  if (h.leagueId !== a.leagueId || h === a) continue;
  const input: MatchInput = { home: h.input, away: a.input, seed: `${salt}:${L.level}:${g}`, phase: g % 3 ? 'regular' : 'playoff', format: L.format, keepEvents: true, homeEdge: h.homeEdge };
  const r = simulateMatch(input);
  c.games++;
  const end3 = r.events.find((e) => e.type === 'periodEnd' && e.period === 3);
  if (end3) c.drift.push(end3.t - 3600);
  for (const side of [0, 1] as const) {
    const win: [number, number][] = [];
    let start = -1;
    for (const s of r.scenes ?? []) {
      if (s.side !== side) continue;
      if (s.kind === 'torhueter_raus') start = s.t;
      if (s.kind === 'torhueter_zurueck' && start >= 0) { win.push([start, s.t]); start = -1; }
    }
    if (start >= 0) win.push([start, Infinity]);
    if (win.length) {
      c.pulledSides++;
      c.pulledSec += win.reduce((x, [s, e]) => x + Math.min(e, end3?.t ?? 3600) - s, 0);
      const inW = (t: number) => win.some(([s, e]) => t >= s && t <= e);
      for (const e of r.events) if (e.team === 1 - side && inW(e.t)) { if (e.type === 'shot' && e.result === 'saved') c.savedEmpty++; if (e.type === 'goal') c.goalsWhilePulled++; }
    }
    const t = side === 0 ? input.home : input.away;
    const gks = new Set(t.players.filter((p) => p.position === 'G').map((p) => p.id));
    const sa = r.playerStats.filter((p) => p.team === side && gks.has(p.playerId)).reduce((x, p) => x + p.shotsAgainst, 0);
    const savedEv = r.events.filter((e) => e.team === 1 - side && e.type === 'shot' && e.result === 'saved').length;
    const goalsEv = r.events.filter((e) => e.team === 1 - side && e.type === 'goal').length - r.emptyNetGoals[1 - side];
    c.saSides++; if (sa !== savedEv + goalsEv) c.saDiff++;
    for (const p of r.playerStats.filter((x) => x.team === side)) { c.goals += p.goals; if (p.goals > p.shotsOnGoal) c.goalNoShot += p.goals - p.shotsOnGoal; }
  }
}
const d = [...c.drift].sort((x, y) => x - y);
const q = (p: number) => d[Math.min(d.length - 1, Math.floor(p * d.length))];
console.log(JSON.stringify({
  datei: file, salz: salt, spiele: c.games,
  torhueterRaus: { seiten: c.pulledSides, sekundenJeMal: Math.round(c.pulledSec / c.pulledSides), gehalteneSchuesseAufsLeereTor: c.savedEmpty, toreWaehrendDraussen: c.goalsWhilePulled, gehaltenJeMal: +(c.savedEmpty / c.pulledSides).toFixed(2), anteilGehaltenAnSchuessenAufsTor: +(c.savedEmpty / (c.savedEmpty + c.goalsWhilePulled)).toFixed(3) },
  spielsekundeEnde60: { median: q(0.5), p90: q(0.9), max: d.at(-1), anteilUeber0: +(d.filter((x) => x > 0).length / d.length).toFixed(3) },
  torhueterSchuesse: { seitenMitAbweichung: c.saDiff, seiten: c.saSides },
  toreOhneEigenenSchuss: { tore: c.goalNoShot, alleTore: c.goals },
}, null, 1));
