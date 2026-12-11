/**
 * Nachwuchsligen U17/U20 (S-01): leichte Simulation ohne Engine. Drei Stufen (Stufe 3 zweigleisig nach Region),
 * Doppelrunde im Wochenabstand ab dem ersten Spieltag der Profis, Auf-/Abstieg zum Saisonende.
 * Stärke: KI-Vereine aus `club.academy.strength`, Manager-Vereine aus dem echten Kader.
 * Stellschrauben `config/youth.ts` (YOUTH_LEAGUE), Konzept Projekt `jugendarbeit.md`.
 */
import { clubOf } from '../base/update.ts';
import type { Club, LeagueTeam, News, Player, TeamStrength, World, YouthLeague, YouthRow, YouthTeam } from '@ehm/schema';
import { YOUTH_LEAGUE as L, BASIS } from '../config/youth.ts';
import { hash01 } from '../base/calendar.ts';
import { Rng } from '../base/rng.ts';
import { addDays } from '../base/calendar.ts';
import { overall } from '../base/ratings.ts';
import { isHuman } from '../base/managers.ts';
import { addNews } from '../base/news.ts';
import { youthPlayers, TEAM_LABEL, basisStrength, BASIS_TEAMS, noteYouth } from './academy.ts';

const TEAMS: YouthTeam[] = ['u17', 'u20'];
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** Stärke eines Jugendteams aus dem Kader (Manager-Vereine): Stammspieler je Mannschaftsteil, fehlende zählen schwach */
export function rosterStrength(players: Player[]): TeamStrength {
  const pick = (pred: (p: Player) => boolean, n: number) => {
    const xs = players.filter(pred).map(overall).sort((a, b) => b - a).slice(0, n);
    while (xs.length < n) xs.push(30);
    return mean(xs);
  };
  return { off: pick((p) => p.position !== 'G' && p.position !== 'LD' && p.position !== 'RD', 12), def: pick((p) => p.position === 'LD' || p.position === 'RD', 6), g: pick((p) => p.position === 'G', 1) };
}

export function youthTeamStrength(world: World, club: Club, team: LeagueTeam): TeamStrength {
  if (team !== 'u17' && team !== 'u20') return basisStrength(club, team);
  if (isHuman(club)) return rosterStrength(youthPlayers(world, club.id, team).filter((p) => !p.youth?.upUntil));
  return club.academy.strength[team] ?? { off: 60, def: 60, g: 60 };
}
export const strengthValue = (s: TeamStrength) => s.off * 0.45 + s.def * 0.35 + s.g * 0.2;

/** Ligen einer Saison aus den Stufen der Vereine aufbauen (Tabellen leer) */
export function buildYouthLeagues(world: World, season: number): World {
  const clubs = world.clubs.filter((c) => c.matchplan);
  const leagues: YouthLeague[] = [];
  for (const team of TEAMS) {
    for (const tier of [1, 2, 3]) {
      const members = clubs.filter((c) => c.academy.tiers[team] === tier);
      const groups = tier === 3 ? [['Nord', members.filter((c) => c.region === 'north')], ['Süd', members.filter((c) => c.region !== 'north')]] as const : [['', members]] as const;
      for (const [group, list] of groups) {
        if (list.length < 2) continue;
        leagues.push({ team, tier, group, rows: list.map((c) => ({ clubId: c.id, gp: 0, w: 0, l: 0, gf: 0, ga: 0, pts: 0 })), played: 0, rounds: 2 * (list.length - 1) + (list.length % 2), recent: [] });
      }
    }
  }
  leagues.push(...basisLeagues(world));
  const champions = world.youth?.champions ?? [];
  return { ...world, youth: { season, leagues, champions } };
}

/** Name einer Nachwuchsliga für die Anzeige */
export function youthLeagueName(lg: YouthLeague): string {
  if (lg.team === 'u15') return `${lg.tier}. Deutsche Nachwuchsliga U15`;
  if (lg.team === 'u17' || lg.team === 'u20') return `Nachwuchsliga ${TEAM_LABEL[lg.team]} · Stufe ${lg.tier}${lg.group ? ` ${lg.group}` : ''}`;
  return `${TEAM_LABEL[lg.team]} · Region ${lg.group}`;
}

/**
 * Basis-Ligen (S-01b, Entscheidungen 14/17): nur das erste Team je Altersklasse.
 * U9–U13 regional (Staffeln à etwa 8 je Region, feste Einteilung je Verein), U15 deutschlandweit in vier Ligen nach Stärke.
 */
