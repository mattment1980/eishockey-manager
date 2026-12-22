/**
 * T-14 S3 Punkt 5: Ruhe im Verein je Woche in ihre Teile zerlegt – Kabinenstimmung, Führungslage (Vorstand, Fans, Finanzstufe, Mäzen),
 * Umfeld. Dazu: Änderung von Vorstandsvertrauen, Fanstimmung und Kabine nach Quelle, Gegenmittel der KI bei Kippern; Änderung des Vorstandsvertrauens nach Quelle (zwischen zwei Spielen eines Vereins nachgerechnet, Rest nach Anlass). Dazu (E3.42/E3.43): Sprung der Saisonbilanz, Sommersprung bis zum 1. Spieltag, Fanstimmung nach Platz gegen Stärkerang. Für Kipp-Phasen (Ruhe < −40 über ≥ 6 Wochen) und lange Euphorie-Phasen (> +40 über ≥ 20 Wochen): Teile in der Phase, zum
 * Saisonende und zum 1. Spieltag der nächsten Saison. Nur lesen, Spiel unverändert.
 *   pnpm tsx scripts/t14/ruhe-zerlegung.ts <startwert> <saisons> [variante…]
 */
import { writeFileSync } from 'node:fs';
import type { Club, World } from '@ehm/schema';
import { CONFIG, applySeasonReviews, cabinMood, fanMoodShift, fixturesOfClub, squadOf, staffOfClub, calmOf, clubOf, compOf, creditLine, hasPatron, levelOfClub, mondayOf, payrollOf, playerIndex, regularTableOf, simulateMatch, teamStrength, SCHWERE_SPEC, boardAfterGames, damperOf, frameUse } from '@ehm/core';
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
// Nachgerechnet: Pleitenserie (BOARD_STREAK × streakWear), Monatsabschluss (Platzregel, Überziehung, Minus, unter der Kreditlinie).
// Rest nach Anlass im Abstand: Trainerwechsel, Eskalationsstufe 2, Geldgeber, Wechsel an der Vereinsspitze, Ereignisse, sonst „Rest“ (Rundung u. a.).
const CF = CONFIG as unknown as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const SRC = ['serie', 'platz', 'ueberzogen', 'minus', 'kreditlinie', 'trainer', 'eskalation', 'geldgeber', 'spitze', 'schwer', 'ereignis', 'rest'] as const;
type Src = (typeof SRC)[number];
type Snap = { date: string; season: number; board: number; coach: number; stage: number; corp: number | null; done: number; low: number };
const lastSnap = new Map<string, Snap>();
const flows = new Map<string, Record<Src, number>>(); // Schlüssel Verein|Saison
const flowLv = new Map<string, number>();
const snapOf = (c: Club, w: World): Snap => ({ date: w.date, season: w.season, board: c.boardConfidence, coach: c.events.coaching.changes.length, stage: c.lead?.stage ?? 0, corp: c.backer.corp ?? null, done: c.events.done.length, low: c.lead?.lowMonths ?? 0 });
// Fans und Kabine nach Quelle (T-14 S3 Punkt 5 Schritt 2). Zwischen zwei Spielen eines Vereins: das Spiel dazwischen ist bekannt.
// Fans (Formel E3.42, nur mit FANS_T14.ON nachgerechnet): Ergebnis gegen Erwartung, Rückpendeln zu 50, Verschiebung der Mitte (Fanbetreuung,
// Lieblinge); Rest nach Anlass: Trainerwechsel, Ereignisse, Heimspiel (volle Halle, Preise), sonst Rest.
// Kabine: Änderung nach Ausgang des Spiels dazwischen (Sieg, Niederlage regulär, Niederlage n. V./P.); Kaderwechsel und Ereignisse getrennt.
const FSRC = ['ergebnis', 'daempfer', 'zu50', 'mitte', 'trainer', 'schwer', 'ereignis', 'heimspiel', 'rest'] as const;
const CSRC = ['sieg', 'niederlage', 'niederlageOT', 'daempfer', 'kaderwechsel', 'schwer', 'ereignis'] as const;
type FSrc = (typeof FSRC)[number]; type CSrc = (typeof CSRC)[number];
type Snap2 = { season: number; fans: number; cabin: number; squad: string; last: string; coach: number; done: number; head: string; date: string };
const last2 = new Map<string, Snap2>();
const fFlows = new Map<string, Record<FSrc, number>>(), cFlows = new Map<string, Record<CSrc, number>>(), cSummer: { lv: number; d: number }[] = [];
const seasonInfo = new Map<string, { start: string; endHead?: string; nextHead?: string; endStage?: number; nextStage?: number }>(); // Verein|Saison
// Gehalt gegen Rahmen (O-86): je Verein und Saison der Stand beim ersten Spiel jedes Monats
type Pay = { month: string; players: number; staff: number; frame: number; approved: number };
const SEVERE = new Map(SCHWERE_SPEC.map((e) => [e.id, e.direction]));
const severeSeen: { lv: number; id: string; key: string }[] = [], severeKeys = new Set<string>();
const pays = new Map<string, Pay[]>();
function attributePay(w: World, c: Club) {
  const key = `${c.id}|${w.season}`, month = w.date.slice(0, 7);
  const xs = pays.get(key) ?? pays.set(key, []).get(key)!;
  if (xs[xs.length - 1]?.month === month) return;
  const p = payrollOf(w, c.id);
  xs.push({ month, players: p.players + p.perks, staff: p.staff, frame: Math.max(1, c.finances.salaryBudget), approved: c.lead?.approved ?? 0 });
}
/** schwere Ereignisse einmal je Verein, Datum und Eintrag zählen */
function countSevere(w: World, c: Club) {
  for (const d of c.events.done) if (SEVERE.has(d.id)) { const k = `${c.id}|${d.date}|${d.id}`; if (!severeKeys.has(k)) { severeKeys.add(k); severeSeen.push({ lv: levelOfClub(w, c.id), id: d.id, key: `${c.id}|${w.season}` }); } }
}
let finalClubs: Club[] = [];
let byIdCache: { date: string; m: ReturnType<typeof playerIndex> } | null = null;
function attribute2(w: World, c: Club) {
  countSevere(w, c);
  if (!byIdCache || byIdCache.date !== w.date) byIdCache = { date: w.date, m: playerIndex(w) };
  const byId = byIdCache.m;
  const played = fixturesOfClub(w, c.id).filter((f) => f.result);
  const lastFix = played[played.length - 1];
  const head = staffOfClub(w, c.id).find((s) => s.role === 'headCoach')?.id ?? '';
  const now: Snap2 = { season: w.season, fans: c.mood.fans, cabin: cabinMood(w, c.id), squad: squadOf(w, c.id).map((p) => p.id).sort().join(','), last: lastFix?.id ?? '', coach: c.events.coaching.changes.length, done: c.events.done.length, head, date: w.date };
  const prev = last2.get(c.id);
  last2.set(c.id, now);
  const sk = `${c.id}|${w.season}`;
  if (!seasonInfo.has(sk)) {
    seasonInfo.set(sk, { start: w.date });
    const pk = `${c.id}|${w.season - 1}`, pi = seasonInfo.get(pk);
    if (pi && prev && prev.season === w.season - 1) { pi.endHead = prev.head; pi.nextHead = head; pi.nextStage = c.lead?.stage ?? 0; cSummer.push({ lv: levelOfClub(w, c.id), d: now.cabin - prev.cabin }); }
  }
  seasonInfo.get(sk)!.endStage = c.lead?.stage ?? 0;
  if (!prev || prev.season !== now.season || !lastFix || lastFix.id === prev.last) return;
  const ff = fFlows.get(sk) ?? (Object.fromEntries(FSRC.map((k) => [k, 0])) as Record<FSrc, number>); fFlows.set(sk, ff);
  const cf = cFlows.get(sk) ?? (Object.fromEntries(CSRC.map((k) => [k, 0])) as Record<CSrc, number>); cFlows.set(sk, cf);
  const r = lastFix.result!, home = lastFix.home === c.id;
  const mine = home ? r.score[0] : r.score[1], theirs = home ? r.score[1] : r.score[0];
  // Dämpfer E3.47 (≈: Ruhe nach dem Spiel statt davor), schwere Ereignisse E3.49
  const swing = damperOf(w, [lastFix]).get(c.id) ?? 1;
  const heavy = c.events.done.slice(-Math.max(0, now.done - prev.done) || c.events.done.length).some((d) => SEVERE.has(d.id));
  // Fans
  let df = now.fans - prev.fans;
  const takeF = (k: FSrc, v: number) => { ff[k] += v; df -= v; };
  const F = CF.FANS_T14;
  if (F.ON) {
    const opp = clubOf(w, home ? lastFix.away : lastFix.home);
    const st = (x: Club | undefined) => (x?.matchplan ? teamStrength(x.matchplan, byId) : 100);
    const own = st(c), oth = st(opp);
    const pWin = 1 / (1 + Math.exp(-((own - oth) + (home ? F.HOME_EDGE : -F.HOME_EDGE)) / CF.EVT.EXPECT_SCALE));
    const ot = r.decidedIn !== 'REG';
    const res = mine > theirs ? (ot ? F.OT_WIN : 1) : ot ? F.OT_LOSS : 0;
    const base = F.K * 2 * (Math.abs(mine - theirs) >= 3 ? F.BIG : 1) * (res - pWin);
    takeF('ergebnis', base); takeF('daempfer', base * (swing - 1));
    const plan = c.matchplan;
    const favs = plan ? [...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies].filter((id) => byId.get(id)?.fanFavorite).length : 0;
    const media = squadOf(w, c.id).filter((p) => p.traits.some((t) => t.id === 'medienliebling')).length;
    const shift = fanMoodShift(w, c) + Math.min(F.MID_MAX, (favs - F.FAV_NORMAL) * F.FAV_MID + media * F.MEDIA_MID);
    takeF('zu50', (50 - prev.fans) * CF.EVT.FANS_REVERT);
    takeF('mitte', shift * CF.EVT.FANS_REVERT);
  }
  if (Math.abs(df) > 1e-9) takeF(now.coach > prev.coach ? 'trainer' : heavy && now.done > prev.done ? 'schwer' : now.done > prev.done ? 'ereignis' : home ? 'heimspiel' : 'rest', df);
  // Kabine
  const dc = now.cabin - prev.cabin;
  const kc: CSrc = now.squad !== prev.squad ? 'kaderwechsel' : now.done > prev.done ? (heavy ? 'schwer' : 'ereignis') : mine > theirs ? 'sieg' : r.decidedIn === 'REG' ? 'niederlage' : 'niederlageOT';
  if (swing > 1 && (kc === 'sieg' || kc === 'niederlage')) { cf.daempfer += dc * (1 - 1 / swing); cf[kc] += dc / swing; } else cf[kc] += dc;
}
function attribute(w: World, c: Club) {
  const now = snapOf(c, w), prev = lastSnap.get(c.id);
  lastSnap.set(c.id, now);
  if (!prev || prev.season !== now.season) return; // Saisonwechsel (Bilanz, Sommer) getrennt gemessen
  const key = `${c.id}|${now.season}`;
  const f = flows.get(key) ?? (Object.fromEntries(SRC.map((k) => [k, 0])) as Record<Src, number>);
  flows.set(key, f); flowLv.set(key, levelOfClub(w, c.id));
  let d = now.board - prev.board;
  const take = (k: Src, v: number) => { f[k] += v; d -= v; };
  // Serie nach dem vorigen Spiel: dieselbe Regel wie im Spiel, auf den Stand davor angewandt
  const lastFix = fixturesOfClub(w, c.id).filter((x) => x.result).at(-1);
  if (lastFix) { const w1 = { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? { ...x, boardConfidence: prev.board } : x)) }; take('serie', clubOf(boardAfterGames(w1, [lastFix]), c.id)!.boardConfidence - prev.board); }
  // Monatsabschluss(e) dazwischen
  const months = (Number(now.date.slice(0, 4)) - Number(prev.date.slice(0, 4))) * 12 + Number(now.date.slice(5, 7)) - Number(prev.date.slice(5, 7));
  if (months > 0) {
    if (c.seasonGoal) { const t = regularTableOf(w, compOf(w, c.id)!, c.leagueId).findIndex((r) => r.clubId === c.id) + 1; if (t > 0) take('platz', months * Math.max(-CF.PLAN.TRUST_PLACE_MAX, Math.min(CF.PLAN.TRUST_PLACE_MAX, (CF.PLAN.GOAL_PLACE[c.seasonGoal] - t) * CF.PLAN.TRUST_PER_PLACE))); }
    const ratio = frameUse(w, c);
    if (ratio > 1) take('ueberzogen', -months * Math.min(CF.PLAN.TRUST_OVERSPEND_MAX, (ratio - 1) * CF.PLAN.TRUST_OVERSPEND));
    const tol = c.profile === 'development' || c.profile === 'promoted' ? CF.BACKER.TOLERANT : 1;
    const st = c.lead ? c.lead.stage : null;
    if (c.finances.balance < 0 && (st === null || st === 1)) take('minus', -months * CF.DEBT.TRUST_NEGATIVE * tol);
    if (c.finances.balance < -creditLine(c) && (st === null || st < 2)) take('kreditlinie', -months * (CF.DEBT.TRUST_BELOW_LINE - CF.DEBT.TRUST_NEGATIVE) * tol);
  }
  // Rest nach Anlass
  if (Math.abs(d) < 1e-9) return;
  const k: Src = now.coach > prev.coach ? 'trainer' : now.stage >= 2 && prev.stage < 2 ? 'eskalation' : now.corp !== prev.corp ? 'geldgeber'
    : prev.low > 0 && now.low === 0 && now.board === CF.LEAD.RESET_TO ? 'spitze' : now.done > prev.done ? (c.events.done.slice(prev.done - now.done).some((x) => SEVERE.has(x.id)) ? 'schwer' : 'ereignis') : 'rest';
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
  play: (input, ctx) => { const w = ctx.world; if (first < 0) first = w.season; for (const id of [input.home.clubId, input.away.clubId]) { const c = clubOf(w, id); if (c) { attribute(w, c); attribute2(w, c); attributePay(w, c); } } finalClubs = w.clubs; const wk = mondayOf(w.date); if (wk !== lastWeek) { lastWeek = wk; sample(w); } return simulateMatch(input); },
});
undo();
// Rohdaten je Verein und Woche (Datei aus ROHDATEN), für Vergleiche zwischen Ständen auf denselben Welten
if (process.env.ROHDATEN) writeFileSync(process.env.ROHDATEN, JSON.stringify({ seed, variants, first, clubs: [...log].map(([id, rows]) => ({ id, rows })), coaches: finalClubs.map((c) => ({ id: c.id, changes: c.events.coaching.changes })) }));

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

