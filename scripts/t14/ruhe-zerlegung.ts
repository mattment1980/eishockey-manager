/**
 * T-14 S3 Punkt 5: Ruhe im Verein je Woche in ihre Teile zerlegt – Kabinenstimmung, Führungslage (Vorstand, Fans, Finanzstufe, Mäzen),
 * Umfeld. Dazu: Änderung des Vorstandsvertrauens nach Quelle (zwischen zwei Spielen eines Vereins nachgerechnet, Rest nach Anlass). Dazu (E3.42/E3.43): Sprung der Saisonbilanz, Sommersprung bis zum 1. Spieltag, Fanstimmung nach Platz gegen Stärkerang. Für Kipp-Phasen (Ruhe < −40 über ≥ 6 Wochen) und lange Euphorie-Phasen (> +40 über ≥ 20 Wochen): Teile in der Phase, zum
 * Saisonende und zum 1. Spieltag der nächsten Saison. Nur lesen, Spiel unverändert.
 *   pnpm tsx scripts/t14/ruhe-zerlegung.ts <startwert> <saisons> [variante…]
 */
import type { Club, World } from '@ehm/schema';
import { CONFIG, applySeasonReviews, cabinMood, calmOf, clubOf, compOf, creditLine, hasPatron, levelOfClub, losingStreak, mondayOf, regLosingStreak, payrollOf, playerIndex, regularTableOf, simulateMatch, streakWear, teamStrength } from '@ehm/core';
import { LAB } from '@ehm/data';

const [seedS, seasonsS, ...variants] = process.argv.slice(2);
const seed = Number(seedS ?? 11), seasons = Number(seasonsS ?? 4);
const undo = LAB.applyParams(Object.assign({}, ...variants.map((v) => LAB.VARIANTEN[v].params)));
const C = (CONFIG as unknown as { CALM: { W: Record<string, number>; MID: Record<string, number>; SCALE: number; FINANCE: number[] } }).CALM;
const clamp = (v: number) => Math.max(-100, Math.min(100, v));

type Row = { season: number; week: string; lv: number; calm: number; cabin: number; board: number; fans: number; fin: number; backer: number | null; lead: number; env: number; boardRaw: number; fansRaw: number; stage: number };
/** Teile der Führungslage, gewichtet wie `leadershipMood` (Beitrag zur Führungslage in Punkten) */
function parts(c: Club) {
  const p = (v: number, mid: number) => clamp((v - mid) * C.SCALE);
  const ws: [string, number, number][] = [['board', C.W.board, p(c.boardConfidence, C.MID.board)], ['fans', C.W.fans, p(c.mood.fans, C.MID.fans)], ['fin', C.W.finance, C.FINANCE[c.lead?.stage ?? 0] ?? 0]];
  if (hasPatron(c)) ws.push(['backer', C.W.backer, p(c.backer.mood, C.MID.backer)]);
  const tot = ws.reduce((s, [, w]) => s + w, 0);
  const o: Record<string, number> = {};
  for (const [k, w, v] of ws) o[k] = (w * v) / tot;
  return { board: o.board, fans: o.fans, fin: o.fin, backer: o.backer ?? null, lead: Object.values(o).reduce((a, b) => a + b, 0) };
}
const log = new Map<string, Row[]>();

