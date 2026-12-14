/**
 * T-12 Worker: rechnet einen Auftrag und meldet nach jedem Spiel Fortschritt (für die Zeitgrenze je Spiel).
 */
import { parentPort, workerData } from 'node:worker_threads';
import { matchInputFor, playDay, playDays, prepareMatchday, simulateMatch, type MatchInput, type MatchResult } from '@ehm/core';
import { generateWorld } from '@ehm/data';
import { allLeagueTeams, mirrorTeam, type LabLeague } from '@ehm/sim';
import { checkBooks, core, fnv, playGames, rec, type GamesJob } from './lib.ts';
import { EDGE, EDGE_HOME } from './edge.ts';
import { DATA_LAB } from './labparams.ts';

const post = (m: unknown) => parentPort!.postMessage(m);
const tick = (g: number) => post({ type: 'progress', g });

type Books = { n: number; bad: Record<string, number>; ex: Record<string, string> };
const books = (): Books => ({ n: 0, bad: {}, ex: {} });
function addBooks(b: Books, res: MatchResult, input: MatchInput, tag: string) {
  b.n++;
  for (const k of checkBooks(res, input)) { b.bad[k] = (b.bad[k] ?? 0) + 1; b.ex[k] ??= tag; }
}

const job = workerData as { kind: string } & Record<string, any>;
try {
  // Phase 2: Stellschrauben dieser Variante setzen – einmal je Worker, bevor gerechnet wird (eine Variante je Worker)
  if (job.params && Object.keys(job.params).length) DATA_LAB.applyParams(job.params);
  if (job.kind === 'teams') post({ type: 'done', res: allLeagueTeams(job.ws, job.day) });
  else if (job.kind === 'games') {
    const b = books();
    const recs = playGames(job as GamesJob, tick, job.books ? (res, input, g) => addBooks(b, res, input, String(input.seed)) : undefined);
    post({ type: 'done', res: { recs, books: job.books ? b : undefined } });
  } else if (job.kind === 'books') {
    // Buchhaltung: Hauptrunde und Playoff abwechselnd, jedes vierte Spiel mit Aufzeichnung (Ereignisliste prüfen)
    const lg = job.league as LabLeague;
    const b = books();
    const order = lg.teams.map((_, i) => i);
    for (let g = job.from; g < job.from + job.count; g++) {
      const i = order[g % order.length], j = order[(g * 7 + 3) % order.length] === i ? order[(i + 1) % order.length] : order[(g * 7 + 3) % order.length];
      const sub: GamesJob = { kind: 'games', scenario: 'liga', league: { ...lg, teams: [lg.teams[i], { ...lg.teams[j], leagueId: lg.teams[i].leagueId }] }, salt: job.salt, from: g, count: 1, spread: job.spread, keepEvents: g % 4 === 0 };
      playGames(sub, undefined, (res, input) => {
        const phase = g % 2 ? 'playoff' : 'regular';
        if (phase === 'playoff') { const r2 = simulateMatch({ ...input, phase }); addBooks(b, r2, { ...input, phase }, `${input.seed}:playoff`); }
        else addBooks(b, res, input, String(input.seed));
      });
      tick(g);
    }
    post({ type: 'done', res: b });
  } else if (job.kind === 'repro') {
    const lg = job.league as LabLeague;
    const out: { seed: string; a: string; b: string; ev: string; clone: string; full: string }[] = [];
    const inputs: MatchInput[] = [];
    for (let g = job.from; g < job.from + job.count; g++) {
      const i = g % lg.teams.length, j = (g * 5 + 1) % lg.teams.length;
      const home = lg.teams[i].input, away = i === j ? mirrorTeam(home) : lg.teams[j].input;
      inputs.push({ home, away, seed: `t12:repro:${lg.level}:${lg.worldSeed}:${g}`, phase: g % 3 === 0 ? 'playoff' : 'regular', format: lg.format, keepEvents: false, homeEdge: lg.teams[i].homeEdge });
    }
    for (const input of inputs) {
      const a = fnv(JSON.stringify(core(simulateMatch(input))));
      const b = fnv(JSON.stringify(core(simulateMatch(input))));
      const full = simulateMatch({ ...input, keepEvents: true });
      const ev = fnv(JSON.stringify(core(full)));
      const clone = fnv(JSON.stringify(core(simulateMatch(structuredClone(input)))));
      out.push({ seed: String(input.seed), a, b, ev, clone, full: fnv(JSON.stringify(full)) });
      tick(out.length);
    }
    // Rückstände im Modul: das erste Spiel nach allen anderen noch einmal
    const again = fnv(JSON.stringify(core(simulateMatch(inputs[0]))));
    post({ type: 'done', res: { games: out, firstAgain: again } });
  } else if (job.kind === 'edge') {
    const lg = job.league as LabLeague;
    const e = EDGE[job.name];
    const order = lg.teams.map((_, i) => i).sort((a, b) => lg.teams[b].strength - lg.teams[a].strength);
    const t = lg.teams[order[Math.floor(order.length / 2)]];
    const b = books();
    const recs: number[][] = [];
    const errors: Record<string, number> = {};
    let errEx = '';
    const A = e.a(t.input), B = (e.b ?? ((x) => x))(mirrorTeam(t.input));
    for (let g = job.from; g < job.from + job.count; g++) {
      const aHome = g % 2 === 0;
      const input: MatchInput = { home: aHome ? A : B, away: aHome ? B : A, seed: `t12:edge:${job.name}:${g}`, phase: g % 3 === 2 ? 'playoff' : 'regular', format: lg.format, keepEvents: g % 5 === 0, homeEdge: EDGE_HOME[job.name] ?? t.homeEdge };
      try {
        const res = simulateMatch(input);
        addBooks(b, res, input, String(input.seed));
        recs.push(rec(res, input, aHome ? 0 : 1, 0));
      } catch (err) {
        const msg = String((err as Error)?.message ?? err).slice(0, 160);
        errors[msg] = (errors[msg] ?? 0) + 1;
        errEx ||= `${input.seed}: ${(err as Error)?.stack?.split('\n').slice(0, 3).join(' | ')}`;
      }
      tick(g);
    }
    post({ type: 'done', res: { recs, books: b, errors, errEx } });
  } else if (job.kind === 'daypath') {
    // gerechneter Spieltag gegen den Weg des Live-Spiels (Eingabe aus prepareMatchday) und gegen „preplayed“
    let w = generateWorld(job.ws);
    w = playDays(w, job.skip);
    const rows: { day: string; fixture: string; sameInput: boolean; sameResult: boolean; samePre: boolean; diff?: string }[] = [];
    for (let d = 0; d < job.days; d++) {
      const ready = prepareMatchday(w);
      const captured = new Map<string, { input: MatchInput; res: MatchResult }>();
      const out = playDay(w, {}, { play: (input, ctx) => { const res = simulateMatch(input); captured.set(ctx.fixture.id, { input, res }); return res; } });
      for (const [fid, c] of captured) {
        const f = ready.competitions.flatMap((x) => x.fixtures).find((x) => x.id === fid);
        if (!f) { rows.push({ day: w.date, fixture: fid, sameInput: false, sameResult: false, samePre: false, diff: 'Spiel im Live-Stand nicht gefunden' }); continue; }
        const live = { ...matchInputFor(ready, f), keepEvents: true };
        const a = JSON.stringify({ ...c.input, keepEvents: undefined }), b2 = JSON.stringify({ ...live, keepEvents: undefined });
        let diff: string | undefined;
        if (a !== b2) { let k = 0; while (k < a.length && a[k] === b2[k]) k++; diff = `ab Zeichen ${k}: …${a.slice(Math.max(0, k - 80), k + 60)}… / …${b2.slice(Math.max(0, k - 80), k + 60)}…`; }
        const liveRes = simulateMatch(live);
        rows.push({ day: w.date, fixture: fid, sameInput: a === b2, sameResult: JSON.stringify(core(liveRes)) === JSON.stringify(core(c.res)), samePre: true, diff });
      }
      // „preplayed“: Ergebnis aus dem Live-Spiel wird übernommen – derselbe Tag mit vorab gerechneten Ergebnissen muss gleich ausgehen
      const pre = Object.fromEntries([...captured].map(([id, c]) => [id, c.res]));
      const outPre = playDay(w, pre);
      const same = JSON.stringify(outPre.world.competitions) === JSON.stringify(out.world.competitions) && JSON.stringify(outPre.world.players) === JSON.stringify(out.world.players);
      if (!same) rows.push({ day: w.date, fixture: '*', sameInput: true, sameResult: true, samePre: false, diff: 'Tag mit preplayed weicht ab' });
      w = out.world;
      tick(d);
    }
    post({ type: 'done', res: rows });
  } else throw new Error('unbekannter Auftrag ' + job.kind);
} catch (err) {
  post({ type: 'error', msg: String((err as Error)?.stack ?? err) });
}
