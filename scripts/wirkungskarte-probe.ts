/**
 * P-29 Gegenprobe der Wirkungskarte: gemessene Wirkung eines Spielwerts gegen die Vorhersage aus `docs/t14-daten/wirkungskarte.md`.
 *
 *   pnpm tsx scripts/wirkungskarte-probe.ts <Gruppe F|D|G> <Wert> [Spiele je Stand=4000] [Startwert=1]
 *
 * Mannschaft A gegen ihr Spiegelbild (Heimrecht abwechselnd), A einmal mit +20 und einmal mit −20 auf dem Wert bei allen Spielern
 * der Gruppe, gleiche Startwerte je Spiel (gepaart). Wirkung = halbe Differenz der Tordifferenz je Spiel (wie die Karte: Tore bei +20),
 * dazu die Siegchance. Nur Labor.
 */
import { readFileSync } from 'node:fs';
import { simulateMatch, type TeamInput } from '@ehm/core';
import { generateWorld } from '@ehm/data';
import { mirrorTeam } from '@ehm/sim';
import { applyP3 } from './t12/p3mods.ts';

const [GRP, ATTR] = [process.argv[2] as 'F' | 'D' | 'G', process.argv[3]];
const N = Number(process.argv[4] ?? 4000);
const SEED = Number(process.argv[5] ?? 1);
const world = generateWorld(SEED);
const league = world.leagues[0];
const clubs = world.clubs.filter((c) => c.leagueId === league.id && c.matchplan).slice(0, 8);
const input = (id: string): TeamInput => {
  const c = world.clubs.find((x) => x.id === id)!;
  return { clubId: c.id, name: c.name, shortName: c.shortName, plan: c.matchplan!, players: world.players.filter((p) => p.contract?.clubId === c.id) };
};
const group = GRP === 'G' ? 'goalie' : GRP;

function run(add: number): { gd: number[]; win: number[] } {
  const gd: number[] = [], win: number[] = [];
  for (let i = 0; i < N; i++) {
    const base = input(clubs[i % clubs.length].id);
    const a = applyP3(base, { k: 'attr', group, attr: ATTR, add });
    const b = mirrorTeam(base);
    const home = i % 2 === 0;
    const r = simulateMatch({ home: home ? a : b, away: home ? b : a, seed: SEED * 1_000_000 + i, phase: 'regular', format: league.format });
    const d = home ? r.score[0] - r.score[1] : r.score[1] - r.score[0];
    gd.push(d); win.push(d > 0 ? 1 : 0);
  }
  return { gd, win };
}
const t0 = Date.now();
const up = run(20), dn = run(-20);
const diffs = up.gd.map((x, i) => (x - dn.gd[i]) / 2);
const mean = diffs.reduce((s, x) => s + x, 0) / N;
const sd = Math.sqrt(diffs.reduce((s, x) => s + (x - mean) ** 2, 0) / (N - 1));
const winEff = (up.win.reduce((s, x) => s + x, 0) - dn.win.reduce((s, x) => s + x, 0)) / 2 / N * 100;

const DE: Record<string, string> = { passing: 'Passen', puckHandling: 'Puckführung', defPositioning: 'Stellungsspiel (Abwehr)', shotBlocking: 'Schüsse blocken', reflexes: 'Reflexe', agility: 'Beweglichkeit', hockeyIQ: 'Spielintelligenz', shotAccuracy: 'Schussgenauigkeit', faceoffs: 'Bully', positioning: 'Stellungsspiel', reboundControl: 'Abpraller', bodyChecking: 'Körpercheck', skating: 'Schlittschuhlaufen' };
const sec = { F: 'Sturm', D: 'Abwehr', G: 'Torhüter' }[GRP];
const map = readFileSync('docs/t14-daten/wirkungskarte.md', 'utf8').split('## ' + sec)[1]?.split('## ')[0] ?? '';
const row = map.split('\n').find((l) => l.startsWith(`| ${DE[ATTR] ?? ATTR} |`));
const pred = row ? Number(row.split('|')[5]) : NaN;
console.log(`${sec} ${DE[ATTR] ?? ATTR}: gemessen ${mean.toFixed(3)} ± ${(1.96 * sd / Math.sqrt(N)).toFixed(3)} Tore je Spiel bei +20 · Karte ${pred.toFixed(3)} · Siegchance ${winEff >= 0 ? '+' : ''}${winEff.toFixed(1)} Punkte · ${2 * N} Spiele in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
