/**
 * T-14 S3 Punkt 5: Wie lange dauern Euphorie und Krise je nach Regel für das Vorstandsvertrauen? Eine Welt wird einmal gespielt und aufgezeichnet;
 * danach wird das Vertrauen auf denselben Ergebnissen mit jeder Regel nachgerechnet (Näherung: Rückwirkung über Moral, Form, Mäzen fehlt).
 *   pnpm tsx scripts/t14/hochphasen.ts spiel <startwert> <saisons> <ausgabe.json> <variante…>
 *   pnpm tsx scripts/t14/hochphasen.ts rechnen <ausgabe.json…>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import type { Club, World } from '@ehm/schema';
import { CONFIG, boardAfterGames, cabinMood, calmOf, clubOf, fixturesOfClub, hasPatron, levelOfClub, losingStreak, mondayOf, playerIndex, simulateMatch, streakWear, teamStrength, winStreak } from '@ehm/core';
import { LAB } from '@ehm/data';

const CF = CONFIG as unknown as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
/** Stand eines Vereins: b Vertrauen, calm Ruhe, rest = Ruhe ohne Vorstandsteil (× Umfeld), wb = Gewicht × Umfeld; dazu das Spiel seit dem letzten Stand */
type Ev = { s: number; lv: number; wk: boolean; b: number; calm: number; rest: number; wb: number; env: number; cab: number; game?: { won: number; lost: number; chance: number; step: number } };
type Rec = { seed: number; first: number; clubs: Record<string, Ev[]> };
const [mode, ...args] = process.argv.slice(2);
const clamp = (v: number, a = -100, b = 100) => Math.max(a, Math.min(b, v));

