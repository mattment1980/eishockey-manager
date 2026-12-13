/**
 * Diagnose der Feldspieler-Note gegen die Erwartung (P-22 T-8, Befund A-1): jede gegen jede je Liga in Labor-Mannschaften
 * (Saisonstart und nach N Spieltagen), mittlere Note je Liga und Stärke-Drittel, zerlegt in Punkte, xG, Plus/Minus, Sieg.
 * Ziel: Summe je Liga und Drittel −0,05 … +0,05.
 *
 *   pnpm tsx scripts/p22-diagnose-form.ts [--welten 2026,2027,2028,2029] [--tage 0,26] [--csv datei.csv]
 *
 * `--csv` schreibt zusätzlich jede Feldspieler-Partie als Zeile (zum Einstellen der Grundwerte).
 */
import { writeFileSync } from 'node:fs';
import { CONFIG, expectedGame, lineupDefense, offenseRating, overall, simulateMatch, teamStrength, winExpectation } from '@ehm/core';
import type { Player } from '@ehm/schema';
import { allLeagueTeams } from '@ehm/sim';

const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const seeds = arg('--welten', '2026,2027,2028,2029').split(',').map(Number);
const days = arg('--tage', '0,26').split(',').map(Number);
const csv = arg('--csv', '');
const E = CONFIG.FORM_EXP;
const clamp = (x: number) => Math.max(-2, Math.min(2, x));

type Acc = { n: number; pts: number; xg: number; pm: number; win: number; pim: number; note: number };
const acc: Record<string, Acc> = {};
const lines: string[] = ['tag,liga,drittel,d,toi,q0,oppdef,gap,teamstr,ovr,pts,xg,pm,won,pim'];

for (const day of days) for (const seed of seeds) {
  for (const lg of allLeagueTeams(seed, day)) {
    const info = lg.teams.map((t) => {
      const byId = new Map<string, Player>(t.input.players.map((p) => [p.id, p as Player]));
      const plan = t.input.plan;
      const skaters = [...plan.forwardLines.flat(), ...plan.defensePairs.flat()].map((id) => byId.get(id)!).filter(Boolean);
      return { t, byId, str: teamStrength(plan, byId) / 10, def: lineupDefense(skaters) };
    });
    const order = [...info].sort((a, b) => a.str - b.str);
    const third = new Map(order.map((x, i) => [x, Math.min(2, Math.floor((i * 3) / order.length))]));
    for (let i = 0; i < info.length; i++) for (let j = i + 1; j < info.length; j++) {
      const [h, a] = (i + j) % 2 ? [info[i], info[j]] : [info[j], info[i]];
      const r = simulateMatch({ home: h.t.input, away: a.t.input, seed: `diag-${seed}-${day}-${i}-${j}`, phase: 'regular', format: lg.format });
      const side = [h, a];
      for (const s of r.playerStats) {
        const own = side[s.team], opp = side[1 - s.team];
        const p = own.byId.get(s.playerId);
        if (!p || p.position === 'G' || s.toi <= 0) continue;
        const gap = own.str - opp.str, won = r.score[s.team] > r.score[1 - s.team];
        const e = expectedGame(p, s.toi / 60, gap, own.str, opp.def);
        const pts = E.W_PTS * (s.goals + s.assists - e.points), xg = E.W_XG * (s.xg - e.xg), pm = E.W_PM * (s.plusMinus - e.plusMinus);
        const win = E.W_WIN * ((won ? 1 : 0) - winExpectation(gap)), pim = s.pim >= E.PIM_FROM ? -E.PIM_HIT : 0;
        for (const key of [`${lg.level}|${third.get(own)}`, `${lg.level}|alle`]) {
          const x = (acc[key] ??= { n: 0, pts: 0, xg: 0, pm: 0, win: 0, pim: 0, note: 0 });
          x.n++; x.pts += pts; x.xg += xg; x.pm += pm; x.win += win; x.pim += pim; x.note += clamp(pts + xg + pm + win + pim);
        }
        if (csv) lines.push([day, lg.level, third.get(own), (p.position === 'LD' || p.position === 'RD') ? 1 : 0, (s.toi / 60).toFixed(3), (offenseRating(p) / 10).toFixed(3),
          opp.def.toFixed(3), gap.toFixed(3), own.str.toFixed(3), (overall(p) / 10).toFixed(3), s.goals + s.assists, s.xg.toFixed(4), s.plusMinus, won ? 1 : 0, s.pim].join(','));
      }
    }
  }
}
if (csv) writeFileSync(csv, lines.join('\n'));
const f = (x: number) => (x >= 0 ? '+' : '') + x.toFixed(3).replace('.', ',');
const name = (k: string) => { const [l, d] = k.split('|'); return `Liga ${l} ${d === 'alle' ? 'alle' : ['schwach', 'mittel', 'stark'][+d]}`; };
console.log(`Note je Feldspieler-Spiel (Welten ${seeds.join(', ')}, Spieltage ${days.join(', ')})`);
console.log('| Gruppe | Spiele | Note | Punkte | xG | Plus/Minus | Sieg | Strafen |');
console.log('|---|---|---|---|---|---|---|---|');
for (const k of Object.keys(acc).sort()) {
  const x = acc[k];
  console.log(`| ${name(k)} | ${x.n} | ${f(x.note / x.n)} | ${f(x.pts / x.n)} | ${f(x.xg / x.n)} | ${f(x.pm / x.n)} | ${f(x.win / x.n)} | ${f(x.pim / x.n)} |`);
}
