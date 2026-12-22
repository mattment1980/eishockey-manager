/**
 * T-14 S3 Punkt 5: eine Saison eines Vereins Spiel für Spiel – Nenn- und Tagesstärke, Gegner, Torwart, Ausfälle, Kader, Gehalt, Ruhe; dazu Zu- und
 * Abgänge und die Aufgestellten. Nur lesen, Spiel unverändert.
 *   pnpm tsx scripts/t14/verein-saison.ts <startwert> <verein> <saison> [variante…]
 */
import type { World } from '@ehm/schema';
import { calmOf, clubOf, dayStrength, CONFIG, fixturesOfClub, overall, payrollOf, playerIndex, simulateMatch, squadOf, teamStrength } from '@ehm/core';
import { LAB } from '@ehm/data';

const [seedS, id, seasonS, ...variants] = process.argv.slice(2);
const seed = Number(seedS), target = Number(seasonS);
const undo = LAB.applyParams(Object.assign({}, ...variants.map((v) => LAB.VARIANTEN[v].params)));
const d1 = (x: number) => (x / 10).toFixed(1);
let last: World | null = null, before = new Map<string, string>(), start = -1;
const line = (p: { firstName: string; lastName: string; position: string }, ov: number) => `${p.position} ${p.lastName} ${d1(ov)}`;
const play = (input: Parameters<typeof simulateMatch>[0], ctx: { world: World }) => {
  const w = ctx.world;
  if (start < 0) start = w.season;
  const res = simulateMatch(input);
  const c = clubOf(w, id);
  if (!c || w.season < target - 1 || w.season > target) return res;
  const squad = squadOf(w, id), now = new Map(squad.map((p) => [p.id, line(p, overall(p))]));
  if (before.size) {
    const out = [...before].filter(([k]) => !now.has(k)).map(([k, v]) => { const p = w.players.find((x) => x.id === k); return `${v} → ${p?.contract?.clubId ?? 'ohne Verein'}`; });
    const inn = [...now].filter(([k]) => !before.has(k)).map(([, v]) => v);
    if ((out.length || inn.length) && (input.home.clubId === id || input.away.clubId === id)) console.log(`${w.date} S${w.season} AB: ${out.join(', ') || '–'} | ZU: ${inn.join(', ') || '–'}`);
  }
  if (input.home.clubId !== id && input.away.clubId !== id) return res;
  before = now;
  const by = playerIndex(w), home = input.home.clubId === id, opp = clubOf(w, home ? input.away.clubId : input.home.clubId)!, plan = c.matchplan!;
  const ids = [...plan.forwardLines.flat(), ...plan.defensePairs.flat()].filter(Boolean) as string[];
  const g = by.get(plan.goalies[0]!), own = teamStrength(plan, by), oth = teamStrength(opp.matchplan!, by), pw = 1 / (1 + Math.exp(-(own - oth + (home ? 3 : -3)) / CONFIG.EVT.EXPECT_SCALE)), pay = payrollOf(w, id);
  const mor = ids.reduce((t, x) => t + (by.get(x)?.condition.morale ?? 0), 0) / ids.length, form = ids.reduce((t, x) => t + (by.get(x)?.condition.form ?? 0), 0) / ids.length;
  console.log(`${w.date} ${home ? 'H' : 'A'} ${opp.shortName.padEnd(4)} ${res.score[home ? 0 : 1]}:${res.score[home ? 1 : 0]}${res.decidedIn === 'REG' ? '' : ' nV'} | Chance ${(100 * pw).toFixed(0)} % | Nenn ${d1(teamStrength(plan, by))} Tag ${d1(dayStrength(plan, by))} Gegner ${d1(teamStrength(opp.matchplan!, by))}/${d1(dayStrength(opp.matchplan!, by))} | Tor ${g ? line(g, overall(g)) + ` Form ${g.condition.form.toFixed(0)}` : 'LEER'} | Feld ${ids.length} Kader ${squad.length} verletzt ${squad.filter((p) => p.injury).length} gesperrt ${squad.filter((p) => p.suspended).length} | Moral ${mor.toFixed(0)} Form ${form.toFixed(0)} | Ruhe ${calmOf(w, id).toFixed(0)} | Gehalt ${(pay.players / 1e6).toFixed(1)} Rahmen ${(c.finances.salaryBudget / 1e6).toFixed(1)}`);
  if (!last || last.season !== w.season || fixturesOfClub(w, id).filter((f) => f.result).length % 15 === 0) console.log(`   Kader: ${[...squad].sort((a, b) => overall(b) - overall(a)).map((p) => `${line(p, overall(p))}${p.injury ? '✚' : ''}${ids.includes(p.id) || plan.goalies[0] === p.id ? '' : '°'} ${Math.round((p.contract?.salary ?? 0) / 1000)}T`).join(', ')}`);
  last = w;
  return res;
};
LAB.simulateLab(seed, target - 2026 + 1, (_r, d, sec) => console.error(`Saison ${d} fertig (${sec.toFixed(0)} s)`), { t10: false, play });
undo();