// Vorstandsvertrauen nach Quelle: zwischen zwei Spielen eines Vereins (Welt vor dem Spiel) wird die Änderung aufgeteilt.
// Nachgerechnet: Pleitenserie (BOARD_STREAK × streakWear), Monatsabschluss (Zwischenstand E3.43 bzw. Platzregel, Überziehung, Minus, unter der Kreditlinie).
// Rest nach Anlass im Abstand: Trainerwechsel, Eskalationsstufe 2, Geldgeber, Wechsel an der Vereinsspitze, Ereignisse, sonst „Rest“ (Rundung u. a.).
const CF = CONFIG as unknown as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const SRC = ['serie', 'zwischenstand', 'platz', 'ueberzogen', 'minus', 'kreditlinie', 'trainer', 'eskalation', 'geldgeber', 'spitze', 'ereignis', 'rest'] as const;
type Src = (typeof SRC)[number];
type Snap = { date: string; season: number; board: number; snap: number; coach: number; stage: number; corp: number | null; done: number; low: number };
const lastSnap = new Map<string, Snap>();
const flows = new Map<string, Record<Src, number>>(); // Schlüssel Verein|Saison
const flowLv = new Map<string, number>();
const snapOf = (c: Club, w: World): Snap => ({ date: w.date, season: w.season, board: c.boardConfidence, snap: (c as Club & { boardSnap?: number }).boardSnap ?? 0, coach: c.events.coaching.changes.length, stage: c.lead?.stage ?? 0, corp: c.backer.corp ?? null, done: c.events.done.length, low: c.lead?.lowMonths ?? 0 });
function attribute(w: World, c: Club) {
  const now = snapOf(c, w), prev = lastSnap.get(c.id);
  lastSnap.set(c.id, now);
  if (!prev || prev.season !== now.season) return; // Saisonwechsel (Bilanz, Sommer) getrennt gemessen
  const key = `${c.id}|${now.season}`;
  const f = flows.get(key) ?? (Object.fromEntries(SRC.map((k) => [k, 0])) as Record<Src, number>);
  flows.set(key, f); flowLv.set(key, levelOfClub(w, c.id));
  let d = now.board - prev.board;
  const take = (k: Src, v: number) => { f[k] += v; d -= v; };
  // Pleitenserie nach dem vorigen Spiel
  const t14 = CF.BOARD_T14.ON;
  const n = t14 && CF.BOARD_T14.STREAK_REG_ONLY ? regLosingStreak(w, c.id) : losingStreak(w, c.id);
  let serie = 0;
  if (n >= CF.REL.LOSS_STREAK) { serie = -Math.min(prev.board, CF.BOARD_STREAK.TRUST * streakWear(n)); take('serie', serie); }
  // mit STREAK_SNAP steckt der Serienabzug auch im Zwischenstand – dort nur die Bewegung des Monatsabschlusses zählen
  const snapMove = now.snap - prev.snap - (t14 && CF.BOARD_T14.STREAK_SNAP ? serie : 0);
  // Monatsabschluss(e) dazwischen
  const months = (Number(now.date.slice(0, 4)) - Number(prev.date.slice(0, 4))) * 12 + Number(now.date.slice(5, 7)) - Number(prev.date.slice(5, 7));
  if (months > 0) {
    if (t14) take('zwischenstand', snapMove);
    else if (c.seasonGoal) { const t = regularTableOf(w, compOf(w, c.id)!, c.leagueId).findIndex((r) => r.clubId === c.id) + 1; if (t > 0) take('platz', months * Math.max(-CF.PLAN.TRUST_PLACE_MAX, Math.min(CF.PLAN.TRUST_PLACE_MAX, (CF.PLAN.GOAL_PLACE[c.seasonGoal] - t) * CF.PLAN.TRUST_PER_PLACE))); }
    const pay = payrollOf(w, c.id), ratio = (pay.players + pay.perks + pay.staff) / Math.max(1, c.finances.salaryBudget);
    if (ratio > 1) take('ueberzogen', -months * Math.min(CF.PLAN.TRUST_OVERSPEND_MAX, (ratio - 1) * CF.PLAN.TRUST_OVERSPEND));
    const tol = c.profile === 'development' || c.profile === 'promoted' ? CF.BACKER.TOLERANT : 1;
    const st = c.lead ? c.lead.stage : null;
    if (c.finances.balance < 0 && (st === null || st === 1)) take('minus', -months * CF.DEBT.TRUST_NEGATIVE * tol);
    if (c.finances.balance < -creditLine(c) && (st === null || st < 2)) take('kreditlinie', -months * (CF.DEBT.TRUST_BELOW_LINE - CF.DEBT.TRUST_NEGATIVE) * tol);
  }
  // Rest nach Anlass
  if (Math.abs(d) < 1e-9) return;
  const k: Src = now.coach > prev.coach ? 'trainer' : now.stage >= 2 && prev.stage < 2 ? 'eskalation' : now.corp !== prev.corp ? 'geldgeber'
    : prev.low > 0 && now.low === 0 && now.board === CF.LEAD.RESET_TO ? 'spitze' : now.done > prev.done ? 'ereignis' : 'rest';
  take(k, d);
}
let lastWeek = '', first = -1;
const sample = (w: World) => {
  for (const c of w.clubs) {
    if (!c.matchplan) continue;
    const pt = parts(c);
    const row: Row = { season: w.season, week: mondayOf(w.date), lv: levelOfClub(w, c.id), calm: calmOf(w, c.id), cabin: cabinMood(w, c.id) * c.environment, board: pt.board * c.environment, fans: pt.fans * c.environment, fin: pt.fin * c.environment, backer: pt.backer === null ? null : pt.backer * c.environment, lead: pt.lead * c.environment, env: c.environment, boardRaw: c.boardConfidence, fansRaw: c.mood.fans, stage: c.lead?.stage ?? 0 };
    (log.get(c.id) ?? log.set(c.id, []).get(c.id)!).push(row);
  }
};
// Saisonende: Vertrauen vor/nach der Saisonbilanz (ohne die Welt zu ändern), Platz gegen Stärkerang, Fanstimmung der Saison
type End = { id: string; season: number; lv: number; before: number; after: number; rankGap: number; fansSeason: number };
const ends: End[] = [];
const beforeSummer = (w: World, _s: number) => {
  const { reviews } = applySeasonReviews(w);
  const byId = playerIndex(w);
  for (const lv of [1, 2, 3]) {
    const clubs = w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv);
    if (!clubs.length) continue;
    const comp = compOf(w, clubs[0].id);
    if (!comp) continue;
    const table = regularTableOf(w, comp, clubs[0].leagueId).map((r) => r.clubId);
    const sRank = [...clubs].sort((a, b) => teamStrength(b.matchplan!, byId) - teamStrength(a.matchplan!, byId)).map((c) => c.id);
    for (const c of clubs) {
      const r = reviews.get(c.id), place = table.indexOf(c.id);
      if (!r || place < 0) continue;
      const rows = (log.get(c.id) ?? []).filter((x) => x.season === w.season);
      ends.push({ id: c.id, season: w.season, lv, before: r.confidenceBefore, after: r.confidenceAfter, rankGap: sRank.indexOf(c.id) - place, fansSeason: rows.length ? rows.reduce((t, x) => t + x.fansRaw, 0) / rows.length : NaN });
    }
  }
  return w;
};
LAB.simulateLab(seed, seasons, (_r, d, sec) => console.error(`Saison ${d} fertig (${sec.toFixed(0)} s)`), {
  t10: false,
  beforeSummer,
  play: (input, ctx) => { const w = ctx.world; if (first < 0) first = w.season; for (const id of [input.home.clubId, input.away.clubId]) { const c = clubOf(w, id); if (c) attribute(w, c); } const wk = mondayOf(w.date); if (wk !== lastWeek) { lastWeek = wk; sample(w); } return simulateMatch(input); },
});
undo();

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const f1 = (x: number) => (Number.isNaN(x) ? '–' : (x >= 0 ? '+' : '') + x.toFixed(0));
const KEYS = ['calm', 'cabin', 'lead', 'board', 'fans', 'fin', 'backer'] as const;
const avg = (rows: Row[]) => Object.fromEntries(KEYS.map((k) => [k, mean(rows.map((r) => r[k]).filter((x): x is number => x !== null))])) as Record<(typeof KEYS)[number], number>;
const line = (label: string, rows: Row[]) => { const a = avg(rows); return `${label.padEnd(34)} n ${String(rows.length).padStart(4)} | Ruhe ${f1(a.calm)} = Kabine ${f1(a.cabin)} + Führung ${f1(a.lead)} (Vorstand ${f1(a.board)}, Fans ${f1(a.fans)}, Finanzen ${f1(a.fin)}, Mäzen ${f1(a.backer)}) | Vorstand roh ${mean(rows.map((r) => r.boardRaw)).toFixed(0)}, Fans roh ${mean(rows.map((r) => r.fansRaw)).toFixed(0)}, Stufe ${mean(rows.map((r) => r.stage)).toFixed(2)}`; };

