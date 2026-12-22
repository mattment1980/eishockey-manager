/**
 * T-14 S3 E3.50: Gehälter der neuen Saison nach Herkunft (Mehrjahresvertrag, Vorplanung, nach Saisonende, nach dem Wechsel) gegen den Rahmen.
 *   pnpm tsx scripts/t14/gehalt-ursache.ts <startwert> <saisons>     (ALT=1: ohne FRAME_FOR_MIN)
 * Zeilen R = Verein (Spalten siehe unten in der Ausgabe), Q = Kaderstärke je Liga (Ø Top 18, Kadergröße, Nachwuchsverträge, Ab-/Aufsteiger, Vereinslose)
 */
import { overall, toDisplay1, contractCost, clubOf, expectedFrameNext, levelOfClub, offseasonPhase, payrollOf, playDays, seasonRunning, compOf } from '@ehm/core';
import { LAB, advanceOffseason, generateWorld } from '@ehm/data';
import type { World } from '@ehm/schema';
const [seed, seasons] = process.argv.slice(2).map(Number);
LAB.applyParams(Object.assign({}, ...['p7-fans-vorstand', 'ruhe-grundlinie', 'ohne-eingriffe'].map((v) => LAB.VARIANTEN[v].params), process.env.ALT ? { 'SQUAD.FRAME_FOR_MIN': false } : {}));
let w: World = generateWorld(seed);
type C = NonNullable<World['players'][number]['contract']>;
/** Verträge des Vereins für Saison S, je Spieler */
const bind = (x: World, id: string, S: number) => { const m = new Map<string, C>(); for (const p of x.players) { const n = p.nextContract; if (n) { if (n.clubId === id) m.set(p.id, n); continue; } if (p.contract?.clubId === id && p.contract.untilSeason >= S) m.set(p.id, p.contract); } return m; };
const sum = (m: Iterable<C>) => { let t = 0; for (const c of m) t += contractCost(c); return t; };
for (let s = 0; s < seasons; s++) {
  let g = 0; while (seasonRunning(w) && g++ < 400) w = playDays(w, 7);
  const S = w.season + 1, end = w, ids = w.clubs.filter((c) => c.matchplan && compOf(w, c.id)).map((c) => c.id);
  const oldMulti = new Map(ids.map((id) => [id, new Set(w.players.filter((p) => p.contract?.clubId === id && p.contract.untilSeason >= S && !p.nextContract).map((p) => p.id))]));
  const atEnd = new Map(ids.map((id) => [id, bind(w, id, S)]));
  const frEnd = new Map(ids.map((id) => { const c = clubOf(w, id)!; return [id, expectedFrameNext(w, c, c.finances.balance)]; }));
  let before = w; const old = w.season;
  while (offseasonPhase(w) !== null) { if (w.season === old) before = w; w = advanceOffseason(w); }
  for (const lv of [1, 2, 3]) {
    const cs = w.clubs.filter((c) => c.matchplan && compOf(w, c.id) && levelOfClub(w, c.id) === lv), top = (id: string) => { const r = w.players.filter((x) => x.contract?.clubId === id).map((x) => toDisplay1(overall(x))).sort((a, b) => b - a); return [r.slice(0, 18).reduce((a, b) => a + b, 0) / 18, r.length, w.players.filter((x) => x.contract?.clubId === id && x.contract.salary <= 12000).length]; };
    const t = cs.map((c) => top(c.id)), m = (i: number, q = t) => (q.reduce((a, b) => a + b[i], 0) / q.length).toFixed(2);
    const ab = cs.filter((c) => levelOfClub(end, c.id) < lv).map((c) => top(c.id)), auf = cs.filter((c) => levelOfClub(end, c.id) > lv && end.clubs.some((x) => x.id === c.id && x.matchplan)).map((c) => top(c.id));
    console.log(['Q', S, lv, m(0), m(1), m(2), ab.length ? m(0, ab) + '/' + m(2, ab) : '-', auf.length ? m(0, auf) + '/' + m(2, auf) : '-', w.players.filter((x) => !x.contract && !x.youth).length].join(';'));
  }
  for (const id of ids) {
    const c = clubOf(w, id); if (!c?.matchplan || !compOf(w, id)) continue;
    const lv0 = levelOfClub(end, id), lv1 = levelOfClub(w, id), p = payrollOf(w, id), tot = p.players + p.perks + p.staff;
    const fin = w.players.filter((x) => x.contract?.clubId === id && !x.loan);
    const A = atEnd.get(id)!, B = bind(before, id, S), M = oldMulti.get(id)!; const part = { mehr: 0, vor: 0, sommer: 0, nach: 0 }, cut = { n: 0, m: 0, v: 0, s: 0 };
    for (const x of fin) { const k = contractCost(x.contract!); if (M.has(x.id)) { part.mehr += k; if (x.contract!.clauses.relegationCut) cut.m++; } else if (A.has(x.id)) { part.vor += k; if (x.contract!.clauses.relegationCut) cut.v++; } else if (B.has(x.id)) { part.sommer += k; if (x.contract!.clauses.relegationCut) cut.s++; } else part.nach += k; }
    const c0 = clubOf(end, id)!;
    console.log(['R', seed, S, id, lv0, lv1, Math.round(c.finances.salaryBudget / 1e3), Math.round(tot / 1e3), Math.round(p.staff / 1e3), Math.round(part.mehr / 1e3), Math.round(part.vor / 1e3), Math.round(part.sommer / 1e3), Math.round(part.nach / 1e3), Math.round(frEnd.get(id)! / 1e3), Math.round(c0.finances.salaryBudget / 1e3), Math.round(sum(A.values()) / 1e3), Math.round(sum(B.values()) / 1e3), c0.lead?.guide.hedge ?? -1, c0.seasonGoal, c.seasonGoal, cut.m, cut.v, cut.s, fin.length, c.lead?.stage ?? 0, Math.round(c0.finances.balance / 1e3), Math.round((c.lead?.oneOff ?? 0) / 1e3), Math.round((c0.lead?.oneOff ?? 0) / 1e3)].join(';'));
  }
}
