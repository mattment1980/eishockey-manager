/**
 * Statistik-Bericht des Welt-Laufs (T-14 Abdeckungsliste Schicht 2, D1): zählt aus den Hauptrundenspielen jeder Saison die
 * Spielstatistik, die der Spieler sieht – Schüsse, Blocks, Strafen, Überzahl, Vorlagen, Scorer, Eiszeit, Bullys, Zu-null –
 * und die Info-Zeilen ohne Band (E-C1). Liga 3: Scorer-Kennzahlen je Staffel auf 14 Teams und 52 Spiele hochgerechnet (E-B5).
 * Reines Messen, ändert nichts am Spiel. Ergebnis je Liga: `st` (Kennzahlen mit Band in `analyse.ts`, Schlüssel `st*`),
 * `info` (ohne Band) und `checks` (Summenregeln, Zahl der Verstöße).
 */
import { isDefenseman } from '@ehm/core';
import type { MatchResult } from '@ehm/core';
import type { Fixture, Player, World } from '@ehm/schema';

export type StatLg = { st: Record<string, number>; info: Record<string, number>; checks: Record<string, number> };

type Tm = {
  teamGames: number; games: number; att: number; sog: number; missed: number; blockedOwn: number; blocks: number; goals: number;
  minors: number; majors: number; ppOpp: number; ppGoals: number; shGoals: number; fo: number; so: number; shutouts: number;
  hits: number; xg: number; give: number; take: number; bo: number; boClean: number; ent: number; entOk: number; dumps: number; dumpsOk: number;
  oz: number; per: number[]; en: number; comeback: number; trail2: number; soAtt: number; soGoals: number; timeouts: number;
  lineGoals: number[]; momSame: number; momOpp: number; momBase: number; secs: number;
};
type Pl = { pos: 'F' | 'D' | 'G'; gp: number; g: number; a: number; toi: number };
type Grp = { teams: Set<string>; teamGames: number; pl: Map<string, Pl> };

const tm = (): Tm => ({
  teamGames: 0, games: 0, att: 0, sog: 0, missed: 0, blockedOwn: 0, blocks: 0, goals: 0, minors: 0, majors: 0, ppOpp: 0, ppGoals: 0, shGoals: 0,
  fo: 0, so: 0, shutouts: 0, hits: 0, xg: 0, give: 0, take: 0, bo: 0, boClean: 0, ent: 0, entOk: 0, dumps: 0, dumpsOk: 0, oz: 0,
  per: [0, 0, 0, 0], en: 0, comeback: 0, trail2: 0, soAtt: 0, soGoals: 0, timeouts: 0, lineGoals: [0, 0, 0, 0], momSame: 0, momOpp: 0, momBase: 0, secs: 0,
});

/** Referenzgröße der Bänder: 14 Teams, 52 Hauptrundenspiele (DEL, DEL2, Oberliga Süd) */
const REF_TEAMS = 14, REF_GAMES = 52;
/** Fenster für Momentum: Tore in den 2 Minuten nach einem Tor (E-C3) */
const MOM_WINDOW = 120;
const PEN_MIN = /– (\d+)(?:\+(\d+))? Minuten/;