function basisLeagues(world: World): YouthLeague[] {
  const clubs = world.clubs.filter((c) => c.matchplan);
  const make = (team: LeagueTeam, tier: number, group: string, list: Club[]): YouthLeague =>
    ({ team, tier, group, rows: list.map((c) => ({ clubId: c.id, gp: 0, w: 0, l: 0, gf: 0, ga: 0, pts: 0 })), played: 0, rounds: 2 * (list.length - 1) + (list.length % 2), recent: [] });
  const out: YouthLeague[] = [];
  for (const team of ['u9', 'u11', 'u13'] as const) {
    for (const [region, label] of [['north', 'Nord'], ['south', 'Süd']] as const) {
      const list = clubs.filter((c) => (c.region === 'north') === (region === 'north')).sort((a, b) => hash01(`region:${a.id}`) - hash01(`region:${b.id}`));
      const n = Math.max(1, Math.round(list.length / BASIS.REGIONAL_SIZE));
      for (let g = 0; g < n; g++) {
        const part = list.filter((_, i) => i % n === g);
        if (part.length >= 2) out.push(make(team, 0, `${label} ${g + 1}`, part));
      }
    }
  }
  const ranked = [...clubs].sort((a, b) => strengthValue(basisStrength(b, 'u15')) - strengthValue(basisStrength(a, 'u15')));
  const k = BASIS.U15_LEAGUES;
  for (let t = 0; t < k; t++) {
    const part = ranked.slice(Math.round((t * ranked.length) / k), Math.round(((t + 1) * ranked.length) / k));
    if (part.length >= 2) out.push(make('u15', t + 1, '', part));
  }
  return out;
}

/** Basis-Ligen nachrüsten (Spielstände aus S-01a): fehlen sie in der laufenden Saison, werden sie ergänzt */
export function ensureBasisLeagues(world: World): World {
  const y = world.youth;
  if (!y || y.leagues.some((l) => l.team === 'u15')) return world;
  return { ...world, youth: { ...y, leagues: [...y.leagues, ...basisLeagues(world)] } };
}

/** Stufen beim ersten Aufbau nach Stärke verteilen (Stufe 1 und 2 feste Größe, Rest Stufe 3) */
export function seedTiers(world: World): World {
  const clubs = world.clubs.filter((c) => c.matchplan);
  const tiers = new Map<string, { u17: number; u20: number }>();
  for (const team of TEAMS) {
    const ranked = [...clubs].sort((a, b) => strengthValue(youthTeamStrength(world, b, team)) - strengthValue(youthTeamStrength(world, a, team)));
    ranked.forEach((c, i) => {
      const t = i < L.SIZES[0] ? 1 : i < L.SIZES[0] + L.SIZES[1] ? 2 : 3;
      tiers.set(c.id, { ...(tiers.get(c.id) ?? { u17: 3, u20: 3 }), [team]: t });
    });
  }
  return { ...world, clubs: world.clubs.map((c) => (tiers.has(c.id) ? { ...c, academy: { ...c.academy, tiers: tiers.get(c.id)! } } : c)) };
}

/** Paarungen einer Runde (Kreisverfahren, Rückrunde mit getauschtem Heimrecht) */
function pairings(n: number, round: number): [number, number][] {
  const m = n % 2 ? n + 1 : n;
  const half = m - 1;
  const r = round % half;
  const second = round >= half;
  const idx = Array.from({ length: m }, (_, i) => i);
  const rot = [idx[0], ...idx.slice(1).map((_, i) => idx[1 + ((i + r) % (m - 1))])];
  const out: [number, number][] = [];
  for (let i = 0; i < m / 2; i++) {
    const a = rot[i], b = rot[m - 1 - i];
    if (a >= n || b >= n) continue;
    const [h, aw] = (i + r) % 2 ? [b, a] : [a, b];
    out.push(second ? [aw, h] : [h, aw]);
  }
  return out;
}

const poisson = (rng: Rng, lambda: number) => {
  const l = Math.exp(-lambda);
  let k = 0, p = 1;
  do { k++; p *= rng.next(); } while (p > l && k < 15);
  return k - 1;
};

/** Datum des Spieltags `i` (wöchentlich ab dem ersten Profi-Spieltag der Saison) */
export function youthRoundDate(world: World, i: number): string {
  const first = world.competitions.flatMap((c) => c.fixtures.filter((f) => f.day === 1).map((f) => f.date)).sort()[0] ?? `${world.youth?.season ?? world.season}-09-20`;
  return addDays(first, 7 * i + 1);
}