if (mode === 'spiel') {
  const [seed, seasons, out, ...variants] = args;
  const undo = LAB.applyParams(Object.assign({}, ...variants.map((v) => LAB.VARIANTEN[v].params)));
  const rec: Rec = { seed: Number(seed), first: -1, clubs: {} }, lastFix = new Map<string, string>(), lastB = new Map<string, number>();
  const C = CF.CALM;
  const note = (w: World, c: Club, wk: boolean) => {
    const xs = (rec.clubs[c.id] ??= []);
    const fix = fixturesOfClub(w, c.id).filter((f) => f.result).at(-1);
    const tot = C.W.board + C.W.fans + C.W.finance + (hasPatron(c) ? C.W.backer : 0), wb = (C.W.board / tot) * c.environment, calm = calmOf(w, c.id);
    // Ruhe ohne Vorstandsteil aus den ungedeckelten Teilen
    const part = (v: number, mid: number) => clamp((v - mid) * C.SCALE);
    const others = (C.W.fans * part(c.mood.fans, C.MID.fans) + C.W.finance * (C.FINANCE[c.lead?.stage ?? 0] ?? 0) + (hasPatron(c) ? C.W.backer * part(c.backer.mood, C.MID.backer) : 0)) / tot;
    const cab = cabinMood(w, c.id);
    const ev: Ev = { s: w.season, lv: levelOfClub(w, c.id), wk, b: c.boardConfidence, calm, rest: (cab + others) * c.environment, wb, env: c.environment, cab };
    if (fix && lastFix.get(c.id) !== fix.id && xs.at(-1)?.s === w.season) {
      const w1 = { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? { ...x, boardConfidence: lastB.get(c.id)! } : x)) };
      // Siegchance wie `homeWinChance`
      const byId = playerIndex(w), str = (id: string) => { const m = clubOf(w, id)?.matchplan; return m ? teamStrength(m, byId) : 100; };
      const home = 1 / (1 + Math.exp(-(str(fix.home) - str(fix.away) + CF.FANS_T14.HOME_EDGE) / CF.EVT.EXPECT_SCALE));
      ev.game = { won: winStreak(w, c.id, true), lost: losingStreak(w, c.id), chance: fix.home === c.id ? home : 1 - home, step: clubOf(boardAfterGames(w1, [fix]), c.id)!.boardConfidence - lastB.get(c.id)! };
    }
    if (fix) lastFix.set(c.id, fix.id);
    lastB.set(c.id, c.boardConfidence);
    if (wk || ev.game) xs.push(ev);
  };
  let week = '';
  LAB.simulateLab(Number(seed), Number(seasons), (_r, d, sec) => console.error(`Welt ${seed} Saison ${d} fertig (${sec.toFixed(0)} s)`), {
    t10: false,
    play: (input, ctx) => {
      const w = ctx.world, wk = mondayOf(w.date) !== week;
      if (rec.first < 0) rec.first = w.season;
      if (wk) { week = mondayOf(w.date); for (const c of w.clubs) if (c.matchplan) note(w, c, true); }
      else for (const id of [input.home.clubId, input.away.clubId]) { const c = clubOf(w, id); if (c) note(w, c, false); }
      return simulateMatch(input);
    },
  });
  undo();
  writeFileSync(out, JSON.stringify(rec));
} else {
  type Rule = { name: string; trust: number; damp?: number; fade?: boolean };
  const rules: Rule[] = [
    { name: 'heute (Serie × 1,5)', trust: 1.5 },
    { name: 'A Dämpfer wie Fans/Kabine', trust: 1.5, damp: 3 },
    { name: 'B Serie × 1', trust: 1 },
    { name: 'A + B', trust: 1, damp: 3 },
    { name: 'C Sieg bringt weniger, je voller', trust: 1.5, fade: true },
  ];
  const D = LAB.VARIANTEN['ruhe-grundlinie'].params as Record<string, number>, from = CF.DAMPER.FROM, full = CF.DAMPER.FULL, L = CF.REL.LOSS_STREAK, pull = CF.BOARD_T14.SUMMER_PULL;
  if (D['DAMPER.MAX'] !== 3) console.error('Hinweis: Dämpfer der Variante ist nicht 3');
  const recs = args.map((a) => JSON.parse(readFileSync(a, 'utf8')) as Rec);
  const stepOf = (r: Rule, g: NonNullable<Ev['game']>, calm: number, b: number) => {
    const n = Math.max(g.won, g.lost);
    if (n < L) return 0;
    let st = r.trust * streakWear(n) * 2 * (g.won ? 1 - g.chance : -g.chance);
    if (r.damp && (calm > 0 ? g.lost : g.won)) st *= 1 + (r.damp - 1) * clamp((Math.abs(calm) - from) / (full - from), 0, 1);
    if (r.fade) st *= g.won ? Math.min(1, (100 - b) / 40) : Math.min(1, b / 60);
    return st;
  };
  let maxErr = 0;
  for (const r of rules) {
    const euph: LAB.LongPhase[] = [], kipp: LAB.LongPhase[] = [], means: Record<number, number[]> = { 1: [], 2: [], 3: [] }, calms: Record<number, number[]> = { 1: [], 2: [], 3: [] }, turns = { n: 0, hit: 0 };
    let clubSeasons = 0, top = 0, weeksN = 0;
    for (const rec of recs) {
      const seasons = new Map<number, Map<string, { lv: number; calm: number[] }>>();
      for (const [id, evs] of Object.entries(rec.clubs)) {
        let b = evs[0].b, calm = evs[0].calm;
        evs.forEach((e, i) => {
          const p = evs[i - 1];
          if (p) {
            if (p.s !== e.s) b = clamp(e.b + (b - p.b) * (1 - pull), 0, 100);
            else {
              const st = e.game ? stepOf(r, e.game, calm, b) : 0;
              if (r.damp && e.game && Math.max(e.game.won, e.game.lost) >= L && calm > 25) { turns.n++; if (e.game.lost) turns.hit++; }
              b = clamp(b + (e.b - p.b - (e.game?.step ?? 0)) + st, 0, 100);
            }
          }
          if (r === rules[0]) maxErr = Math.max(maxErr, Math.abs(b - e.b));
          calm = clamp(e.rest + e.wb * clamp((b - CF.CALM.MID.board) * CF.CALM.SCALE));
          if (e.wk && e.s !== rec.first) {
            const S = seasons.get(e.s) ?? seasons.set(e.s, new Map()).get(e.s)!;
            const x = S.get(id) ?? S.set(id, { lv: e.lv, calm: [] }).get(id)!;
            x.calm.push(calm); means[e.lv].push(e.wb * clamp((b - CF.CALM.MID.board) * CF.CALM.SCALE)); calms[e.lv].push(calm); weeksN++; if (b >= 95) top++;
          }
        });
      }
      const list = [...seasons.entries()].sort((a, c) => a[0] - c[0]).map(([, m]) => m);
      clubSeasons += list.reduce((t, m) => t + m.size, 0);
      euph.push(...LAB.longPhases(list, (v) => v > 40, 6)); kipp.push(...LAB.longPhases(list, (v) => v < -40, 6));
    }
    const m = (xs: number[]) => (xs.reduce((a, c) => a + c, 0) / Math.max(1, xs.length)).toFixed(0);
    const show = (n: string, ps: LAB.LongPhase[]) => `  ${n} ${String(ps.length).padStart(3)} Phasen (${((14 * ps.length) / clubSeasons).toFixed(1)} je 14 Vereine und Saison) | ≥10/20/30/40/60: ${LAB.ZUSTAND_DEF.PHASE_STEPS.map((x) => `${LAB.shareLasting(ps, x).toFixed(0)} % (${ps.filter((p) => p.weeks >= x).length})`).join(' · ')} | beendet ${ps.filter((p) => p.ended).length} · offen ${ps.filter((p) => !p.ended).length} · längste ${Math.max(0, ...ps.map((p) => p.weeks))} | je Liga ${[1, 2, 3].map((lv) => { const q = ps.filter((p) => p.lv === lv); return `L${lv} ${q.length}, ≥20 ${LAB.shareLasting(q, 20).toFixed(0)} %`; }).join('; ')}`;
    console.log(`\n${r.name} | Vorstandsteil Ø L1/L2/L3 ${[1, 2, 3].map((lv) => m(means[lv])).join('/')} | Ruhe Ø ${[1, 2, 3].map((lv) => m(calms[lv])).join('/')} | Vertrauen ≥ 95: ${((100 * top) / weeksN).toFixed(0)} % der Wochen${r.damp ? ` | Serien in guter Lage ${turns.n}, davon Niederlagen ${turns.hit}` : ''}`);
    console.log(show('Euphorie', euph)); console.log(show('Krise   ', kipp));
  }
  console.log(`\nKontrolle: größte Abweichung der Nachrechnung „heute“ vom gespielten Vertrauen ${maxErr.toFixed(1)} Punkte`);
}