export function statCollector(levels: number[]) {
  const T: Record<number, Tm> = {};
  const G: Record<number, Map<string, Grp>> = {};
  const checks: Record<number, Record<string, number>> = {};
  for (const lv of levels) { T[lv] = tm(); G[lv] = new Map(); checks[lv] = { games: 0, shots: 0, blocks: 0, periods: 0, goalie: 0, assists: 0 }; }

  function game(world: World, byId: Map<string, Player>, f: Fixture, lv: number, res: MatchResult) {
    if (f.stage !== 'regular' || res.synthetic) return;
    const t = T[lv], ck = checks[lv];
    const leagueId = world.clubs.find((c) => c.id === f.home)?.leagueId ?? '?';
    const grp = G[lv].get(leagueId) ?? { teams: new Set<string>(), teamGames: 0, pl: new Map<string, Pl>() };
    G[lv].set(leagueId, grp);
    grp.teams.add(f.home); grp.teams.add(f.away); grp.teamGames += 2;
    t.games++; t.teamGames += 2; ck.games++;
    const [h, a] = res.teamStats;
    for (const [s, o] of [[h, a], [a, h]] as const) {
      t.att += s.shotAttempts; t.sog += s.shotsOnGoal; t.missed += s.shotsMissed; t.blockedOwn += s.shotsBlocked; t.blocks += s.blocks;
      t.ppOpp += s.powerPlays; t.ppGoals += s.powerPlayGoals; t.shGoals += s.shortHandedGoals; t.fo += s.faceoffsWon;
      t.hits += s.hits; t.xg += s.xg; t.give += s.giveaways; t.take += s.takeaways; t.bo += s.breakouts; t.boClean += s.breakoutsClean;
      t.ent += s.entriesControlled; t.entOk += s.entriesControlledSuccess; t.dumps += s.dumpIns; t.dumpsOk += s.dumpInsRecovered; t.oz += s.ozoneTime;
      if (s.shotAttempts !== s.shotsOnGoal + s.shotsMissed + s.shotsBlocked) ck.shots++;
      if (s.shotsBlocked !== o.blocks) ck.blocks++;
    }
    const soGoal = res.decidedIn === 'SO' ? 1 : 0;
    const goals = res.score[0] + res.score[1] - soGoal;
    t.goals += goals;
    if (res.decidedIn === 'SO') t.so++;
    res.periodScores.forEach((p, i) => { t.per[Math.min(3, i)] += p[0] + p[1]; });
    if (res.periodScores.reduce((x, p) => x + p[0] + p[1], 0) !== goals) ck.periods++;
    t.en += res.emptyNetGoals[0] + res.emptyNetGoals[1];
    for (const ls of res.lineStats) ls.lines.forEach((u, i) => { if (i < 4) t.lineGoals[i] += u.goalsFor; });
    if (res.shootout) { t.soAtt += res.shootout.attempts.length; t.soGoals += res.shootout.attempts.filter((x) => x.scored).length; }
    for (const l of res.ticker) {
      if (l.type === 'coach' && l.text.startsWith('Auszeit')) t.timeouts++;
      if (l.type !== 'penalty') continue;
      const m = PEN_MIN.exec(l.text);
      const min = m ? Number(m[1]) + (m[2] ? Number(m[2]) : 0) : 2;
      if (min === 2) t.minors++; else if (min === 4) t.minors += 2; else if (min === 5) t.majors++;
    }
    // Zu-null: ein Torhüter hat das ganze Spiel ohne Gegentor bestritten
    for (const side of [0, 1] as const) {
      const gk = res.playerStats.filter((p) => p.team === side && p.shotsAgainst + p.goalsAgainst > 0 && byId.get(p.playerId)?.position === 'G');
      if (gk.length === 1 && gk[0].goalsAgainst === 0) t.shutouts++;
      for (const p of gk) if (p.saves + p.goalsAgainst !== p.shotsAgainst) ck.goalie++;
    }
    // Wende nach 2+ Toren Rückstand; Momentum (Tore in 2 min nach einem Tor)
    const gl = res.events.filter((e) => e.type === 'goal').sort((x, y) => x.t - y.t);
    const winner = res.score[0] > res.score[1] ? 0 : 1;
    let d = 0, worst = 0;
    for (const e of gl) { d += e.team === winner ? 1 : -1; worst = Math.min(worst, d); }
    if (worst <= -2) t.comeback++;
    {
      let dd = 0, minD = [0, 0];
      for (const e of gl) { dd += e.team === 0 ? 1 : -1; minD = [Math.min(minD[0], dd), Math.min(minD[1], -dd)]; }
      t.trail2 += (minD[0] <= -2 ? 1 : 0) + (minD[1] <= -2 ? 1 : 0);
    }
    const reg = 3600;
    t.secs += reg;
    for (const e of gl) {
      if (e.t > reg - MOM_WINDOW) continue;
      t.momBase++;
      if (gl.some((x) => x !== e && x.t > e.t && x.t <= e.t + MOM_WINDOW && x.team === e.team)) t.momSame++;
      if (gl.some((x) => x.t > e.t && x.t <= e.t + MOM_WINDOW && x.team !== e.team)) t.momOpp++;
    }
    let ast = 0;
    for (const p of res.playerStats) {
      ast += p.assists;
      const pl = byId.get(p.playerId);
      if (!pl || pl.position === 'G') continue;
      const x = grp.pl.get(p.playerId) ?? { pos: isDefenseman(pl) ? 'D' as const : 'F' as const, gp: 0, g: 0, a: 0, toi: 0 };
      x.gp++; x.g += p.goals; x.a += p.assists; x.toi += p.toi;
      grp.pl.set(p.playerId, x);
    }
    if (ast > 2 * goals) ck.assists++;
  }

  function end(lv: number): StatLg {
    const t = T[lv], tg = Math.max(1, t.teamGames), g = Math.max(1, t.games);
    const st: Record<string, number> = {
      stAtt: t.att / tg, stSog: t.sog / tg, stOnTarget: (100 * t.sog) / Math.max(1, t.att), stBlocks: t.blocks / tg,
      stShPct: (100 * t.goals) / Math.max(1, t.sog), stMinors: t.minors / tg, stPpOpp: t.ppOpp / tg,
      stPpPct: (100 * t.ppGoals) / Math.max(1, t.ppOpp), stPpShare: (100 * t.ppGoals) / Math.max(1, t.goals),
      stSo: (100 * t.so) / g, stFo: t.fo / g, stShutout: (100 * t.shutouts) / tg,
    };
    // Scorer und Eiszeit je Staffel, auf 14 Teams und 52 Spiele hochgerechnet (E-B5), dann Mittel der Staffeln
    const per: Record<string, number[]> = {};
    const push = (k: string, v: number) => (per[k] ??= []).push(v);
    let goalsAll = 0, goalsD = 0, astAll = 0;
    for (const grp of G[lv].values()) {
      const nT = grp.teams.size, gpt = grp.teamGames / Math.max(1, nT), fG = REF_GAMES / Math.max(1, gpt), fT = REF_TEAMS / Math.max(1, nT);
      const ps = [...grp.pl.values()];
      for (const p of ps) { goalsAll += p.g; astAll += p.a; if (p.pos === 'D') goalsD += p.g; }
      const pts = ps.map((p) => (p.g + p.a) * fG).sort((x, y) => y - x);
      const gls = ps.map((p) => p.g * fG).sort((x, y) => y - x);
      push('stTop', pts[0] ?? NaN);
      push('stTop10', pts.slice(0, 10).reduce((x, y) => x + y, 0) / Math.max(1, Math.min(10, pts.length)));
      push('stP50', pts.filter((x) => x >= 50).length * fT);
      push('stP40', pts.filter((x) => x >= 40).length * fT);
      push('stTopG', gls[0] ?? NaN);
      push('stG20', gls.filter((x) => x >= 20).length * fT);
      push('stBestD', Math.max(0, ...ps.filter((p) => p.pos === 'D').map((p) => (p.g + p.a) * fG)));
      const regular = (pos: 'F' | 'D') => ps.filter((p) => p.pos === pos && p.gp >= 40 / fG).map((p) => p.toi / p.gp / 60).sort((x, y) => y - x);
      for (const pos of ['F', 'D'] as const) {
        const r = regular(pos);
        push(pos === 'F' ? 'stToiFTop' : 'stToiDTop', r.slice(0, 3).reduce((x, y) => x + y, 0) / Math.max(1, Math.min(3, r.length)));
        push(pos === 'F' ? 'stToiFMed' : 'stToiDMed', r.length ? r[Math.floor(r.length / 2)] : NaN);
      }
    }
    for (const [k, xs] of Object.entries(per)) st[k] = xs.reduce((x, y) => x + y, 0) / xs.length;
    st.stApg = astAll / Math.max(1, goalsAll);
    st.stDShare = (100 * goalsD) / Math.max(1, goalsAll);
    // Momentum: Erwartung aus der normalen Torrate je Team (Poisson, 2 Minuten)
    const rate = t.goals / Math.max(1, t.secs * 2);
    const expect = 100 * (1 - Math.exp(-rate * MOM_WINDOW));
    const lg = t.lineGoals.reduce((x, y) => x + y, 0) || 1;
    const info: Record<string, number> = {
      hits: t.hits / tg, xg: t.xg / tg, giveaways: t.give / tg, takeaways: t.take / tg,
      breakoutClean: (100 * t.boClean) / Math.max(1, t.bo), entriesCtl: t.ent / tg, entriesOk: (100 * t.entOk) / Math.max(1, t.ent),
      dumpIns: t.dumps / tg, dumpsRecovered: (100 * t.dumpsOk) / Math.max(1, t.dumps), ozoneMin: t.oz / tg / 60,
      goalsP1: (100 * t.per[0]) / Math.max(1, t.goals), goalsP2: (100 * t.per[1]) / Math.max(1, t.goals), goalsP3: (100 * t.per[2]) / Math.max(1, t.goals), goalsOT: (100 * t.per[3]) / Math.max(1, t.goals),
      enGoals: t.en / g, majors: t.majors / tg, shGoals: t.shGoals / tg,
      comebackOfTrail2: (100 * t.comeback) / Math.max(1, t.trail2), soConv: (100 * t.soGoals) / Math.max(1, t.soAtt), timeouts: t.timeouts / g,
      line1: (100 * t.lineGoals[0]) / lg, line2: (100 * t.lineGoals[1]) / lg, line3: (100 * t.lineGoals[2]) / lg, line4: (100 * t.lineGoals[3]) / lg,
      momSame: (100 * t.momSame) / Math.max(1, t.momBase), momOpp: (100 * t.momOpp) / Math.max(1, t.momBase), momExpect: expect,
    };
    return { st, info, checks: { ...checks[lv] } };
  }

  return { game, end };
}

