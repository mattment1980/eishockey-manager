/**
 * K-08: Aufzeichnung eines Spiels – Ereignisse, Ticker, Ablauf für die Eisfläche, Szenenprotokoll (A-12),
 * Mannschafts- und Reihenstatistik. Ohne Zufall und ohne Wirkung auf das Spiel.
 */
import type {
  EventType, LineMatrix, MatchEvent, MatchReplay, MatchResult, ReplayStep, SceneEntry, ShotLocation, Side, TeamLineStats, TeamStats, TickerLine,
} from '../../base/index.ts';
import { emptyTeamStats, emptyUnit } from '../../base/index.ts';
import type { Ctx, Game, St } from './game.ts';
import { ruleReports, ruleShot } from './rules.ts';
import { tankEnd } from './tank.ts';

type TKey = 'breakouts' | 'breakoutsClean' | 'entriesControlled' | 'entriesControlledSuccess' | 'dumpIns' | 'dumpInsRecovered';
const PEN_DE: Record<number, string> = { 2: '2 Minuten', 4: '2+2 Minuten', 5: '5 Minuten' };

export interface ShotInfo {
  shooter: string; passer: string | null; blocker?: string; goalie?: string; ergebnis: 'tor' | 'gehalten' | 'vorbei' | 'geblockt';
  xg: number; szene: string | null; loc: string; gezaehlt?: boolean; hoehe?: string; seite?: string | null; ueberzahl?: number; aussetzer?: boolean; patzer?: boolean; eng?: boolean; over?: number;
}

export class Recorder {
  events: MatchEvent[] = [];
  ticker: TickerLine[] = [];
  scenes: SceneEntry[] = [];
  replay: MatchReplay = { steps: [], ice: [] };
  ts: [TeamStats, TeamStats] = [emptyTeamStats(), emptyTeamStats()];
  ls: [TeamLineStats, TeamLineStats] = [0, 1].map(() => ({ lines: [0, 1, 2, 3].map(emptyUnit), pairs: [0, 1, 2].map(emptyUnit) })) as [TeamLineStats, TeamLineStats];
  matrix: LineMatrix = {
    toi: [0, 1, 2, 3].map(() => [0, 0, 0, 0]), shotsHome: [0, 1, 2, 3].map(() => [0, 0, 0, 0]), shotsAway: [0, 1, 2, 3].map(() => [0, 0, 0, 0]),
    goalsHome: [0, 1, 2, 3].map(() => [0, 0, 0, 0]), goalsAway: [0, 1, 2, 3].map(() => [0, 0, 0, 0]),
  };
  periodScores: [number, number][] = [];
  period = 1;
  periodT = 0;
  momentum: number[] = [];
  private nextMom = 0;
  private sceneN = 0;
  private lastIceKey = '';

  constructor(private g: Game, readonly keep: boolean) {}

  // ------------------------------------------------------------------ Zeit

  private get periodLen() { return this.g.inOt && !this.g.playoff ? 300 : 1200; }
  private clockIn(t: number) { return Math.max(0, Math.min(this.periodLen, t - this.periodT)); }
  private fmt(t: number) {
    const s = Math.round(this.clockIn(t));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }
  /** 5 gegen 5 ohne leeres Tor (Reihenstatistik) */
  private es() { const g = this.g; return !g.inOt && g.skaters(0) === 5 && g.skaters(1) === 5 && !g.pulled[0] && !g.pulled[1]; }

  /** Zeit verbuchen (vor dem Weiterdrehen der Uhr): Eiszeit, Überzahl-/Unterzahlzeit, Reihen, Angriffsdrittel */
  account(dt: number) {
    const g = this.g;
    const es = this.es();
    for (const i of [0, 1] as Side[]) {
      const ad = g.adv(i);
      for (const pid of g.onice[i]) {
        g.stat(pid, 'toi', dt);
        if (ad > 0) g.stat(pid, 'ppToi', dt);
        else if (ad < 0) g.stat(pid, 'shToi', dt);
      }
      if (!g.pulled[i]) g.stat(g.T[i].goalieId, 'toi', dt);
      if (es) { this.ls[i].lines[g.T[i].curF].toi += dt; this.ls[i].pairs[g.T[i].curD].toi += dt; }
    }
    if (es) this.matrix.toi[g.T[0].curF][g.T[1].curF] += dt;
    if (g.zoneSide !== null) this.ts[g.zoneSide].ozoneTime += dt;
    while (g.clock + dt >= this.nextMom && this.nextMom <= 3900) { this.momentum.push(Math.round(g.mom)); this.nextMom += 30; }
  }
  accountOt(dt: number) {
    const g = this.g;
    for (const i of [0, 1] as Side[]) {
      for (const pid of g.onice[i]) g.stat(pid, 'toi', dt);
      g.stat(g.T[i].goalieId, 'toi', dt);
    }
  }

