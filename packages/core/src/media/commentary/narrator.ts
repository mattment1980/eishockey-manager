/**
 * Erzähler eines Spiels: liest das Ergebnis der Engine einmal von vorn nach hinten, merkt sich die Lage
 * (Spielstand, Zeit, Serien, Paraden, Strafen) und erzeugt daraus Kennzeichen für den Katalog.
 *
 * - `ticker()` liefert den Kommentar-Ticker für das Live-Spiel (ersetzt die Protokollzeilen der Engine,
 *   Coaching-Zeilen bleiben).
 * - `say(key, e)` liefert einzelne Sätze für die Szenen auf der Eisfläche.
 * Die Engine bleibt unberührt; alles ist reine Darstellung.
 */
import type { MatchEvent, MatchResult, SceneEntry, Side, TickerLine } from '../../base/index.ts';
import { Commentator, ordinal, type LineVars } from './say.ts';
import type { CommentaryContext } from './context.ts';
import { Rng } from '../../base/index.ts';
import { COMMENTARY } from '../../config/commentary.ts';

/** Ein Satz der Zeitlupe mit den beteiligten Spielern (für die Bewegung auf der Eisfläche) */
export interface SlowBeat {
  kind: 'gewinn' | 'szene' | 'pass' | 'schuss' | 'nachschuss' | 'ausgang' | 'zusatz' | 'foul' | 'pfiff' | 'box';
  text: string;
  side: Side;
  actor?: string;
  opp?: string;
  /** Szene im Angriffsdrittel (ecke, kreisen, linie, slotpass, quer, torraum), Art des Scheibengewinns (bully.<zone>, frei, einwurf, aufbau, falle, konter) bzw. Schuss-Ergebnis */
  scene?: string;
  /** Ausgang der Szene (klar_gewonnen, gewonnen …) */
  outcome?: string;
}

/** Strafart → Schlüssel tk.penalty.<art> */
const PEN_KEY: Record<string, string> = {
  Halten: 'halten', Haken: 'haken', Behinderung: 'behinderung', Beinstellen: 'beinstellen', Stockschlag: 'stockschlag',
  'Hoher Stock': 'hoherStock', 'Hoher Stock (2+2)': 'hoherStock22', Crosscheck: 'crosscheck', Ellbogencheck: 'ellbogencheck',
  'Check von hinten': 'checkVonHinten', 'Check gegen die Bande': 'bandencheck', 'Check gegen die Bande (5 Min)': 'bandencheck5',
  'Check gegen Kopf und Nacken (5 Min)': 'kopfcheck5', Torhüterbehinderung: 'torhueterbehinderung',
};
/** Strafart → Gruppe der kurzen Foul-Szene (zl.foul.<gruppe>) */
const PEN_GROUP: Record<string, string> = {
  Halten: 'halten', Haken: 'halten', Behinderung: 'behinderung', Beinstellen: 'behinderung', Stockschlag: 'stock', 'Hoher Stock': 'stock',
  'Hoher Stock (2+2)': 'stock', Crosscheck: 'stock', Ellbogencheck: 'check', 'Check von hinten': 'check', 'Check gegen die Bande': 'check',
  'Check gegen die Bande (5 Min)': 'schwer', 'Check gegen Kopf und Nacken (5 Min)': 'schwer', Torhüterbehinderung: 'torhueter',
};
const TRAIT_LINES = ['bigGame', 'kaempfer', 'nervenbuendel', 'schoenwetter', 'heimstark', 'leader', 'hitzkopf'];
/** Zahl als Wort mit Endung („dritte“) */
const nsWord = (n: number) => ordinal(n);
const sPeriod = (t: number) => (t < 3600 ? Math.min(3, Math.floor(t / 1200) + 1) : 4);
const sClock = (t: number) => (t < 3600 ? t - (sPeriod(t) - 1) * 1200 : t - 3600);

interface Moment { tags: Set<string>; vars: LineVars }

/** Vergehen im Genitiv („wegen Hakens“) */
const INF_GEN: Record<string, string> = {
  Haken: 'Hakens', Halten: 'Haltens', Beinstellen: 'Beinstellens', Stockschlag: 'Stockschlags', Behinderung: 'Behinderung',
  'Hoher Stock': 'hohen Stocks', Crosscheck: 'Crosschecks', Ellbogencheck: 'Ellbogenchecks',
  'Unkorrekter Körperangriff': 'unkorrekten Körperangriffs', 'Halten des Stocks': 'Haltens des Stocks', Spielverzögerung: 'Spielverzögerung',
};

const PERIOD = 1200;
/** Abstand der Penalty-Versuche im Ticker (Spielsekunden; die Uhr steht dabei) */
const SO_GAP = 50;
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const other = (s: Side) => (1 - s) as Side;
const isAttempt = (e: MatchEvent) => e.type === 'shot' || e.type === 'goal';
const isPP = (str: string) => { const [a, b] = str.split('v').map(Number); return a > b; };
const isSH = (str: string) => { const [a, b] = str.split('v').map(Number); return a < b; };

export class Narrator {
  readonly cm: Commentator;
  private moments = new Map<MatchEvent, Moment>();
  private lines: TickerLine[] = [];
  private named = new Set<string>();

  /** Szenenprotokoll (K-08): Index des Schuss- bzw. Strafeintrags je Ereignis */
  private scenes: SceneEntry[];
  private sceneIdx = new Map<MatchEvent, number>();
  private traitSaid = new Set<string>();

  constructor(private result: MatchResult, private ctx: CommentaryContext) {
    this.cm = new Commentator(ctx.seed);
    this.scenes = result.scenes ?? [];
    this.indexScenes();
    this.read();
    if (this.scenes.length) { this.readScenes(); this.lines.sort((x, y) => x.t - y.t); }
  }