// Fans und Kabine nach Quelle, je Vereins-Saison (ohne Saison 1)
const per = <K extends string>(m: Map<string, Record<K, number>>, keys: readonly K[], pick: (k: string) => boolean) => {
  const ks = [...m.keys()].filter((k) => Number(k.split('|')[1]) !== first && pick(k));
  return `n ${String(ks.length).padStart(3)} | Summe ${f1(keys.reduce((t, x) => t + mean(ks.map((k) => m.get(k)![x])), 0))} = ` + keys.map((x) => `${x} ${mean(ks.map((k) => m.get(k)![x])).toFixed(1)}`).join(' · ');
};
const lvOf = (k: string) => flowLv.get(k);
console.log('\nFanstimmung nach Quelle, Änderung je Vereins-Saison während der Saison:');
for (const lv of [1, 2, 3]) console.log(`  L${lv}: ${per(fFlows, FSRC, (k) => lvOf(k) === lv)}`);
console.log(`  Vereins-Saisons mit Kipp-Phase: ${per(fFlows, FSRC, (k) => kippKeys.has(k))}`);
console.log('\nKabine nach Quelle, Änderung je Vereins-Saison während der Saison (nach Ausgang des Spiels dazwischen):');
for (const lv of [1, 2, 3]) console.log(`  L${lv}: ${per(cFlows, CSRC, (k) => lvOf(k) === lv)}`);
console.log(`  Vereins-Saisons mit Kipp-Phase: ${per(cFlows, CSRC, (k) => kippKeys.has(k))}`);
console.log(`  Sommer (letztes Spiel → erstes Spiel nächste Saison, Ø): ${[1, 2, 3].map((lv) => `L${lv} ${f1(mean(cSummer.filter((x) => x.lv === lv).map((x) => x.d)))}`).join(' · ')}`);