  periodStart(p: number, t = (p - 1) * 1200) {
    this.period = p; this.periodT = t;
    this.periodScores.push([0, 0]);
    for (const s of this.ts) s.shotsByPeriod.push(0);
    const label = p <= 3 ? `${p}. Drittel` : this.g.playoff ? `${p - 3}. Verlängerung` : 'Verlängerung';
    this.tick('period', `${label} beginnt.`, undefined, t);
    this.push('periodStart', 0, {}, undefined, undefined, undefined, t);
    if (p === 4 && !this.g.playoff) this.proto('ot3v3', 0, {});
  }
  periodEnd(p: number, at?: number) {
    this.push('periodEnd', 0, {}, undefined, undefined, undefined, at);
    const g = this.g;
    const label = p <= 3 ? `${p}. Drittel` : g.playoff ? `${p - 3}. Verlängerung` : 'Verlängerung';
    const sh = this.ts.map((s) => s.shotsByPeriod[s.shotsByPeriod.length - 1] ?? 0);
    this.tick('period', `Ende ${label}: ${g.T[0].shortName} ${g.g[0]}:${g.g[1]} ${g.T[1].shortName} (Schüsse ${sh[0]}:${sh[1]})`, undefined, at);
  }
  /** Drittelpause während des Ablaufs (Uhr überschreitet 20:00 bzw. 40:00) – Ereignisse auf die Sirene gelegt */
  periodBreak(done: number) { this.periodEnd(done, done * 1200); this.periodStart(done + 1); }

  // ------------------------------------------------------------------ Ereignisse

  private push(type: EventType, team: Side, players: Record<string, string>, result?: string, xg?: number, location?: ShotLocation, at?: number) {
    if (!this.keep && type !== 'goal' && type !== 'penalty') return;
    const g = this.g, es = this.es();
    const t = at ?? g.clock;
    this.events.push({
      t: Math.round(t), period: this.period, clock: Math.round(this.clockIn(t)), type, team,
      strength: g.inOt && !g.playoff ? '3v3' : `${g.skaters(team)}v${g.skaters((1 - team) as Side)}`, result, players, xg, location,
      line: es ? g.T[team].curF : null, pair: es ? g.T[team].curD : null,
      oppLine: es ? g.T[1 - team].curF : null, oppPair: es ? g.T[1 - team].curD : null,
    });
  }
  event(type: EventType, team: Side, players: Record<string, string>, result?: string) { this.push(type, team, players, result); }
  tick(type: TickerLine['type'], text: string, team?: Side, at?: number) {
    const t = at ?? this.g.clock;
    this.ticker.push({ t: Math.round(t), period: this.period, clock: this.fmt(t), type, team, text });
  }
  /** Szenenprotokoll (A-12): jede Szene mit eigener Zeit */
  proto(kind: string, side: Side, f: Record<string, unknown>) {
    if (this.keep) this.scenes.push({ t: Math.round(this.g.clock * 10) / 10, kind, side, ...f });
  }
  tstat(side: Side, key: TKey) { this.ts[side][key]++; }
  name(side: Side, id: string) {
    const p = this.g.T[side].byId.get(id);
    return p ? `${p.firstName[0]}. ${p.lastName}` : id;
  }

