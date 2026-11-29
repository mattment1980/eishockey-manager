import { generateWorld, advanceOffseason, offseasonPhase } from '@ehm/data';
// Wirtschaftsprüfung: npx tsx scripts/econ-check.ts [Saisons] [Startwert] [v]  – Auslastung, Heimvorteil, Erlöse je Kategorie, Fanbasis
import { playDays, levelOfClub, payrollOf } from '@ehm/core';
const seasons = Number(process.argv[2] ?? 2);
let w = generateWorld(Number(process.argv[3] ?? 2026));
for (let s = 0; s < seasons; s++) {
  w = playDays(w, 1000);
  for (const lv of [1, 2, 3]) {
  const ids = new Set(w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv).map((c) => c.id));
  console.log(`Stufe ${lv}:`);
  const reg = w.competitions.flatMap((c) => c.fixtures).filter((f) => f.result && ids.has(f.home));
  const hw = reg.filter((f) => f.result!.score[0] > f.result!.score[1]).length / reg.length;
  const cats = ['tickets', 'playoffs', 'catering', 'merch', 'matchday', 'sponsors', 'media'];
  const tot: Record<string, number> = {};
  let fillSum = 0, n = 0, res = 0;
  const lines: string[] = [];
  for (const c of w.clubs.filter((x) => ids.has(x.id))) {
    const sum = (k: string) => c.finances.ledger.reduce((t, m) => t + (m.items[k] ?? 0), 0);
    for (const k of cats) tot[k] = (tot[k] ?? 0) + sum(k);
    const att = c.finances.attendance;
    const fill = att.reduce((a, b) => a + b, 0) / att.length / c.arena.capacity;
    fillSum += fill; n++;
    const all = c.finances.ledger.reduce((t, m) => t + Object.values(m.items).reduce((a, b) => a + b, 0), 0);
    res += all;
    lines.push(`${c.shortName} fb ${c.fanBase} fill ${(fill * 100).toFixed(0)}% erg ${(all / 1e3).toFixed(0)}k tickets ${(sum('tickets') / 1e3).toFixed(0)}k cat ${(sum('catering') / 1e3).toFixed(0)}k merch ${(sum('merch') / 1e3).toFixed(0)}k md ${(sum('matchday') / 1e3).toFixed(0)}k`);
  }
  const reps = w.clubs.filter((c) => ids.has(c.id)).flatMap((c) => c.stadium.games);
  const edge = reps.reduce((t, g) => t + g.homeEdge, 0) / reps.length, atm = reps.reduce((t, g) => t + g.atmosphere, 0) / reps.length;
  const sold = reps.filter((g) => g.turnedAway > 0).length / reps.length;
  console.log(`  Heimvorteil Ø ${edge.toFixed(4)} (min ${Math.min(...reps.map((g) => g.homeEdge)).toFixed(3)}, max ${Math.max(...reps.map((g) => g.homeEdge)).toFixed(3)}), Stimmung Ø ${atm.toFixed(1)}, ausverkauft ${(sold * 100).toFixed(0)} %, Aktionen ${reps.filter((g) => g.actionId).length}`);
  console.log(`Saison ${w.season}: Heimsiege ${(hw * 100).toFixed(1)} %, Ø Auslastung ${(fillSum / n * 100).toFixed(1)} %, Ø Ergebnis ${(res / n / 1e3).toFixed(0)}k`);
  const cl = w.clubs.filter((x) => ids.has(x.id));
  const payPct = cl.map((c) => { const p = payrollOf(w, c.id); return (p.players + p.perks + p.staff) / c.finances.budget; });
  console.log(`  Etat Ø ${(cl.reduce((t, c) => t + c.finances.budget, 0) / cl.length / 1e6).toFixed(2)} Mio, Gehälter in % des Etats Ø ${(payPct.reduce((a, b) => a + b, 0) / payPct.length * 100).toFixed(0)} (min ${(Math.min(...payPct) * 100).toFixed(0)}, max ${(Math.max(...payPct) * 100).toFixed(0)}), Konto Ø ${(cl.reduce((t, c) => t + c.finances.balance, 0) / cl.length / 1e6).toFixed(2)} Mio`);
  console.log('  Summen je Verein (k€): ' + cats.map((k) => `${k} ${((tot[k] ?? 0) / n / 1e3).toFixed(0)}`).join(' | '));
  if (process.argv[4] === 'v') lines.forEach((l) => console.log('   ' + l));
  }
  while (offseasonPhase(w) !== null) w = advanceOffseason(w);
  console.log(`  Fanbasis nach Sommer: ${w.clubs.filter((c) => c.matchplan).map((c) => c.fanBase).join(' ')}`);
}