// Gegenmittel der KI bei Kippern (je Kipp-Saison)
console.log('\nGegenmittel der KI bei Kippern (je Vereins-Saison mit Kipp-Phase, ohne Saison 1):');
const kk = [...kippKeys].filter((k) => Number(k.split('|')[1]) !== first);
let coachIn = 0, coachSummer = 0, rel = 0, press = 0, nNext = 0; const stEnd: number[] = [], stNext: number[] = [];
for (const k of kk) {
  const [id, sS] = k.split('|'); const sNo = Number(sS);
  const info = seasonInfo.get(k); const c = clubOf({ clubs: finalClubs } as unknown as World, id);
  if (!info || !c) continue;
  const next = seasonInfo.get(`${id}|${sNo + 1}`);
  const end = next?.start ?? '9999';
  coachIn += c.events.coaching.changes.filter((x) => x >= info.start && x < end).length > 0 ? 1 : 0;
  rel += c.events.done.some((d) => d.id === 'unruhestifterAufgeloest' && d.date >= info.start && d.date < end) ? 1 : 0;
  press += c.events.done.filter((d) => d.id === 'pressekonferenz' && d.date >= info.start && d.date < end).length;
  if (info.endHead !== undefined) { nNext++; if (info.endHead !== info.nextHead) coachSummer++; }
  if (info.endStage !== undefined) stEnd.push(info.endStage);
  if (info.nextStage !== undefined) stNext.push(info.nextStage);
}
console.log(`  Kipp-Saisons ${kk.length}: mit Trainerwechsel in der Saison ${coachIn} · Trainerwechsel im Sommer ${coachSummer} von ${nNext} · Auflösung Unruhestifter ${rel} · Pressekonferenzen je Kipp-Saison ${(press / Math.max(1, kk.length)).toFixed(1)}`);
console.log(`  Eskalationsstufe zum Saisonende: ${[0, 1, 2, 3, 4].map((x) => `${x}: ${stEnd.filter((y) => y === x).length}`).join(' · ')} | zum nächsten Saisonstart: ${[0, 1, 2, 3, 4].map((x) => `${x}: ${stNext.filter((y) => y === x).length}`).join(' · ')}`);