  faceoff(win: Side, actor: string, opp: string, zoneOf: Side | null) {
    this.push('faceoff', win, { winner: actor, loser: opp }, zoneOf === null ? 'center' : zoneOf === win ? 'defense' : 'offense');
    this.proto('bully', win, { actor, opp, zone: zoneOf === null ? 'mitte' : zoneOf === win ? 'abwehr' : 'angriff' });
  }
  scene(side: Side, scene: string, actor: string, opp: string, r: number, ausgang: string, mismatch: boolean, grund: string | undefined, i: number, zustand?: string, werte?: Record<string, unknown>) {
    // P-22: `zustand` = Grund, wenn der Zustand das Duell entschieden hat (moral, muede, trotz, einbruch); P-29: `werte` = effektive Werte beider Seiten
    this.proto('szene', side, { scene, actor, opp, r, ausgang, mismatch, grund: grund ?? null, ...(zustand ? { zustand } : {}), ...(werte ? { werte } : {}) });
    if (this.keep) { this.sceneN = i + 1; this.replay.steps.push({ t: Math.round(this.g.clock * 10) / 10, k: 'offense', team: side, n: this.sceneN }); }
  }
  hit(side: Side, hitter: string, victim: string, ort: string, hart: boolean) {
    this.push('hit', side, { hitter, victim });
    this.proto('check', side, { actor: hitter, opp: victim, ort, hart });
  }
  penalty(side: Side, pid: string, art: string, minutes: number, fouled: string | undefined, attacking: boolean, kind: string) {
    this.ts[side].pim += minutes;
    this.push('penalty', side, { player: pid, ...(fouled ? { fouled } : {}) }, art);
    this.proto('penalty', side, { player: pid, fouled: fouled ?? null, kind_: art, minutes, angreifer: attacking, situation: kind });
    this.tick('penalty', `Strafe: ${this.name(side, pid)} (${this.g.T[side].shortName}) – ${PEN_DE[minutes] ?? minutes + ' Minuten'} wegen ${art}`, side);
  }
  penaltyEnd(side: Side, pid: string) { this.push('penaltyEnd', side, { player: pid }); }
  coach(side: Side, art: string, anlass: string, extra: Record<string, unknown> = {}) {
    const tm = this.g.T[side];
    if (art === 'auszeit') {
      this.proto('auszeit', side, { anlass, ...extra });
      this.tick('coach', `Auszeit ${tm.shortName}.`, side);
      return;
    }
    this.proto('umstellung', side, { art, anlass, ...extra });
    const txt = art === 'forecheck_aggressiv' ? `${tm.shortName} stellt um: Forecheck jetzt aggressiv.`
      : art === 'forecheck_zurueck' ? `${tm.shortName} nimmt den Druck im Forecheck wieder heraus.`
        : art === 'tempo_langsam' ? `${tm.shortName} nimmt Tempo heraus und verwaltet die Führung.`
          : art === 'tempo_zurueck' ? `${tm.shortName} zieht das Tempo wieder an.`
        : `${tm.shortName} stellt die Abwehr auf das Angriffsspiel des Gegners ein.`;
    this.tick('coach', txt, side);
  }
  goaliePull(side: Side, pulled: boolean, d: number) {
    const tm = this.g.T[side];
    this.proto(pulled ? 'torhueter_raus' : 'torhueter_zurueck', side, { rueckstand: d });
    this.tick('coach', pulled ? `Torhüter raus! ${tm.shortName} spielt mit sechs Feldspielern.` : `${tm.shortName}: Torhüter wieder im Tor.`, side);
    // die Eisbesetzung (sechster Feldspieler bzw. Torhüter zurück) zeichnet die nächste Aufstellung auf (B-21)
  }