type Phase = { id: string; season: number; lv: number; rows: Row[]; end: Row; next?: Row };
function phasesOf(inside: (v: number) => boolean, minWeeks: number): Phase[] {
  const out: Phase[] = [];
  for (const [id, rows] of log) {
    const bySeason = new Map<number, Row[]>();
    for (const r of rows) (bySeason.get(r.season) ?? bySeason.set(r.season, []).get(r.season)!).push(r);
    for (const [season, rs] of bySeason) {
      if (season === first) continue; // E3.30
      let run: Row[] = [];
      const flush = () => { if (run.length >= minWeeks) out.push({ id, season, lv: run[0].lv, rows: run, end: rs[rs.length - 1], next: bySeason.get(season + 1)?.[0] }); run = []; };
      for (const r of rs) { if (inside(r.calm)) run.push(r); else flush(); }
      flush();
    }
  }
  return out;
}
const all = [...log.values()].flat().filter((r) => r.season !== first);
console.log(`Welt ${seed}, ${seasons} Saisons, Varianten ${variants.join(', ') || 'Basis'}; Teile × Umfeld (Ruhe = (Kabine + Führung) × Umfeld)`);
for (const lv of [1, 2, 3]) console.log(line(`Alle Vereinswochen L${lv}`, all.filter((r) => r.lv === lv)));