// Gehalt über dem Rahmen (O-86): wie oft, ab wann, wodurch. Grund = was sich zum ersten Monat über 100 % geändert hat (Rahmen, Spieler, Staff);
// „Saisonstart“ = schon beim ersten Spiel darüber (dann: Änderung von Rahmen und Gehältern gegen das Ende der Vorsaison)
console.log('\nGehalt über dem Rahmen (Spieler + Nebenleistungen + Staff gegen Gehaltsrahmen, ohne Saison 1):');
const ratioOf = (p: Pay) => (p.players + p.staff) / p.frame;
const payLine = (label: string, pick: (k: string) => boolean) => {
  const ks = [...pays.keys()].filter((k) => Number(k.split('|')[1]) !== first && pick(k));
  const months = ks.flatMap((k) => pays.get(k)!), over = months.filter((m) => ratioOf(m) > 1);
  const why = { saisonstart: 0, rahmen: 0, spieler: 0, staff: 0 }; const dFrame: number[] = [], dPay: number[] = []; let clubs = 0;
  for (const k of ks) {
    const xs = pays.get(k)!, i = xs.findIndex((m) => ratioOf(m) > 1);
    if (i < 0) continue;
    clubs++;
    if (i === 0) {
      why.saisonstart++;
      const [id, s] = k.split('|'), old = pays.get(`${id}|${Number(s) - 1}`)?.at(-1);
      if (old) { dFrame.push(100 * (xs[0].frame / old.frame - 1)); dPay.push(100 * ((xs[0].players + xs[0].staff) / (old.players + old.staff) - 1)); }
      continue;
    }
    const a = xs[i - 1], b = xs[i], parts = { rahmen: a.frame - b.frame, spieler: b.players - a.players, staff: b.staff - a.staff };
    why[(Object.keys(parts) as (keyof typeof parts)[]).sort((x, y) => parts[y] - parts[x])[0]]++;
  }
  const pc = (a: number, b: number) => (b ? ((100 * a) / b).toFixed(0) : '–');
  console.log(`  ${label.padEnd(30)} n ${String(ks.length).padStart(3)} | Ø ${(100 * mean(months.map(ratioOf))).toFixed(0)} % des Rahmens · Monate darüber ${pc(over.length, months.length)} %, dann Ø ${(100 * mean(over.map(ratioOf))).toFixed(0)} % · Vereine darüber ${pc(clubs, ks.length)} %: ${Object.entries(why).map(([a, b]) => `${a} ${b}`).join(' · ')} | bei Saisonstart gegen Vorsaison: Rahmen ${mean(dFrame).toFixed(0)} %, Gehälter ${mean(dPay).toFixed(0)} %`);
};
for (const lv of [1, 2, 3]) payLine(`L${lv}`, (k) => flowLv.get(k) === lv);
payLine('Vereins-Saisons mit Kipp-Phase', (k) => kippKeys.has(k));