  shot(ctx: Ctx, s: ShotInfo) {
    const g = this.g, a = ctx.a, b = ctx.b;
    const loc = s.loc as ShotLocation;
    const res = { tor: 'goal', gehalten: 'saved', vorbei: 'missed', geblockt: 'blocked' }[s.ergebnis];
    if (s.ergebnis !== 'tor' && s.gezaehlt !== false) this.push('shot', a, { shooter: s.shooter, ...(s.blocker ? { blocker: s.blocker } : {}), ...(s.goalie ? { goalie: s.goalie } : {}) }, res, s.xg, loc);
    this.proto('schuss', a, {
      shooter: s.shooter, passer: s.passer, ...(s.blocker ? { blocker: s.blocker } : {}), ...(s.goalie ? { goalie: s.goalie } : {}), ergebnis: s.ergebnis,
      ...(s.ergebnis === 'tor' || s.ergebnis === 'gehalten' ? { xg: s.xg, hoehe: s.hoehe, seite: s.seite, ueberzahl: s.ueberzahl, aussetzer: s.aussetzer, patzer: s.patzer, eng: s.eng } : {}),
      nachschuss: ctx.rebound, szene: s.szene,
    });
    const onGoal = s.ergebnis === 'tor' || s.ergebnis === 'gehalten';
    if (onGoal) { this.ts[a].shotsByPeriod[this.ts[a].shotsByPeriod.length - 1]++; ruleShot(g, a, s.ergebnis === 'tor'); }
    if (s.ergebnis === 'gehalten' && s.xg >= 0.18 && s.goalie) this.tick('save', `Starke Parade von ${this.name(b, s.goalie)} gegen ${this.name(a, s.shooter)}!`, b);
    if (this.es()) {
      const A = g.T[a], B = g.T[b], la = this.ls[a], lb = this.ls[b];
      this.matrix[a === 0 ? 'shotsHome' : 'shotsAway'][g.T[0].curF][g.T[1].curF]++;
      la.lines[A.curF].corsiFor++; la.pairs[A.curD].corsiFor++; lb.lines[B.curF].corsiAgainst++; lb.pairs[B.curD].corsiAgainst++;
      la.lines[A.curF].xgFor += s.xg; la.pairs[A.curD].xgFor += s.xg; lb.lines[B.curF].xgAgainst += s.xg; lb.pairs[B.curD].xgAgainst += s.xg;
      if (onGoal) { la.lines[A.curF].shotsFor++; la.pairs[A.curD].shotsFor++; lb.lines[B.curF].shotsAgainst++; lb.pairs[B.curD].shotsAgainst++; }
    }
    this.lastShot = { a, xg: s.xg, loc };
  }
  private lastShot: { a: Side; xg: number; loc: ShotLocation } | null = null;

  goal(side: Side, scorer: string, ast: string[], kind: 'EV' | 'PP' | 'SH', en: boolean) {
    const g = this.g, b = (1 - side) as Side;
    const shotLike = this.lastShot && this.lastShot.a === side ? this.lastShot : null;
    this.lastShot = null;
    const ps = this.periodScores[this.periodScores.length - 1];
    if (ps) ps[side]++;
    if (kind === 'PP') this.ts[side].powerPlayGoals++;
    if (kind === 'SH') this.ts[side].shortHandedGoals++;
    if (this.es()) {
      const A = g.T[side], B = g.T[b];
      this.ls[side].lines[A.curF].goalsFor++; this.ls[side].pairs[A.curD].goalsFor++;
      this.ls[b].lines[B.curF].goalsAgainst++; this.ls[b].pairs[B.curD].goalsAgainst++;
      this.matrix[side === 0 ? 'goalsHome' : 'goalsAway'][g.T[0].curF][g.T[1].curF]++;
    }
    this.push('goal', side, { scorer, assist1: ast[0] ?? '', assist2: ast[1] ?? '' }, kind, shotLike?.xg, shotLike?.loc);
    this.proto('goal', side, { scorer, assists: ast, pp: kind === 'PP', sh: kind === 'SH', period: this.period <= 3 ? this.period : 'OT', emptyNet: en });
    const astText = ast.length ? ` (${ast.map((id) => this.name(side, id)).join(', ')})` : ' (ohne Vorlage)';
    const kindText = (en ? ' – ins leere Tor' : '') + (kind === 'PP' ? ' – Überzahltor' : kind === 'SH' ? ' – Unterzahltor' : '');
    this.tick('goal', `TOR für ${g.T[side].name}! ${this.name(side, scorer)}${astText} – ${g.g[0]}:${g.g[1]}${kindText}`, side);
  }