/** Fällige Spieltage aller Nachwuchsligen bis `date` spielen (Statistik der Manager-Spieler, Ergebnisse) */
export function playYouthRounds(world: World, date: string): World {
  const y = world.youth;
  if (!y || y.season !== world.season || !y.leagues.some((l) => l.played < l.rounds && youthRoundDate(world, l.played) <= date)) return world;
  const clubById = new Map(world.clubs.map((c) => [c.id, c]));
  const str = new Map<string, number>();
  const sv = (clubId: string, team: LeagueTeam) => {
    const k = `${team}:${clubId}`;
    if (!str.has(k)) str.set(k, strengthValue(youthTeamStrength(world, clubById.get(clubId)!, team)));
    return str.get(k)!;
  };
  const scored: { clubId: string; team: YouthTeam; goals: number }[] = [];
  const leagues = y.leagues.map((lg) => {
    let { played } = lg;
    const rows = new Map(lg.rows.map((r) => [r.clubId, { ...r }]));
    const recent = [...lg.recent];
    while (played < lg.rounds && youthRoundDate(world, played) <= date) {
      const rng = new Rng(`${world.seed}:jugend:${y.season}:${lg.team}:${lg.tier}:${lg.group}:${played}`);
      const when = youthRoundDate(world, played);
      for (const [hi, ai] of pairings(lg.rows.length, played)) {
        const h = lg.rows[hi].clubId, a = lg.rows[ai].clubId;
        const d = (sv(h, lg.team) - sv(a, lg.team)) / 10;
        let gh = poisson(rng, Math.max(0.4, L.GOALS * Math.exp(L.DIFF_PER_10 * d + L.HOME)));
        let ga = poisson(rng, Math.max(0.4, L.GOALS * Math.exp(-L.DIFF_PER_10 * d)));
        let ot = false;
        if (gh === ga) { ot = true; if (rng.next() < 1 / (1 + Math.exp(-L.DIFF_PER_10 * d * 2))) gh++; else ga++; }
        const rh = rows.get(h)!, ra = rows.get(a)!;
        const hw = gh > ga;
        Object.assign(rh, { gp: rh.gp + 1, gf: rh.gf + gh, ga: rh.ga + ga, w: rh.w + (hw ? 1 : 0), l: rh.l + (hw ? 0 : 1), pts: rh.pts + (hw ? (ot ? L.OT_WIN : L.WIN) : ot ? L.OT_LOSS : 0) });
        Object.assign(ra, { gp: ra.gp + 1, gf: ra.gf + ga, ga: ra.ga + gh, w: ra.w + (hw ? 0 : 1), l: ra.l + (hw ? 1 : 0), pts: ra.pts + (hw ? (ot ? L.OT_LOSS : 0) : ot ? L.OT_WIN : L.WIN) });
        for (const [cid, opp, home, gf, gaa] of [[h, a, true, gh, ga], [a, h, false, ga, gh]] as const) {
          if (!isHuman(clubById.get(cid))) continue;
          recent.push({ date: when, opp, home, gf, ga: gaa });
          if (lg.team === 'u17' || lg.team === 'u20') scored.push({ clubId: cid, team: lg.team, goals: gf });
        }
      }
      played++;
    }
    return { ...lg, played, rows: lg.rows.map((r) => rows.get(r.clubId)!), recent: recent.slice(-10) };
  });
  let w: World = { ...world, youth: { ...y, leagues } };
  if (scored.length) w = creditYouthStats(w, scored);
  return w;
}

