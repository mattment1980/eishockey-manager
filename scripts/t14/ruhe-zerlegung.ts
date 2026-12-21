/**
 * T-14 S3 Punkt 5: Ruhe im Verein je Woche in ihre Teile zerlegt – Kabinenstimmung, Führungslage (Vorstand, Fans, Finanzstufe, Mäzen),
 * Umfeld. Dazu (E3.42/E3.43): Sprung der Saisonbilanz, Sommersprung bis zum 1. Spieltag, Fanstimmung nach Platz gegen Stärkerang. Für Kipp-Phasen (Ruhe < −40 über ≥ 6 Wochen) und lange Euphorie-Phasen (> +40 über ≥ 20 Wochen): Teile in der Phase, zum
 * Saisonende und zum 1. Spieltag der nächsten Saison. Nur lesen, Spiel unverändert.
 *   pnpm tsx scripts/t14/ruhe-zerlegung.ts <startwert> <saisons> [variante…]
 */
import type { Club, World } from '@ehm/schema';
import { CONFIG, applySeasonReviews, cabinMood, calmOf, clubOf, compOf, hasPatron, levelOfClub, mondayOf, playerIndex, regularTableOf, simulateMatch, teamStrength } from '@ehm/core';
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
  play: (input, ctx) => { const w = ctx.world; if (first < 0) first = w.season; const wk = mondayOf(w.date); if (wk !== lastWeek) { lastWeek = wk; sample(w); } return simulateMatch(input); },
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
