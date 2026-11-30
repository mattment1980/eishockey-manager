/**
 * Playoff-Einnahmen je Liga (W-07): Heimspiele nach der Hauptrunde, netto je Spiel gegenüber der Hauptrunde, geplant gegenüber tatsächlich, Ergebnis nach Playoff-Heimspielen.
 *   npx tsx scripts/playoff-check.ts [Saisons=3]
 */
import { generateWorld, advanceOffseason, offseasonPhase } from '@ehm/data';
import { playDays, levelOfClub, expectedIncome, compOf, arenaPerGame } from '@ehm/core';
const N = Number(process.argv[2] ?? 3);
let w = generateWorld(2026);
type Row = { poGross: number; regGross: number; lv: number; club: string; goal: string; poHome: number; regHome: number; poNet: number; regNet: number; plan: number; res: number; inc: number; deepest: string };
const all: Row[] = [];
for (let s = 0; s < N; s++) {
  w = playDays(w, 1000);
  for (const c of w.clubs.filter((c) => c.matchplan && compOf(w, c.id))) {
    const comp = compOf(w, c.id)!;
    const home = comp.fixtures.filter((f) => f.home === c.id && f.result);
    const rep = new Map(c.stadium.games.map((g) => [g.fixtureId, g]));
    const net = (fid: string) => { const g = rep.get(fid); if (!g) return 0; return g.tickets + g.catering - g.costs - arenaPerGame(w, c); };
    const gross = (fid: string) => { const g = rep.get(fid); return g ? g.tickets + g.catering : 0; };
    const po = home.filter((f) => f.stage !== 'regular'), reg = home.filter((f) => f.stage === 'regular');
    let inc = 0, exp = 0;
    for (const m of c.finances.ledger) for (const v of Object.values(m.items)) { if (v > 0) inc += v; else exp -= v; }
    const ser = comp.series.filter((x) => x.high === c.id || x.low === c.id).sort((a, b) => b.roundNo - a.roundNo)[0];
    all.push({ poGross: home.filter((f) => f.stage !== 'regular').reduce((t, f) => t + gross(f.id), 0), regGross: home.filter((f) => f.stage === 'regular').reduce((t, f) => t + gross(f.id), 0), lv: levelOfClub(w, c.id), club: c.name, goal: c.seasonGoal ?? '-', poHome: po.length, regHome: reg.length,
      poNet: po.reduce((t, f) => t + net(f.id), 0), regNet: reg.reduce((t, f) => t + net(f.id), 0), plan: expectedIncome(w, c).playoffs, res: inc - exp, inc, deepest: ser ? `${ser.stage}:${ser.roundName}` : '-' });
  }
  while (offseasonPhase(w) !== null) w = advanceOffseason(w);
}
const k = (x: number) => `${Math.round(x / 1000)}k`;
for (const lv of [1, 2, 3]) {
  const rs = all.filter((r) => r.lv === lv);
  const avg = (f: (r: Row) => number, list = rs) => list.reduce((t, r) => t + f(r), 0) / Math.max(1, list.length);
  const perPo = rs.filter((r) => r.poHome).reduce((t, r) => t + r.poNet, 0) / Math.max(1, rs.reduce((t, r) => t + r.poHome, 0));
  const perReg = rs.reduce((t, r) => t + r.regNet, 0) / rs.reduce((t, r) => t + r.regHome, 0);
  const gPo = rs.reduce((t, r) => t + r.poGross, 0) / Math.max(1, rs.reduce((t, r) => t + r.poHome, 0)), gReg = rs.reduce((t, r) => t + r.regGross, 0) / rs.reduce((t, r) => t + r.regHome, 0);
  console.log(`L${lv}: Umsatz je Heimspiel (Tickets+Catering) Hauptrunde ${k(gReg)}, Postseason ${k(gPo)} = ${(gPo / gReg).toFixed(2)}× · netto ${(perPo / perReg).toFixed(2)}×`);
  console.log(`L${lv}: n=${rs.length} | Postseason-Heimspiele Ø ${avg((r) => r.poHome).toFixed(1)} (max ${Math.max(...rs.map((r) => r.poHome))}) | netto je Heimspiel: Hauptrunde ${k(perReg)}, Postseason ${k(perPo)} | Postseason netto Ø ${k(avg((r) => r.poNet))} vs. geplant Ø ${k(avg((r) => r.plan))} | Ergebnis Ø ${k(avg((r) => r.res))} (${((avg((r) => r.res) / avg((r) => r.inc)) * 100).toFixed(1)} %)`);
  const buckets: Record<string, Row[]> = {};
  for (const r of rs) { const b = r.poHome === 0 ? '0' : r.poHome <= 3 ? '1-3' : r.poHome <= 6 ? '4-6' : r.poHome <= 9 ? '7-9' : '10+'; (buckets[b] ??= []).push(r); }
  for (const b of ['0', '1-3', '4-6', '7-9', '10+']) if (buckets[b]) console.log(`   ${b.padEnd(4)} PO-Heimspiele: ${String(buckets[b].length).padStart(3)} Vereine · Ergebnis Ø ${k(avg((r) => r.res, buckets[b]))} · PO netto Ø ${k(avg((r) => r.poNet, buckets[b]))} · geplant Ø ${k(avg((r) => r.plan, buckets[b]))}`);
}