// E3.45 C: Monate über dem Rahmen – durch bewilligte Anträge gedeckt oder nicht (Rest in der Saison = Mindestbesetzung)
console.log('\nMonate über dem Rahmen nach Deckung (ohne Saison 1):');
for (const lv of [1, 2, 3]) {
  const ms = [...pays.keys()].filter((k) => Number(k.split('|')[1]) !== first && flowLv.get(k) === lv).flatMap((k) => pays.get(k)!);
  const over = ms.filter((x) => ratioOf(x) > 1), ok = over.filter((x) => x.players + x.staff - x.approved <= x.frame);
  console.log(`  L${lv}: ${over.length} von ${ms.length} Monaten darüber, davon ganz durch Anträge gedeckt ${ok.length}, teilweise ${over.filter((x) => x.approved > 0).length - ok.length}`);
}
// E3.49: schwere Ereignisse
console.log('\nSchwere Zufallsereignisse (alle Saisons):');
for (const lv of [1, 2, 3]) {
  const xs = severeSeen.filter((x) => x.lv === lv), n = [...flowLv.values()].filter((x) => x === lv).length;
  console.log(`  L${lv}: ${xs.length} in ${n} Vereins-Saisons = ${(xs.length / Math.max(1, n)).toFixed(2)} je Saison; gut ${xs.filter((x) => SEVERE.get(x.id) === 'good').length}, schlecht ${xs.filter((x) => SEVERE.get(x.id) === 'bad').length}`);
}
const hit = severeSeen.filter((x) => SEVERE.get(x.id) === 'bad').map((x) => x.key);
console.log(`  Kipp-Phase in Saisons mit schlechtem schweren Ereignis: ${new Set(hit.filter((k) => kippKeys.has(k))).size} von ${new Set(hit).size}; Kipp-Saisons insgesamt ${kippKeys.size}`);