const kipp = phasesOf((v) => v < -40, 6);
console.log(`\nKipp-Phasen (Ruhe < −40, ≥ 6 Wochen): ${kipp.length}`);
console.log(line('  in der Phase', kipp.flatMap((p) => p.rows)));
console.log(line('  zum Saisonende', kipp.map((p) => p.end)));
const nx = kipp.filter((p) => p.next).map((p) => p.next!);
console.log(line('  1. Spieltag nächste Saison', nx));
console.log(`  davon zurück (Ruhe > −10): ${nx.filter((r) => r.calm > -10).length} von ${nx.length}`);
console.log('  Einzelfälle (Verein, Saison, Liga, Wochen, Ruhe in der Phase → Ende → nächster Start; Führung / Kabine / Stufe am Start):');
for (const p of kipp) { const a = avg(p.rows); console.log(`    ${(clubOf({ clubs: [] } as unknown as World, p.id)?.name ?? p.id).slice(0, 22).padEnd(22)} S${p.season} L${p.lv} ${String(p.rows.length).padStart(2)} Wo | ${f1(a.calm)} → ${f1(p.end.calm)} → ${p.next ? f1(p.next.calm) : '–'} | Führung ${p.next ? f1(p.next.lead) : '–'} (Vorstand ${p.next ? f1(p.next.board) : '–'}, Fans ${p.next ? f1(p.next.fans) : '–'}, Finanzen ${p.next ? f1(p.next.fin) : '–'}) Kabine ${p.next ? f1(p.next.cabin) : '–'} Stufe ${p.next?.stage ?? '–'} Vorstand roh ${p.next?.boardRaw.toFixed(0) ?? '–'}`); }

const euph = phasesOf((v) => v > 40, 6);
const long = euph.filter((p) => p.rows.length >= 20), short = euph.filter((p) => p.rows.length < 20);
console.log(`\nEuphorie-Phasen (Ruhe > +40, ≥ 6 Wochen): ${euph.length}, davon ≥ 20 Wochen: ${long.length}`);
console.log(line('  lange (≥ 20 Wo) in der Phase', long.flatMap((p) => p.rows)));
console.log(line('  kurze (6–19 Wo) in der Phase', short.flatMap((p) => p.rows)));
console.log(line('  lange: zum Saisonende', long.map((p) => p.end)));
console.log(`  Länge der langen Phasen (Wochen): ${long.map((p) => p.rows.length).sort((a, b) => b - a).join(', ')}`);
// Woche für Woche: wie schnell bewegen sich die Teile? Mittlere Änderung je Woche (Betrag)
const step = (k: (typeof KEYS)[number]) => { const ds: number[] = []; for (const rows of log.values()) for (let i = 1; i < rows.length; i++) if (rows[i].season === rows[i - 1].season && rows[i].season !== first) { const a = rows[i][k], b = rows[i - 1][k]; if (a !== null && b !== null) ds.push(Math.abs(a - b)); } return mean(ds); };
console.log(`\nTempo der Teile: mittlere Änderung je Woche (Betrag): ` + KEYS.map((k) => `${k} ${step(k).toFixed(1)}`).join(' · '));