  shootoutStart() { this.tick('shootout', 'Penaltyschießen!'); }
  shootoutAttempt(side: Side, shooter: string, goalie: string, scored: boolean, round: number, sc: number[]) {
    const tm = this.g.T[side];
    this.push('shootoutAttempt', side, { shooter, goalie }, scored ? 'goal' : 'saved');
    this.proto('shootoutAttempt', side, { shooter, goalie, round, goal: scored });
    this.tick('shootout', `${this.name(side, shooter)} (${tm.shortName}) ${scored ? 'trifft' : 'scheitert an ' + this.name((1 - side) as Side, goalie)} – ${sc[0]}:${sc[1]}`, side);
  }
  shootoutEnd(win: Side, sc: number[]) {
    this.proto('shootoutWin', win, { score: [...sc] });
    this.tick('shootout', `${this.g.T[win].name} gewinnt das Penaltyschießen ${sc[0]}:${sc[1]}.`, win);
  }

  // ------------------------------------------------------------------ Eisfläche

  step(s: St) {
    if (!this.keep) return;
    const t = Math.round(this.g.clock * 10) / 10;
    const k: ReplayStep['k'] = s.k === 'oz' ? 'offense' : s.k;
    const step: ReplayStep = { t, k, team: s.k === 'loose' ? null : s.s };
    if (s.k === 'oz') { step.n = 0; if (s.q) step.q = s.q; this.sceneN = 0; }
    this.replay.steps.push(step);
  }
  ice() {
    if (!this.keep) return;
    const g = this.g;
    const goalies: [string | null, string | null] = [g.pulled[0] ? null : g.T[0].goalieId, g.pulled[1] ? null : g.T[1].goalieId];
    const key = `${g.onice[0].join()}|${g.onice[1].join()}|${goalies.join()}`;
    if (key === this.lastIceKey) return;
    this.lastIceKey = key;
    const nf = (i: Side) => g.onice[i].filter((id) => g.T[i].lines.some((l) => l.some((p) => p.id === id))).length;
    // Stürmer zuerst, dann Verteidiger
    const order = (i: Side) => {
      const f = g.onice[i].filter((id) => g.T[i].lines.some((l) => l.some((p) => p.id === id)));
      return [...f, ...g.onice[i].filter((id) => !f.includes(id))];
    };
    this.replay.ice.push({ t: Math.round(g.clock * 10) / 10, skaters: [order(0), order(1)], forwards: [nf(0), nf(1)], goalies });
  }

  // ------------------------------------------------------------------ Ergebnis

  result(): MatchResult {
    const g = this.g;
    const players = [...g.ps.values()];
    for (const s of [0, 1] as Side[]) {
      const t = this.ts[s];
      const mine = players.filter((p) => p.team === s);
      const sum = (k: 'goals' | 'shotsOnGoal' | 'shotAttempts' | 'xg' | 'shotsBlockedAgainst' | 'shotsMissed' | 'blocks' | 'hits' | 'giveaways' | 'takeaways' | 'faceoffsWon') => mine.reduce((x, p) => x + p[k], 0);
      t.goals = sum('goals'); t.shotsOnGoal = sum('shotsOnGoal'); t.shotAttempts = sum('shotAttempts'); t.xg = sum('xg');
      t.shotsBlocked = sum('shotsBlockedAgainst'); t.shotsMissed = sum('shotsMissed'); t.blocks = sum('blocks'); t.hits = sum('hits');
      t.giveaways = sum('giveaways'); t.takeaways = sum('takeaways'); t.faceoffsWon = sum('faceoffsWon');
      t.powerPlays = g.ppo[s];
    }
    for (const p of players) { p.toi = Math.round(p.toi); p.ppToi = Math.round(p.ppToi); p.shToi = Math.round(p.shToi); p.pim = Math.round(p.pim); }
    return {
      score: [...g.g] as [number, number],
      decidedIn: g.kind,
      periodScores: this.periodScores,
      teamStats: this.ts,
      lineStats: this.ls,
      playerStats: players,
      ticker: this.ticker,
      events: this.events,
      shootout: g.shootoutRes,
      rules: ruleReports(g),
      lineMatrix: this.matrix,
      emptyNetGoals: g.emptyNet,
      tankEnd: tankEnd(g), stateDuels: [...g.stateDuels] as [number, number],
      ...(this.keep ? { replay: this.replay, scenes: this.scenes, momentum: this.momentum } : {}),
    };
  }
}