  /** Ereignisse der Engine (Schüsse, Tore, Strafen) ihren Einträgen im Szenenprotokoll zuordnen */
  private indexScenes() {
    const sc = this.scenes;
    if (!sc.length) return;
    const shotIdx = sc.map((x, i) => (x.kind === 'schuss' ? i : -1)).filter((i) => i >= 0);
    const penIdx = sc.map((x, i) => (x.kind === 'penalty' ? i : -1)).filter((i) => i >= 0);
    let k = 0, q = 0;
    for (const e of this.result.events) {
      if (e.type === 'shot' || e.type === 'goal') {
        const who = e.players?.shooter ?? e.players?.scorer;
        for (let j = k; j < shotIdx.length && sc[shotIdx[j]].t <= e.t + 1; j++) {
          const x = sc[shotIdx[j]];
          if (x.side === e.team && x.shooter === who && Math.abs(x.t - e.t) <= 1 && (e.type === 'goal') === (x.ergebnis === 'tor')) { this.sceneIdx.set(e, shotIdx[j]); k = j + 1; break; }
        }
      } else if (e.type === 'penalty') {
        for (let j = q; j < penIdx.length && sc[penIdx[j]].t <= e.t + 1; j++) {
          const x = sc[penIdx[j]];
          if (x.player === e.players?.player && Math.abs(x.t - e.t) <= 1) { this.sceneIdx.set(e, penIdx[j]); q = j + 1; break; }
        }
      }
    }
  }

  /** Spiel der Engine K-08 mit Szenenprotokoll (Zeitlupe möglich) */
  get hasScenes(): boolean { return this.scenes.length > 0; }

  /** Eintrag des Szenenprotokolls zu einem Ereignis (Schuss, Tor, Strafe) */
  sceneOf(e: MatchEvent): SceneEntry | undefined {
    const i = this.sceneIdx.get(e);
    return i === undefined ? undefined : this.scenes[i];
  }

  // ------------------------------------------------------------------ Grundlagen

  /** Nachname eines Spielers aus dem Kontext */
  lastName(id: string | undefined): string { return this.name(id); }

  private name(id: string | undefined): string { return id ? this.ctx.players[id]?.last ?? '' : ''; }
  private full(id: string): string {
    const p = this.ctx.players[id];
    return p ? `${p.first} ${p.last}` : '';
  }
  /** Beim ersten Mal mit Vornamen, danach nur Nachname */
  private intro(id: string): string {
    if (this.named.has(id)) return this.name(id);
    this.named.add(id);
    return this.full(id) || this.name(id);
  }

  private teamVars(side: Side): LineVars {
    const t = this.ctx.teams[side], o = this.ctx.teams[other(side)];
    return { T: t.city, N: t.nick, TN: t.name, O: o.city, ON: o.nick, ONAME: o.name, H: this.ctx.teams[0].arena, HOME: this.ctx.teams[0].city, AWAY: this.ctx.teams[1].city };
  }

  private baseTags(side: Side): Set<string> {
    const s = new Set<string>([side === 0 ? 'home' : 'away']);
    if (this.ctx.derby) s.add('derby');
    if (this.ctx.stage === 'friendly') s.add('friendly');
    if (this.ctx.stage === 'playoffs' || this.ctx.stage === 'prePlayoffs') s.add('playoff');
    if (this.ctx.stage === 'playdowns') s.add('playdown');
    return s;
  }

  private timeTags(s: Set<string>, e: { period: number; clock: number }) {
    const p = e.period;
    s.add(p <= 3 ? `p${p}` : 'ot');
    if (e.clock < 60) s.add('firstMinute');
    if (e.clock < 150) s.add('early');
    if (p <= 3 && e.clock >= PERIOD - 12) s.add('buzzer');
    if (p === 3 && e.clock >= 1020) s.add('late');
    if (p === 3 && e.clock >= 1140) s.add('lastMinute');
  }

  private scoreTags(s: Set<string>, score: [number, number], side: Side, prefix = '') {
    const d = score[side] - score[other(side)];
    s.add(prefix + (d === 0 ? 'tied' : d > 0 ? 'leading' : 'trailing'));
    if (d >= 2) s.add(prefix + 'lead2');
    if (d <= -2) s.add(prefix + 'trail2');
    if (d >= 3) s.add(prefix + 'lead3');
  }

  /** Sätze für Szenen und Ticker; `extra` ergänzt Kennzeichen (z. B. 'pass') */
  say(key: string, e: MatchEvent, extraVars: LineVars = {}, extraTags: string[] = []): string {
    const m = this.moments.get(e);
    const tags = new Set(m?.tags ?? this.baseTags(e.team));
    for (const t of extraTags) tags.add(t);
    return this.cm.say(key, tags, { ...this.teamVars(e.team), ...(m?.vars ?? {}), ...extraVars });
  }

  tagsOf(e: MatchEvent): ReadonlySet<string> { return this.moments.get(e)?.tags ?? new Set(); }

  ticker(): TickerLine[] { return this.lines; }

  /** Letzter Zeitpunkt im Kommentar (Schlusswort) */
  get endT(): number { return this.lines.length ? this.lines[this.lines.length - 1].t : 0; }

  private push(t: number, period: number, clock: number, type: TickerLine['type'], text: string, team?: Side) {
    if (!text) return;
    this.lines.push({ t, period, clock: mmss(Math.min(clock, period <= 3 ? PERIOD : 99 * 60)), type, team, text });
  }

  // ------------------------------------------------------------------ Durchlauf

  private read() {
    const r = this.result, ctx = this.ctx;
    const ev = r.events;
    const score: [number, number] = [0, 0];
    const goalsBy = new Map<string, number>();
    const penBy = new Map<string, number>();
    const saves = new Map<string, number>();
    const savesRow = new Map<string, number>();
    const ga = new Map<string, number>();
    const shots: [number, number] = [0, 0];
    const pShots: [number, number] = [0, 0];
    let lastGoal: { t: number; team: Side } | null = null;
    const trailedBy: [number, number] = [0, 0]; // größter Rückstand je Team im Spiel
    const run: { team: Side | null; n: number; said: boolean } = { team: null, n: 0, said: false };
    let lastAttemptT = 0;
    let quietSaid = 0;
    let hitsSaid = 0;
    let pressureSaid = 0;
    let lastPressure = -999;
    let lastLineT = -99;
    let lateSaid = false;
    const lastGoalie: [string | null, string | null] = [null, null];
    const ice = r.replay?.ice ?? [];
    /** Torhüter auf dem Eis kurz vor t (bei Toren kehrt der Torhüter im selben Moment zurück) */
    const goalieAt = (t: number): [string | null, string | null] | null => {
      if (!ice.length) return null;
      let lo = 0, hi = ice.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (ice[mid].t < t) lo = mid + 1; else hi = mid; }
      return ice[Math.max(0, lo - 1)].goalies;
    };
    let ppOpen = null as { team: Side; from: number; shots: number; goal: boolean } | null;
    const goalSeq: Side[] = [];

    // Vorbericht-Satz
    this.pregame();