// E3.43: Sprung der Saisonbilanz (nach − vor, Betrag) und Sommersprung (1. Spieltag nächste Saison − nach der Bilanz)
const ev = ends.filter((e) => e.season !== first);
console.log(`\nSaisonbilanz des Vorstands (${ev.length} Vereins-Saisons): Ø vorher ${mean(ev.map((e) => e.before)).toFixed(0)}, Ø nachher ${mean(ev.map((e) => e.after)).toFixed(0)}, Ø Betrag des Sprungs ${mean(ev.map((e) => Math.abs(e.after - e.before))).toFixed(1)}, Sprünge über 15: ${ev.filter((e) => Math.abs(e.after - e.before) > 15).length}`);
const sum: number[] = [];
for (const e of ev) { const nx = log.get(e.id)?.find((r) => r.season === e.season + 1); if (nx) sum.push(nx.boardRaw - e.after); }
const lowS = ev.filter((e) => e.after < 30), highS = ev.filter((e) => e.after >= 75);
const nextOf = (e: End) => log.get(e.id)?.find((r) => r.season === e.season + 1)?.boardRaw;
console.log(`Sommersprung (1. Spieltag − nach der Bilanz): Ø ${mean(sum).toFixed(1)}; nach der Bilanz unter 30: ${lowS.length} Vereine, Ø ${mean(lowS.map((e) => e.after)).toFixed(0)} → ${mean(lowS.map(nextOf).filter((x): x is number => x !== undefined)).toFixed(0)}; ab 75: ${highS.length} Vereine, Ø ${mean(highS.map((e) => e.after)).toFixed(0)} → ${mean(highS.map(nextOf).filter((x): x is number => x !== undefined)).toFixed(0)}`);
// E3.42: Fanstimmung der Saison nach Platz gegen Stärkerang (positiv = besser platziert als die Stärke erwarten lässt)
console.log('\nFanstimmung der Saison (Ø) nach Hauptrundenplatz gegen Stärkerang:');
for (const lv of [1, 2, 3]) {
  const g = (f: (e: End) => boolean) => { const xs = ev.filter((e) => e.lv === lv && f(e)); return `${mean(xs.map((e) => e.fansSeason)).toFixed(0)} (n ${xs.length})`; };
  console.log(`  L${lv}: ≥ 3 Plätze besser ${g((e) => e.rankGap >= 3)} · ±2 ${g((e) => Math.abs(e.rankGap) <= 2)} · ≥ 3 Plätze schlechter ${g((e) => e.rankGap <= -3)}`);
}

// Vorstandsvertrauen nach Quelle: Summe je Vereins-Saison (ohne Saison 1), je Liga und für die Vereins-Saisons mit Kipp-Phase
const kippKeys = new Set(kipp.map((p) => `${p.id}|${p.season}`));
const fl = (pick: (key: string) => boolean) => { const ks = [...flows.keys()].filter((k) => Number(k.split('|')[1]) !== first && pick(k)); return { n: ks.length, v: Object.fromEntries(SRC.map((s) => [s, mean(ks.map((k) => flows.get(k)![s]))])) as Record<Src, number> }; };
const fmtF = (x: { n: number; v: Record<Src, number> }) => `n ${String(x.n).padStart(3)} | Summe ${f1(SRC.reduce((t, s) => t + (x.v[s] || 0), 0))} = ` + SRC.map((s) => `${s} ${(x.v[s] || 0).toFixed(1)}`).join(' · ');
console.log('\nVorstandsvertrauen nach Quelle, Änderung je Vereins-Saison während der Saison (ohne Bilanz und Sommer):');
for (const lv of [1, 2, 3]) console.log(`  L${lv}: ${fmtF(fl((k) => flowLv.get(k) === lv))}`);
console.log(`  Vereins-Saisons mit Kipp-Phase: ${fmtF(fl((k) => kippKeys.has(k)))}`);
console.log(`  übrige: ${fmtF(fl((k) => !kippKeys.has(k)))}`);