/** Bezeichnungen der Info-Zeilen (ohne Band, E-C1) für die Ausgabe */
export const STAT_INFO: [string, string, string][] = [
  ['hits', 'Checks je Team und Spiel', ''], ['xg', 'xG je Team und Spiel', ''], ['giveaways', 'Puckverluste je Team und Spiel', ''],
  ['takeaways', 'Puckgewinne je Team und Spiel', ''], ['breakoutClean', 'Breakout sauber', '%'], ['entriesCtl', 'Kontrollierte Eintritte je Team und Spiel', ''],
  ['entriesOk', 'Kontrollierte Eintritte erfolgreich', '%'], ['dumpIns', 'Dump-ins je Team und Spiel', ''], ['dumpsRecovered', 'Dump-ins zurückerobert', '%'],
  ['ozoneMin', 'Zeit in der Angriffszone je Team (min)', ''], ['goalsP1', 'Anteil Tore 1. Drittel', '%'], ['goalsP2', 'Anteil Tore 2. Drittel', '%'],
  ['goalsP3', 'Anteil Tore 3. Drittel', '%'], ['goalsOT', 'Anteil Tore Verlängerung', '%'], ['enGoals', 'Tore ins leere Tor je Spiel', ''],
  ['majors', 'Große Strafen je Team und Spiel', ''], ['shGoals', 'Unterzahltore je Team und Spiel', ''],
  ['comebackOfTrail2', 'Siege nach 2+ Toren Rückstand (Anteil der Teams mit 2+ Rückstand)', '%'], ['soConv', 'Trefferquote im Penaltyschießen', '%'],
  ['timeouts', 'Auszeiten je Spiel', ''], ['line1', 'Anteil Tore 1. Reihe (5 gegen 5)', '%'], ['line2', 'Anteil Tore 2. Reihe', '%'],
  ['line3', 'Anteil Tore 3. Reihe', '%'], ['line4', 'Anteil Tore 4. Reihe', '%'],
  ['momSame', 'Momentum: nach einem Tor trifft dasselbe Team binnen 2 min', '%'], ['momOpp', 'Momentum: nach einem Tor trifft der Gegner binnen 2 min', '%'],
  ['momExpect', 'Momentum: Erwartung aus der Torrate (2 min)', '%'],
];