/** Tore und Vorlagen der Manager-Jugendspieler verteilen (nach Offensivstärke, deterministisch) */
function creditYouthStats(world: World, games: { clubId: string; team: YouthTeam; goals: number }[]): World {
  const stats = new Map<string, { gp: number; g: number; a: number }>();
  for (const [i, gm] of games.entries()) {
    const roster = youthPlayers(world, gm.clubId, gm.team).filter((p) => !p.youth?.upUntil);
    const skaters = roster.filter((p) => p.position !== 'G').sort((a, b) => overall(b) - overall(a)).slice(0, 18);
    for (const p of skaters.concat(roster.filter((p) => p.position === 'G').sort((a, b) => overall(b) - overall(a)).slice(0, 1))) {
      const s = stats.get(p.id) ?? { gp: 0, g: 0, a: 0 };
      s.gp++;
      stats.set(p.id, s);
    }
    const rng = new Rng(`${world.seed}:jugendtore:${world.date}:${gm.clubId}:${gm.team}:${i}`);
    const weight = (p: Player) => Math.max(1, p.skater.shotAccuracy + p.skater.puckHandling - 60) * (p.position === 'LD' || p.position === 'RD' ? 0.4 : 1);
    const total = skaters.reduce((t, p) => t + weight(p), 0);
    const draw = () => { let r = rng.next() * total; for (const p of skaters) { r -= weight(p); if (r <= 0) return p; } return skaters[0]; };
    for (let k = 0; k < gm.goals && skaters.length; k++) {
      const scorer = draw();
      stats.get(scorer.id)!.g++;
      for (let j = 0; j < 2; j++) { const as = draw(); if (as.id !== scorer.id && rng.next() < 0.8) stats.get(as.id)!.a++; }
    }
  }
  return { ...world, players: world.players.map((p) => { const s = stats.get(p.id); return s && p.youth ? { ...p, youth: { ...p.youth, gp: p.youth.gp + s.gp, g: p.youth.g + s.g, a: p.youth.a + s.a } } : p; }) };
}

export const sortRows = (rows: YouthRow[]) => [...rows].sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf);

/** Saisonende der Nachwuchsligen: Meister, Auf-/Abstieg (neue Stufen), Meldungen für Manager-Vereine */
export function finishYouthSeason(world: World, date: string): World {
  const y = world.youth;
  if (!y || y.season !== world.season) return world;
  let w = playYouthRounds(world, '9999-12-31');
  const yy = w.youth!;
  const tiers = new Map(w.clubs.map((c) => [c.id, { ...c.academy.tiers }]));
  const champions = [...yy.champions];
  const news: News[] = [];
  const human = (id: string) => isHuman(clubOf(w, id));
  const label = (lg: YouthLeague) => youthLeagueName(lg);
  const rep = new Map<string, number>();
  const notes: { clubId: string; text: string }[] = [];
  for (const lg of yy.leagues) {
    const table = sortRows(lg.rows);
    champions.push({ season: yy.season, team: lg.team, tier: lg.tier, group: lg.group, clubId: table[0].clubId });
    rep.set(table[0].clubId, (rep.get(table[0].clubId) ?? 0) + BASIS.TITLE_REP);
    if (human(table[0].clubId)) { news.push({ date, kind: 'info', mine: true, topic: 'youth.big', text: `Meister! Die ${label(lg)} geht an euch.` }); notes.push({ clubId: table[0].clubId, text: `Die ${TEAM_LABEL[lg.team]} gewinnt die ${label(lg)}.` }); }
    if (lg.team !== 'u17' && lg.team !== 'u20') continue;
    const up = lg.tier > 1 ? table.slice(0, lg.tier === 3 ? 1 : L.MOVES) : [];
    const down = lg.tier < 3 ? table.slice(-L.MOVES) : [];
    for (const r of up) { tiers.get(r.clubId)![lg.team] = lg.tier - 1; if (human(r.clubId)) news.push({ date, kind: 'info', mine: true, topic: 'youth', text: `Aufstieg: Eure ${TEAM_LABEL[lg.team]} spielt nächste Saison in Stufe ${lg.tier - 1}.` }); }
    for (const r of down) { tiers.get(r.clubId)![lg.team] = lg.tier + 1; if (human(r.clubId)) news.push({ date, kind: 'info', mine: true, topic: 'youth.big', text: `Abstieg: Eure ${TEAM_LABEL[lg.team]} muss in Stufe ${lg.tier + 1}.` }); }
  }
  w = { ...w, clubs: w.clubs.map((c) => (tiers.has(c.id) ? { ...c, academy: { ...c.academy, tiers: tiers.get(c.id)!, reputation: Math.min(20, c.academy.reputation + (rep.get(c.id) ?? 0)) } } : c)), youth: { ...yy, champions: champions.slice(-300) } };
  for (const n of notes) w = noteYouth(w, n.clubId, date, 'jugendMeister', 'Nachwuchs-Meister', n.text, 'good');
  return addNews(w, news);
}

/** Liga und Tabelle eines Vereins und Teams */
export const youthLeagueOf = (world: World, clubId: string, team: LeagueTeam) => world.youth?.leagues.find((l) => l.team === team && l.rows.some((r) => r.clubId === clubId)) ?? null;