    for (let i = 0; i < ev.length; i++) {
      const e = ev[i];
      const a = e.team, b = other(a);
      const base = this.baseTags(a);
      this.timeTags(base, e);

      if (e.type === 'periodStart') {
        pShots[0] = 0; pShots[1] = 0;
        run.team = null; run.n = 0;
        lastAttemptT = e.t;
        if (e.period === 1) continue; // Eröffnung kommt aus dem Vorbericht
        const s = new Set(this.baseTags(0));
        s.add(e.period <= 3 ? `p${e.period}` : 'ot');
        this.scoreTags(s, score, 0, 'h');
        const lead: Side | null = score[0] === score[1] ? null : score[0] > score[1] ? 0 : 1;
        const v = { ...this.teamVars(lead ?? 0), SC: `${score[0]}:${score[1]}`, L: lead === null ? '' : ctx.teams[lead].city, LN: lead === null ? '' : ctx.teams[lead].nick, B: lead === null ? '' : ctx.teams[other(lead)].city, BN: lead === null ? '' : ctx.teams[other(lead)].nick };
        if (lead !== null) s.add('someoneLeads');
        if (Math.abs(score[0] - score[1]) >= 2) s.add('clear');
        this.push(e.t, e.period, 0, 'period', this.cm.say('tk.periodStart', s, v));
        lastLineT = e.t;
        continue;
      }
      if (e.type === 'periodEnd') {
        if (e.period >= 3 && score[0] !== score[1]) continue; // Schlusswort kommt am Ende
        if (e.period > 3) continue; // Verlängerung ohne Tor → Penaltyschießen
        const s = new Set(this.baseTags(0));
        s.add(`p${e.period}`);
        if (e.period === 3) s.add('toOT');
        const lead: Side | null = score[0] === score[1] ? null : score[0] > score[1] ? 0 : 1;
        if (lead === null) s.add('tied'); else { s.add('someoneLeads'); if (Math.abs(score[0] - score[1]) >= 2) s.add('clear'); }
        if (score[0] + score[1] === 0) s.add('goalless');
        const dom: Side | null = pShots[0] >= 8 && pShots[0] >= pShots[1] * 1.7 ? 0 : pShots[1] >= 8 && pShots[1] >= pShots[0] * 1.7 ? 1 : null;
        if (dom !== null) { s.add('dominant'); if (lead !== null && dom !== lead) s.add('againstRun'); }
        const v = {
          ...this.teamVars(lead ?? 0), SC: `${score[0]}:${score[1]}`, SH: `${shots[0]}:${shots[1]}`, PSH: `${pShots[0]}:${pShots[1]}`,
          L: lead === null ? '' : ctx.teams[lead].city, LN: lead === null ? '' : ctx.teams[lead].nick,
          B: lead === null ? '' : ctx.teams[other(lead)].city, BN: lead === null ? '' : ctx.teams[other(lead)].nick,
          D: dom === null ? '' : ctx.teams[dom].city, DN: dom === null ? '' : ctx.teams[dom].nick, P: ordinal(e.period),
        };
        // knapp vor dem Drittelende einsortieren, damit die Zeile in der Drittelpause schon steht
        this.push(e.t - 0.005, e.period, PERIOD, 'period', this.cm.say('tk.periodEnd', s, v));
        if (this.scenes.length && this.cm.chance(COMMENTARY.PERIOD_SUMMARY_CHANCE)) {
          const st = new Set(s);
          if (Math.abs(pShots[0] - pShots[1]) <= 2) st.add('shotsEven');
          const perGoals = this.result.events.filter((x) => x.type === 'goal' && x.period === e.period);
          if (perGoals.some((x) => x.result === 'PP') && lead !== null && perGoals.filter((x) => x.team === lead).length >= 1 && Math.abs(score[0] - score[1]) === 1) st.add('ppDecides');
          const busy = dom !== null ? (pShots[dom] >= 14 ? other(dom) : null) : null;
          const gStar = busy !== null ? lastGoalie[busy] : null;
          if (gStar) st.add('goalieStar');
          const lose = lead === null ? (dom === null ? null : other(dom)) : other(lead);
          const vv = { ...v, D: dom === null ? ctx.teams[lead ?? 0].city : ctx.teams[dom].city, G: this.name(gStar ?? undefined), B: lose === null ? '' : ctx.teams[lose].city };
          this.push(e.t - 0.004, e.period, PERIOD, 'period', this.cm.say('tk.periodSummary', st, vv));
        }
        lastLineT = e.t;
        continue;
      }

      // Ruhige Phasen und späte enge Spiele
      if (isAttempt(e) || e.type === 'penalty') {
        if (e.t - lastAttemptT >= 170 && quietSaid < 3 && e.t - lastLineT > 60 && e.period <= 3) {
          const tq = lastAttemptT + 140;
          const per = e.period;
          const s = this.baseTags(0); this.timeTags(s, { period: per, clock: e.clock - (e.t - tq) });
          this.push(tq, per, e.clock - (e.t - tq), 'info', this.cm.say('tk.quiet', s, this.teamVars(0)));
          quietSaid++; lastLineT = tq;
        }
      }
      if (!lateSaid && e.period === 3 && e.clock >= 1020 && e.clock <= 1110 && Math.abs(score[0] - score[1]) <= 1 && e.t - lastLineT > 20) {
        lateSaid = true;
        const lead: Side | null = score[0] === score[1] ? null : score[0] > score[1] ? 0 : 1;
        const s = this.baseTags(lead ?? 0); s.add(lead === null ? 'tied' : 'oneGoal');
        const v = { ...this.teamVars(lead ?? 0), SC: `${score[0]}:${score[1]}`, REST: mmss(PERIOD - e.clock) };
        this.push(e.t, 3, e.clock, 'info', this.cm.say('tk.late', s, v));
        lastLineT = e.t;
      }

      if (isAttempt(e)) {
        lastAttemptT = e.t;
        shots[a] += e.type === 'goal' || e.result === 'saved' ? 1 : 0;
        pShots[a] += e.type === 'goal' || e.result === 'saved' ? 1 : 0;
        if (ppOpen && ppOpen.team === a) ppOpen.shots++;
        // Druckphase: viele Abschlüsse in Folge ohne Antwort
        if (run.team === a) run.n++; else { run.team = a; run.n = 1; run.said = false; }
        const gl = goalieAt(e.t);
        const goalie = e.players?.goalie ?? (gl ? gl[b] : lastGoalie[b]) ?? null;
        if (e.players?.goalie) lastGoalie[b] = e.players.goalie;
        const en = !!gl && gl[b] === null;
        const shooter = e.players?.shooter ?? e.players?.scorer ?? '';
        const sp = ctx.players[shooter];
        const tags = new Set(base);
        this.scoreTags(tags, score, a);
        if (e.location) tags.add(e.location);
        if (isPP(e.strength)) tags.add('pp');
        if (isSH(e.strength)) tags.add('sh');
        if (e.strength === '3v3') tags.add('3v3');
        if (en) tags.add('en');
        if (gl && gl[a] === null) tags.add('extraAttacker');
        if (sp?.pos === 'D') tags.add('defender');
        if (run.n >= 4) tags.add('pressure');
        if ((e.xg ?? 0) >= 0.25) tags.add('hugeChance');
        if (goalie && (saves.get(goalie) ?? 0) >= 25) tags.add('busyGoalie');
        if (goalie && (savesRow.get(goalie) ?? 0) >= 12) tags.add('wall');
        if (goalie && (ga.get(goalie) ?? 0) === 0 && e.period === 3) tags.add('shutoutLate');
        const vars: LineVars = { S: this.name(shooter), G: this.name(goalie ?? undefined), SV: goalie ? (saves.get(goalie) ?? 0) + (e.result === 'saved' ? 1 : 0) : 0, SC: `${score[0]}:${score[1]}`, M: Math.floor((e.t) / 60) + 1 };

        if (e.type === 'goal') {
          score[a]++;
          const sc = `${score[0]}:${score[1]}`;
          const d = score[a] - score[b];
          const n = (goalsBy.get(shooter) ?? 0) + 1;
          goalsBy.set(shooter, n);
          if (goalie) { ga.set(goalie, (ga.get(goalie) ?? 0) + 1); savesRow.set(goalie, 0); }
          goalSeq.push(a);
          if (score[0] + score[1] === 1) tags.add('opener');
          if (d === 0) tags.add('equalizer');
          if (d === 1) tags.add(score[b] > 0 || score[0] + score[1] > 1 ? 'goAhead' : 'firstLead');
          if (d === 2) tags.add('extend');
          if (d >= 3) tags.add('bigLead');
          if (d < 0) tags.add('cut');
          if (d === 0 && trailedBy[a] >= 2) tags.add('comeback');
          if (e.period > 3) tags.add('otWinner');
          if (e.result === 'PP') tags.add('ppGoal');
          if (e.result === 'SH') tags.add('shGoal');
          if (n === 2) tags.add('brace');
          if (n === 3) tags.add('hattrick');
          if (n >= 4) tags.add('fourPlus');
          const a1 = e.players?.assist1, a2 = e.players?.assist2;
          if (!a1) tags.add('solo');
          if (sp) {
            if (sp.captain) tags.add('captain');
            if (sp.age <= 20) tags.add('rookie');
            if (sp.age >= 34) tags.add('veteran');
            if (sp.homegrown) tags.add('homegrown');
            if (n === 1 && sp.goals === 0 && sp.gp >= 10 && sp.pos !== 'D' && !tags.has('friendly')) tags.add('firstSeason');
            const seasonNo = sp.goals + n;
            if (seasonNo >= 10 && seasonNo % 5 === 0 && !tags.has('friendly')) tags.add('seasonMark');
            if (sp.gp >= 8 && sp.goals / sp.gp >= 0.4 && !tags.has('friendly')) tags.add('sniper');
            vars.SG = `${seasonNo}.`;
          }
          if (lastGoal && lastGoal.team === b && e.t - lastGoal.t <= 60) tags.add('quickReply');
          if (lastGoal && lastGoal.team === a && e.t - lastGoal.t <= 60) tags.add('quickDouble');
          if (goalSeq.length >= 3 && goalSeq.slice(-3).every((x) => x === a) && score[b] > 0 && d <= 2) tags.add('unanswered3');
          lastGoal = { t: e.t, team: a };
          trailedBy[b] = Math.max(trailedBy[b], score[a] - score[b]);
          if (ppOpen && ppOpen.team === a) ppOpen.goal = true;
          vars.SC = sc; vars.N2 = ordinal(n); vars.GN = n;
          vars.A = a1 ? (a2 ? `${this.name(a1)} und ${this.name(a2)}` : this.name(a1)) : '';
          vars.A1 = this.name(a1);
          vars.SF = this.intro(shooter);
          this.moments.set(e, { tags, vars });
          this.goalLine(e, tags, vars);
          lastLineT = e.t;
          continue;
        }
        if (e.result === 'saved' && goalie) {
          saves.set(goalie, (saves.get(goalie) ?? 0) + 1);
          savesRow.set(goalie, (savesRow.get(goalie) ?? 0) + 1);
        }
        this.moments.set(e, { tags, vars });
        // Ticker: Paraden bei großen Chancen, vergebene Hochkaräter, Druckphasen
        const xg = e.xg ?? 0;
        // K-08 (Szenenprotokoll): Paraden erst ab der Zeitlupen-Schwelle, Druckphasen kommen aus dem Momentum
        const saveXg = this.scenes.length ? COMMENTARY.SLOWMO_XG : 0.12;
        if (e.result === 'saved' && (xg >= saveXg || (e.location === 'rebound' && xg >= saveXg / 2)) && e.t - lastLineT > 6) {
          this.push(e.t, e.period, e.clock, 'save', this.say('tk.save', e), b);
          lastLineT = e.t;
        } else if (e.result === 'missed' && xg >= 0.2 && e.t - lastLineT > 6) {
          this.push(e.t, e.period, e.clock, 'chance', this.say('tk.miss', e), a);
          lastLineT = e.t;
        } else if (!this.scenes.length && run.n >= 6 && !run.said && pressureSaid < 4 && e.t - lastPressure > 240 && e.t - lastLineT > 15) {
          run.said = true; pressureSaid++; lastPressure = e.t;
          this.push(e.t, e.period, e.clock, 'info', this.say('tk.pressure', e, { RUN: run.n }), a);
          lastLineT = e.t;
        }
        continue;
      }

      if (e.type === 'penalty') {
        const off = e.players?.player ?? '';
        const nPen = (penBy.get(off) ?? 0) + 1;
        penBy.set(off, nPen);
        const tags = new Set(base);
        this.scoreTags(tags, score, a);
        if (nPen >= 2) tags.add('repeat');
        // Spielstärke gilt schon nach der Strafe (z. B. 4v5)
        if (e.strength === '3v5') tags.add('twoDown');
        if (ppOpen?.team === a) tags.add('inPP');
        if (ctx.players[off]?.captain) tags.add('captain');
        const inf = e.result ?? 'Foul';
        const vars: LineVars = { X: this.name(off), XF: this.intro(off), INF: inf, INFG: INF_GEN[inf] ?? inf, PT: ctx.teams[b].city, PN: ctx.teams[b].nick, SC: `${score[0]}:${score[1]}` };
        const ps = this.sceneOf(e);
        if (ps) {
          vars.GF = this.name(ps.fouled as string | undefined);
          if (ps.minutes === 5) tags.add('fuenf');
          if (ps.minutes === 4) tags.add('doppel');
          if (ps.angreifer) tags.add('unnoetig');
        }
        this.moments.set(e, { tags, vars });
        const pk = ps && PEN_KEY[ps.kind_ as string];
        const line = (pk && ps?.fouled ? this.cm.try(`tk.penalty.${pk}`, tags, { ...this.teamVars(a), ...vars }) : null) ?? this.say('tk.penalty', e);
        this.push(e.t, e.period, e.clock, 'penalty', line, a);
        if (ps && !ppOpen && this.cm.chance(COMMENTARY.PP_START_CHANCE)) {
          const pt = new Set(this.baseTags(b)); this.timeTags(pt, e); this.scoreTags(pt, score, b);
          if (ps.minutes === 5) pt.add('fuenf'); if (ps.minutes === 4) pt.add('doppel');
          this.push(e.t + 0.2, e.period, e.clock, 'info', this.cm.say('tk.ppStart', pt, { ...this.teamVars(b), PT: ctx.teams[b].city, PN: ctx.teams[b].nick }), b);
        }
        lastLineT = e.t;
        if (!ppOpen) ppOpen = { team: b, from: e.t, shots: 0, goal: false };
        continue;
      }

      if (e.type === 'penaltyEnd') {
        if (ppOpen && ppOpen.team === b) {
          const done = ppOpen;
          ppOpen = null;
          if (!done.goal && e.t - done.from >= 100 && (done.shots >= 4 || done.shots === 0 || this.cm.chance(0.55))) {
            const tags = new Set(this.baseTags(a)); this.timeTags(tags, e);
            if (done.shots >= 4) tags.add('busyPK'); if (done.shots === 0) tags.add('noShots');
            const v = { ...this.teamVars(a), PT: ctx.teams[b].city, PN: ctx.teams[b].nick, PS: done.shots };
            this.push(e.t, e.period, e.clock, 'info', this.cm.say('tk.ppKilled', tags, v), a);
            lastLineT = e.t;
          }
        }
        continue;
      }

      if (e.type === 'hit' && hitsSaid < (ctx.derby ? 4 : 2) && e.t - lastLineT > 40 && this.cm.chance(ctx.derby ? 0.08 : 0.04)) {
        const tags = new Set(base);
        const v = { ...this.teamVars(a), HT: this.name(e.players?.hitter) };
        this.push(e.t, e.period, e.clock, 'info', this.cm.say('tk.hit', tags, v), a);
        hitsSaid++; lastLineT = e.t;
      }
    }

    this.coachAndShootout();
    this.final(trailedBy);
    this.lines.sort((x, y) => x.t - y.t);
  }

  // ------------------------------------------------------------------ Zeitlupe und Ticker aus dem Szenenprotokoll (K-08)

  /**
   * Zeitlupe zu einem Schuss, Tor oder einer Strafe: vom letzten Scheibengewinn bis zum Abschluss, ein Satz je Eintrag.
   * `null`, wenn das Spiel kein Szenenprotokoll hat (bisherige Engine) oder der Eintrag fehlt.
   */
  slowMo(e: MatchEvent): SlowBeat[] | null {
    const i = this.sceneIdx.get(e);
    if (i === undefined) return null;
    const x = this.scenes[i];
    return x.kind === 'penalty' ? this.slowPenalty(e, x) : this.slowShot(e, i);
  }

  private slowShot(e: MatchEvent, i: number): SlowBeat[] {
    const sc = this.scenes, shot = sc[i], a = shot.side, b = other(a);
    const m = this.moments.get(e);
    const base = new Set(m?.tags ?? this.baseTags(a));
    const vars: LineVars = { ...this.teamVars(a), ...(m?.vars ?? {}) };
    const nm = (id: unknown) => this.name(id as string | undefined);
    // Kette rückwärts bis zum Scheibengewinn
    const chain: SceneEntry[] = [];
    let start: SceneEntry | null = null;
    const shots: number[] = [i];
    for (let j = i - 1; j >= 0 && shot.t - sc[j].t <= 40; j--) {
      const s = sc[j];
      const won = s.ausgang === 'gewonnen' || s.ausgang === 'klar_gewonnen';
      if (s.kind === 'schuss') {
        if (s.side === a && sc[shots[0]].nachschuss) { shots.unshift(j); continue; }
        break;
      }
      if (['goal', 'penalty', 'icing', 'abseits', 'unterbrechung', 'festgehalten', 'periodStart'].includes(s.kind)) break;
      if (s.kind === 'konter' && s.side === a) { start = s; break; }
      if (s.kind === 'bully' && s.side === a) { start = s; break; }
      if (s.kind === 'frei' && s.side === a) { start = s; break; }
      if (s.kind === 'einwurf' && s.side === a && won) { start = s; break; }
      if (s.kind === 'aufbau' && s.side === b && !won) { start = s; break; }
      if (s.kind === 'einstieg' && s.side === a && s.falle && won) { start = s; break; }
      if ((s.kind === 'aufbau' || s.kind === 'einstieg') && s.side === a) break;
      if ((s.kind === 'bully' || s.kind === 'frei' || s.kind === 'einwurf') && s.side !== a) break;
      // in der Kette nur Szenen, die den Angriff weitergebracht haben (verlorene ohne Scheibenverlust bleiben weg)
      if (s.kind === 'szene' && s.side === a && (won || s.mismatch)) chain.unshift(s);
    }
    const out: SlowBeat[] = [];
    const tags = new Set(base);
    if (start?.kind === 'konter') tags.add('konter');
    if (start?.kind === 'einstieg') tags.add('falle');
    const say = (key: string, extra: LineVars = {}, t: Set<string> = tags) => this.cm.say(key, t, { ...vars, ...extra });
    if (start) {
      if (start.kind === 'konter') out.push({ kind: 'gewinn', side: a, scene: 'konter', actor: start.starter as string, text: say(`zl.konter.${start.art}`, { ST: nm(start.starter) }) });
      else if (start.kind === 'aufbau') out.push({ kind: 'gewinn', side: a, scene: 'aufbau', actor: start.opp as string, opp: start.actor as string, text: say('zl.gewinn.aufbau', { AK: nm(start.opp), GS: nm(start.actor) }) });
      else {
        const key = start.kind === 'einstieg' ? 'falle' : start.kind;
        // Bully: Zone mitgeben (Mittelkreis, Abwehr- oder Angriffsdrittel) – für die Bewegung auf der Eisfläche
        const where = start.kind === 'bully' ? `bully.${start.zone ?? 'mitte'}` : key;
        out.push({ kind: 'gewinn', side: a, scene: where, actor: start.actor as string, opp: start.opp as string, text: say(`zl.gewinn.${key}`, { AK: nm(start.actor), GS: nm(start.opp) }) });
      }
    }
    const shown = chain.slice(-COMMENTARY.SLOWMO_SCENES);
    shown.forEach((s, k) => {
      const t = new Set(tags);
      if (chain.length - shown.length + k >= 2) t.add('kette3');
      const key = s.mismatch && s.grund ? `zl.unterschied.${s.grund}` : `zl.szene.${s.scene}.${s.ausgang}`;
      const text = this.cm.try(key, t, { ...vars, AK: nm(s.actor), GS: nm(s.opp) }) ?? this.cm.say(`zl.szene.${s.scene}.${s.ausgang}`, t, { ...vars, AK: nm(s.actor), GS: nm(s.opp) });
      if (text) out.push({ kind: 'szene', side: a, actor: s.actor as string, opp: s.opp as string, scene: s.scene as string, outcome: s.ausgang as string, text });
    });
    let blocks = 0;
    shots.forEach((si, n) => {
      const x = sc[si];
      const t = new Set(tags);
      if (x.hoehe) t.add(x.hoehe as string);
      if (x.seite) t.add(x.seite as string);
      if (x.nachschuss) t.add('nachschuss');
      const sz = x.szene as string | null;
      if (sz) t.add(sz === 'slotpass' ? 'slot' : sz);
      // Ausschmückung mit festem Zufall je Schuss (keine Wirkung aufs Spiel)
      const r = new Rng(`zl:${this.ctx.seed}:${x.t}:${x.shooter}`);
      if (r.next() < 0.3) t.add('hart'); else if (r.next() < 0.4) t.add('platziert');
      const torraumWon = chain.some((c) => c.scene === 'torraum' && (c.ausgang === 'gewonnen' || c.ausgang === 'klar_gewonnen'));
      let tip = false;
      if (sz === 'linie' && torraumWon && r.next() < COMMENTARY.DEFLECT_CHANCE_POINT) t.add('abgefaelscht');
      if (sz === 'torraum' && x.passer && r.next() < COMMENTARY.DEFLECT_CHANCE_TIP) { t.add('abgefaelscht'); t.add('tip'); tip = true; }
      const v: LineVars = { S: nm(x.shooter), P: nm(x.passer), G: nm(x.goalie), BL: nm(x.blocker) };
      if (x.nachschuss && n > 0) out.push({ kind: 'nachschuss', side: a, actor: x.shooter as string, text: say('zl.nachschuss', v, t) });
      else if (x.passer && x.passer !== x.shooter && !tip) out.push({ kind: 'pass', side: a, actor: x.passer as string, opp: x.shooter as string, text: this.cm.say('sc.pass', t, { ...vars, ...v }) });
      const art = tip ? 'tip' : sz === 'linie' ? (r.next() < 0.8 ? 'schlagschuss' : 'handgelenk') : (sz === 'quer' || sz === 'slotpass') && r.next() < 0.6 ? 'direkt' : 'handgelenk';
      out.push({ kind: 'schuss', side: a, actor: x.shooter as string, opp: (x.blocker ?? x.goalie) as string | undefined, scene: sz ?? undefined, outcome: art, text: say(`zl.schuss.${art}`, v, t) });
      if (x.ergebnis === 'geblockt' && ++blocks >= 2) t.add('blocked2');
      if ((x.xg as number ?? 0) >= COMMENTARY.SLOWMO_XG) t.add('hugeChance');
      const key = x.ergebnis === 'tor' ? (x.patzer ? 'zl.patzer' : 'zl.tor') : x.ergebnis === 'gehalten' ? 'zl.parade' : x.ergebnis === 'vorbei' ? 'zl.vorbei' : 'zl.geblockt';
      out.push({ kind: 'ausgang', side: x.ergebnis === 'gehalten' || x.ergebnis === 'geblockt' ? b : a, actor: (x.ergebnis === 'geblockt' ? x.blocker : x.ergebnis === 'gehalten' ? x.goalie : x.shooter) as string, scene: x.ergebnis as string, text: say(key, v, t) });
    });
    // Eigenschaft des Torschützen (selten, höchstens einmal je Spieler)
    if (shot.ergebnis === 'tor') {
      const id = shot.shooter as string;
      const tr = (this.ctx.players[id]?.traits ?? []).find((x) => TRAIT_LINES.includes(x));
      if (tr && !this.traitSaid.has(id) && new Rng(`zle:${this.ctx.seed}:${shot.t}`).next() < COMMENTARY.TRAIT_LINE) {
        const text = this.cm.try(`zl.eigenschaft.${tr}`, tags, { ...vars, AK: nm(id) });
        if (text) { this.traitSaid.add(id); out.push({ kind: 'zusatz', side: a, actor: id, text }); }
      }
    }
    return out.filter((x) => x.text);
  }

  private slowPenalty(e: MatchEvent, x: SceneEntry): SlowBeat[] {
    const a = e.team;
    const m = this.moments.get(e);
    const tags = new Set(m?.tags ?? this.baseTags(a));
    const vars: LineVars = { ...this.teamVars(a), ...(m?.vars ?? {}), GF: this.name(x.fouled as string | undefined) };
    const grp = PEN_GROUP[x.kind_ as string] ?? 'halten';
    const out: SlowBeat[] = [];
    if (x.fouled) out.push({ kind: 'foul', side: a, actor: x.player as string, opp: x.fouled as string, text: this.cm.say(`zl.foul.${grp}`, tags, vars) });
    const pf = x.minutes === 5 ? 'zl.pfiff.fuenf' : x.minutes === 4 ? 'zl.pfiff.doppel' : 'sc.whistle';
    out.push({ kind: 'pfiff', side: a, actor: x.player as string, text: this.cm.say(pf, tags, vars) || this.cm.say('sc.whistle', tags, vars) });
    out.push({ kind: 'box', side: a, actor: x.player as string, text: this.cm.say('sc.box', tags, vars) });
    return out.filter((y) => y.text);
  }

  /** Ticker-Zeilen, die nur das Szenenprotokoll kennt: Trainer, Auszeit, Torhüter raus, Momentum, Zustand (P-22), harte Checks, Bully am Ende, 3 gegen 3 */
  private readScenes() {
    const ctx = this.ctx;
    const score: [number, number] = [0, 0];
    let mom = 0, lastMom = -999, hits = 0, fo = 0, state = 0, scoreLines = 0;
    const hitBy = new Map<string, number>();
    const at = (x: SceneEntry, tags: Set<string>) => { this.timeTags(tags, { period: sPeriod(x.t), clock: sClock(x.t) }); return tags; };
    for (const x of this.scenes) {
      const a = x.side;
      const tv = { ...this.teamVars(a), TR: ctx.teams[a].coach ?? '' };
      const t = Math.round(x.t * 100) / 100, per = sPeriod(x.t), clk = sClock(x.t);
      if (x.kind === 'goal') { score[a]++; continue; }
      if (x.kind === 'umstellung' || x.kind === 'auszeit') {
        const tags = at(x, this.baseTags(a)); this.scoreTags(tags, score, a);
        const an = String(x.anlass ?? '');
        tags.add(an.startsWith('drittelpause') ? 'drittelpause' : an);
        const key = x.kind === 'auszeit' ? 'tk.timeout' : `tk.coach.${x.art}`;
        this.push(t, per, clk, 'coach', this.cm.say(key, tags, tv), a);
        continue;
      }
      if (x.kind === 'torhueter_raus' || x.kind === 'torhueter_zurueck') {
        const tags = at(x, this.baseTags(a)); this.scoreTags(tags, score, a);
        const gk = this.result.replay?.ice.find((ic) => ic.t <= x.t + 1 && ic.goalies[a])?.goalies[a] ?? undefined;
        const v = { ...tv, G: this.name(gk ?? undefined), REST: mmss(Math.max(0, 1200 - clk)) };
        this.push(t, per, clk, 'coach', this.cm.say(x.kind === 'torhueter_raus' ? 'tk.pull' : 'tk.goalieBack', tags, v), a);
        continue;
      }
      if (x.kind === 'momentum' && mom < COMMENTARY.MOMENTUM_LINES && x.t - lastMom > COMMENTARY.MOMENTUM_GAP && per <= 3) {
        const tags = at(x, this.baseTags(a)); this.scoreTags(tags, score, a);
        tags.add(a === 0 ? 'heimdruck' : 'gastdruck');
        const line = this.cm.try(`tk.momentum.${x.zone}`, tags, tv);
        if (line) { this.push(t, per, clk, 'info', line, a); mom++; lastMom = x.t; }
        continue;
      }
      // P-22: große Momente des Zustands (Engine markiert höchstens einmal je Mannschaft und Art)
      if (x.kind === 'zustand' && state < COMMENTARY.STATE_LINES && per <= 4) {
        const tags = at(x, this.baseTags(a)); this.scoreTags(tags, score, a);
        const line = this.cm.try(`tk.zustand.${x.art}`, tags, tv);
        if (line) { this.push(t, per, clk, 'info', line, a); state++; }
        continue;
      }
      // P-22 T-5: Spielstand – Rückstand ins Risiko, klare Führung schaltet zurück (Engine markiert je Stufe und Mannschaft einmal)
      if (x.kind === 'spielstand' && scoreLines < COMMENTARY.SCORE_LINES && per <= 4) {
        const tags = at(x, this.baseTags(a)); this.scoreTags(tags, score, a);
        const line = this.cm.try(`tk.spielstand.${x.art}`, tags, tv);
        if (line) { this.push(t, per, clk, 'info', line, a); scoreLines++; }
        continue;
      }
      if (x.kind === 'check' && x.hart) {
        const n = (hitBy.get(x.actor as string) ?? 0) + 1; hitBy.set(x.actor as string, n);
        if (hits < COMMENTARY.HARD_HIT_LINES && this.cm.chance(COMMENTARY.HARD_HIT_CHANCE)) {
          const tags = at(x, this.baseTags(a)); if (n >= 2) tags.add('serie');
          this.push(t, per, clk, 'info', this.cm.say('tk.hardHit', tags, { ...tv, HT: this.name(x.actor as string), NS: nsWord(n) }), a);
          hits++;
        }
        continue;
      }
      if (x.kind === 'bully' && x.zone === 'angriff' && per === 3 && clk >= 1020 && Math.abs(score[0] - score[1]) <= 1 && fo < 2) {
        const tags = at(x, this.baseTags(a)); this.scoreTags(tags, score, a);
        const ice = this.result.replay?.ice.filter((ic) => ic.t <= x.t + 0.5).pop();
        if (ice && ice.goalies[a] === null) tags.add('extraAttacker');
        this.push(t, per, clk, 'info', this.cm.say('tk.faceoffLate', tags, { ...tv, AK: this.name(x.actor as string), GS: this.name(x.opp as string), REST: mmss(1200 - clk) }), a);
        fo++;
        continue;
      }
      if (x.kind === 'ot3v3') {
        const tags = this.baseTags(0); tags.add('ot');
        this.push(t + 1, 4, 1, 'info', this.cm.say('tk.ot3v3', tags, { ...this.teamVars(0), REST: '5:00' }));
      }
    }
  }

  // ------------------------------------------------------------------ einzelne Zeilen

  private pregame() {
    const ctx = this.ctx;
    const s = this.baseTags(0);
    const [h, a] = ctx.teams;
    if (h.place && a.place) {
      if (h.place <= 4 && a.place <= 4) s.add('topGame');
      if (h.place + a.place === 3) s.add('oneTwo');
      if (h.place === 1) s.add('homeLeader');
      if (a.place === 1) s.add('awayLeader');
      if (h.place >= ctx.tableSize - 2 && a.place >= ctx.tableSize - 2) s.add('cellar');
      if (a.place - h.place >= 6) s.add('homeFav');
      if (h.place - a.place >= 6) s.add('awayFav');
    }
    if (h.streak >= 3) s.add('homeHot');
    if (a.streak >= 3) s.add('awayHot');
    if (h.streak <= -3) s.add('homeCold');
    if (a.streak <= -3) s.add('awayCold');
    const v: LineVars = { ...this.teamVars(0), PL: h.place ?? '', OPL: a.place ?? '', HS: Math.abs(h.streak), AS: Math.abs(a.streak) };
    if (ctx.series) {
      const sr = ctx.series;
      s.add('series');
      if (sr.game === 1) s.add('game1');
      const need = Math.ceil(sr.bestOf / 2);
      if (sr.wins[0] === need - 1 && sr.wins[1] === need - 1) s.add('decider');
      else if (sr.wins[0] === need - 1) s.add('homeMatchball');
      else if (sr.wins[1] === need - 1) s.add('awayMatchball');
      v.RND = sr.round; v.GNO = sr.game; v.SER = `${sr.wins[0]}:${sr.wins[1]}`;
    }
    this.push(0, 1, 0, 'period', this.cm.say('tk.intro', s, v));
  }

  private goalLine(e: MatchEvent, tags: Set<string>, vars: LineVars) {
    const main = this.cm.say('tk.goal', tags, { ...this.teamVars(e.team), ...vars });
    // Einordnung nur bei besonderen Toren sicher, sonst gelegentlich
    const strong = ['hattrick', 'fourPlus', 'brace', 'firstSeason', 'seasonMark', 'unanswered3'].some((x) => tags.has(x));
    const add = strong || this.cm.chance(0.4) ? this.cm.try('tk.goalAdd', tags, { ...this.teamVars(e.team), ...vars }) : null;
    const ast = vars.A ? this.cm.say('tk.assist', tags, vars) : this.cm.say('tk.noAssist', tags, vars);
    this.push(e.t, e.period, e.clock, 'goal', [main, add, ast].filter(Boolean).join(' '), e.team);
  }

  /** Coaching-Zeilen der Engine übernehmen, Penaltyschießen neu kommentieren */
  private coachAndShootout() {
    const r = this.result;
    // Coaching-Zeilen der Engine; mit Szenenprotokoll kommen Auszeit, Umstellung und Torhüter raus aus dem Kommentar
    const own = new Set(this.scenes.filter((x) => ['auszeit', 'umstellung', 'torhueter_raus', 'torhueter_zurueck'].includes(x.kind)).map((x) => `${Math.round(x.t)}:${x.side}`));
    for (const t of r.ticker) if (t.type === 'coach' && !own.has(`${t.t}:${t.team}`)) this.lines.push(t);
    const so = r.ticker.filter((t) => t.type === 'shootout');
    if (!so.length || !r.shootout) return;
    const clock = (t: TickerLine) => { const [m, s] = t.clock.split(':').map(Number); return m * 60 + s; };
    const first = so[0];
    const s0 = this.baseTags(0); s0.add('so');
    this.push(first.t, first.period, clock(first), 'shootout', this.cm.say('tk.soStart', s0, this.teamVars(0)));
    const sc: [number, number] = [0, 0];
    const att = r.shootout.attempts;
    att.forEach((x, i) => {
      const line = so[i + 1] ?? so[so.length - 1];
      if (x.scored) sc[x.team]++;
      const tags = this.baseTags(x.team);
      tags.add(x.scored ? 'scored' : 'failed');
      if (i >= 6) tags.add('sudden');
      const v = { ...this.teamVars(x.team), S: this.name(x.shooterId), G: this.name(x.goalieId), SC: `${sc[0]}:${sc[1]}` };
      // Versuche nacheinander zeigen (die Engine setzt alle auf denselben Zeitpunkt)
      this.push(line.t + (i + 1) * SO_GAP, line.period, clock(line), 'shootout', this.cm.say('tk.soAttempt', tags, v), x.team);
    });
  }

  private final(trailedBy: [number, number]) {
    const r = this.result, ctx = this.ctx;
    const endT = Math.max(...r.events.map((e) => e.t), ...r.ticker.map((t) => t.t), ...this.lines.map((l) => l.t)) + 0.5;
    const w: Side = r.score[0] > r.score[1] ? 0 : 1, l = other(w);
    const s = this.baseTags(w);
    s.add(w === 0 ? 'homeWin' : 'awayWin');
    if (r.decidedIn === 'OT') s.add('ot');
    if (r.decidedIn === 'SO') s.add('so');
    const diff = r.score[w] - r.score[l];
    if (r.decidedIn === 'REG' && diff === 1) s.add('oneGoal');
    if (diff >= 4) s.add('blowout');
    if (r.score[l] === 0) s.add('shutout');
    if (trailedBy[w] >= 2) s.add('comeback');
    const pw = ctx.teams[w].place, pl = ctx.teams[l].place;
    if (pw && pl && pw - pl >= 6) s.add('upset');
    if (ctx.series) {
      const need = Math.ceil(ctx.series.bestOf / 2);
      const wins = [...ctx.series.wins]; wins[w]++;
      if (wins[w] >= need) s.add('seriesWon');
      else if (wins[0] === wins[1]) s.add('seriesLevel');
    }
    const goalie = r.playerStats.find((p) => p.team === w && p.shotsAgainst > 0 && p.goalsAgainst === 0)?.playerId;
    const v: LineVars = {
      ...this.teamVars(w), W: ctx.teams[w].city, WN: ctx.teams[w].nick, L: ctx.teams[l].city, LN: ctx.teams[l].nick,
      // Endstand aus Sicht des Siegers, wie im Kommentar üblich
      SC: `${r.score[w]}:${r.score[l]}${r.decidedIn === 'SO' ? ' n.P.' : r.decidedIn === 'OT' ? ' n.V.' : ''}`, G: this.name(goalie), RND: ctx.series?.round ?? '',
    };
    const lastP = Math.max(3, ...r.events.map((e) => e.period));
    this.push(endT, lastP, r.decidedIn === 'REG' ? PERIOD : Math.max(0, ...r.events.filter((e) => e.period === lastP).map((e) => e.clock)), 'period', this.cm.say('tk.final', s, v));
  }
}
