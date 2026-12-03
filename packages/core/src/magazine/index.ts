/**
 * Magazin „Eiszeit“ (L-02): monatliche Ausgabe für jeden Manager-Verein (Ausgabe 0 = Saisonvorschau, preview.ts).
 * Erscheint am Monatsende (September bis April) und als Playoff-/Abschlussausgabe; gespeichert als Schnappschuss
 * am Verein (club.magazine). Rein darstellend – keine Wirkung auf Werte. Konzept: Projekt magazin-eiszeit.md.
 */
import { youthRubric } from './youthRubric.ts';
import { stadiumRubric } from './stadiumRubric.ts';
export { youthRubric, stadiumRubric };
import type { World, Club, Player, Staff, MagazineIssue, MagazineStar, MagazineRank, ClubMagazine, TraitId } from '@ehm/schema';
import { ClubMagazineSchema } from '@ehm/schema';
import { MAGAZINE_CFG as M } from '../config/magazine.ts';
import { isHuman } from '../managers.ts';
import { compOf } from '../leagues.ts';
import { addDays, formatMonth, hash01, monthKey, nextMonth } from '../calendar.ts';
import { seasonPreview } from '../preview.ts';
import { captainOf } from '../chemistry.ts';
import { injuryStatus } from '../injuries.ts';
import { overall } from '../ratings.ts';
import { updateClub } from '../update.ts';
import { fmtNum } from '../format.ts';
import { MAGAZINE_BLOCKS, COLUMNISTS, COLUMN_NAMES, PORTRAITS } from '../content/magazine/index.ts';
import { monthFacts, nextGames, gradesBetween, expectedPpg, streaksOf, clubGames, pointsFor, type Facts, type TeamMonth, type PlayerMonth } from './facts.ts';
import { Writer, de, type Vars, type Ctx } from './text.ts';

export { MAGAZINE_BLOCKS } from '../content/magazine/index.ts';
export { placeholders, condOk, fill as fillMagazine } from './text.ts';

const MONTH_NAME = (month: string) => formatMonth(month).split(' ')[0];
const lastDayOf = (month: string) => addDays(`${nextMonth(month)}-01`, -1);
const name = (p: Player | Staff) => `${p.firstName} ${p.lastName}`;

// ---------------------------------------------------------------- Ablauf

/** Magazin des Vereins (alte Spielstände: leer) */
export const magazineOf = (club: Club): ClubMagazine => club.magazine ?? ClubMagazineSchema.parse({});

/**
 * Vor einem Spieltag: fehlende Monatsausgaben der Manager-Vereine erscheinen (für jeden abgeschlossenen Monat
 * mit Spielen vor `date`). Ausgaben erscheinen nur in den Monaten MAGAZINE_CFG.MONTHS.
 */
export function runMagazines(world: World, date: string): World {
  let w = world;
  for (const club of world.clubs.filter(isHuman)) w = publishPending(w, club.id, monthKey(date), false);
  return w;
}

/** Saisonende: offene Monatsausgaben und die Playoff-/Abschlussausgabe */
export function finishMagazines(world: World): World {
  let w = world;
  for (const club of world.clubs.filter(isHuman)) {
    const comp = compOf(w, club.id);
    if (!comp) continue;
    const last = comp.fixtures.filter((f) => f.result).map((f) => f.date).sort().at(-1);
    if (!last) continue;
    w = publishPending(w, club.id, monthKey(last), false);
    w = publishFinal(w, club.id, last);
  }
  return w;
}

function prepared(world: World, clubId: string): { mag: ClubMagazine; season: number } | null {
  const club = world.clubs.find((c) => c.id === clubId);
  const comp = compOf(world, clubId);
  if (!club || !comp) return null;
  let mag = magazineOf(club);
  if (mag.season !== comp.year) {
    // neue Saison: Ausgaben der Vorsaison ins Archiv (nur Titel), Erwartung aus der Saisonvorschau
    const archive = [...mag.archive, ...mag.issues.map((i) => ({ season: i.season, no: i.no, month: i.month, headline: i.headline }))];
    let expect: Record<string, number> = {};
    try { expect = Object.fromEntries(seasonPreview(world, clubId).teams.map((t) => [t.club.id, t.rank])); } catch { /* ohne Erwartung */ }
    mag = { ...mag, issues: [], archive, season: comp.year, snap: {}, expect, lastMonth: null };
  }
  return { mag, season: comp.year };
}

function publishPending(world: World, clubId: string, before: string, _final: boolean): World {
  const st = prepared(world, clubId);
  if (!st) return world;
  let { mag } = st;
  const comp = compOf(world, clubId)!;
  const months = [...new Set(comp.fixtures.filter((f) => f.result).map((f) => monthKey(f.date)))].sort()
    .filter((m) => m < before && (!mag.lastMonth || m > mag.lastMonth) && M.MONTHS.includes(Number(m.slice(5))));
  let w = world;
  for (const m of months) {
    const from = mag.lastMonth ? `${nextMonth(mag.lastMonth)}-01` : '0000-01-01';
    const issue = buildIssue(w, clubId, mag, { from, to: lastDayOf(m), month: m, kind: 'month' });
    mag = issue ? withIssue(mag, issue.issue, issue.used, issue.snap) : mag;
    mag = { ...mag, lastMonth: m };
  }
  if (mag !== magazineOf(world.clubs.find((c) => c.id === clubId)!)) w = updateClub(w, clubId, (c) => ({ ...c, magazine: mag }));
  return w;
}

function publishFinal(world: World, clubId: string, last: string): World {
  const st = prepared(world, clubId);
  if (!st) return world;
  let { mag } = st;
  if (mag.issues.some((i) => i.kind !== 'month')) return world;
  const comp = compOf(world, clubId)!;
  const from = mag.lastMonth ? `${nextMonth(mag.lastMonth)}-01` : '0000-01-01';
  const kind = comp.series.length ? 'playoffs' : 'final';
  const issue = buildIssue(world, clubId, mag, { from, to: last, month: monthKey(last), kind });
  if (!issue) return world;
  mag = { ...withIssue(mag, issue.issue, issue.used, issue.snap), lastMonth: monthKey(last) };
  return updateClub(world, clubId, (c) => ({ ...c, magazine: mag }));
}

function withIssue(mag: ClubMagazine, issue: MagazineIssue, used: string[], snap: ClubMagazine['snap']): ClubMagazine {
  return { ...mag, issues: [...mag.issues, issue], used: [...mag.used, ...used].slice(-M.LOCK), snap };
}

// ---------------------------------------------------------------- Ausgabe bauen

interface Window { from: string; to: string; month: string; kind: MagazineIssue['kind'] }

/** Ausgabe für einen Zeitraum bauen (ohne zu speichern) – auch für Prüfskript und Tests */
export function buildIssue(world: World, clubId: string, mag: ClubMagazine, win: Window): { issue: MagazineIssue; used: string[]; snap: ClubMagazine['snap'] } | null {
  const club = world.clubs.find((c) => c.id === clubId)!;
  const facts = monthFacts(world, clubId, win.from, win.to, mag.snap, mag.expect);
  if (!facts || (!facts.games.length && win.kind === 'month')) return null;
  const no = mag.issues.length + 1;
  const league = world.leagues.find((l) => l.id === facts.leagueId)!;
  const w = new Writer(MAGAZINE_BLOCKS, mag.used, `${world.seed}|${clubId}|${facts.comp.year}|${no}`);
  const clubs = new Map(world.clubs.map((c) => [c.id, c]));
  const players = new Map(world.players.map((p) => [p.id, p]));
  const ids = new Set<string>();
  const final = win.kind !== 'month';
  const monthNo = Number(win.month.slice(5));
  const base: Ctx = { month: monthNo, late: monthNo <= 4, early: monthNo === 9 || monthNo === 10, playoffs: final, first: no === 1, n: facts.n };
  const common: Vars = { liga: league.name, monat: MONTH_NAME(win.month), saison: `${facts.comp.year}/${String(facts.comp.year + 1).slice(2)}` };

  // Leitartikel
  const stories = findStories(world, club, facts, final);
  for (const s of stories) { if (s.team) ids.add(s.team); if (s.player) ids.add(s.player); }
  const top = stories[0];
  const headline = w.pick(`head.${top.kind}`, { ...common, ...top.vars }, { ...base, ...top.ctx }) ?? `${common.monat} in der ${common.liga}`;
  const sub = w.pick(`sub.${top.kind}`, { ...common, ...top.vars }, { ...base, ...top.ctx }) ?? '';
  const paras = stories.slice(0, 3).map((s, i) => {
    const v = { ...common, ...s.vars }, c = { ...base, ...s.ctx };
    return w.para([i === 0 ? `lead.open.${s.kind}` : `lead.next.${s.kind}`, `lead.fact.${s.kind}`, `lead.twist.${s.kind}`, i === Math.min(2, stories.length - 1) ? 'lead.close' : null], v, c);
  }).filter(Boolean);
  const leadTitle = w.pick('lead.title', { ...common, ...top.vars }, { ...base, ...top.ctx }) ?? 'Die Lage der Liga';

  // Kolumne
  const column = buildColumn(world, club, facts, w, common, base, ids);

  // Team des Monats
  const team = teamOfMonth(facts, w, common, base, clubs, players);
  for (const t of team) { ids.add(t.id); ids.add(t.clubId); }
  const teamIntro = w.pick('tdm.intro', common, base) ?? '';

  // Power-Ranking
  const prevIssue = mag.issues.at(-1);
  const prev = prevIssue ? Object.fromEntries(prevIssue.ranking.map((r) => [r.clubId, r.rank])) : mag.expect;
  const ranking = powerRanking(facts, prev, w, common, base, clubs, players, club.id);
  for (const r of ranking) ids.add(r.clubId);

  // Interview
  const interview = buildInterview(world, club, facts, team, no, w, common, base);
  if (interview) { ids.add(interview.personId); ids.add(interview.clubId); }

  // Nachwuchs (S-01b): gelegentlich
  const youth = youthRubric(world, clubId, no, win.from, win.to, mag.issues.slice(-4).map((x) => x.youth?.playerId ?? '').filter(Boolean));
  if (youth?.playerId) ids.add(youth.playerId);

  // Rund ums Stadion (S-02a): wenn in der Halle etwas auffällt
  const stadium = stadiumRubric(world, clubId, no, win.from, win.to);

  const coverClub = top.team ?? null;
  const issue: MagazineIssue = {
    no, season: facts.comp.year, month: win.month, kind: win.kind, date: win.to, leagueId: facts.leagueId, league: league.name,
    cover: COVER[top.kind] ?? (monthNo === 12 || monthNo === 1 ? 'winter' : 'zweikampf'), coverClub,
    headline, sub, lead: { title: leadTitle, paras }, column, team, teamIntro, ranking, interview,
    youth, stadium,
    ids: [...ids].filter(Boolean), seen: false, read: false,
  };
  return { issue, used: w.picked, snap: facts.totals };
}

/** Titelbild je Art der Titelgeschichte (Bilder Paket 21: magazine/cover-<stimmung>) */
const COVER: Record<string, string> = {
  leader: 'jubel', dominance: 'jubel', streak: 'serie', scorer: 'serie', crash: 'krise', derby: 'derby', goalie: 'torhueter',
  champion: 'playoffs', final: 'playoffs', coach: 'trainer', bottom: 'abstieg', surprise: 'ueberraschung', crowd: 'zuschauer', tight: 'zweikampf',
};

// ---------------------------------------------------------------- Geschichten des Monats

interface Story { kind: string; weight: number; team?: string; player?: string; vars: Vars; ctx: Ctx }

function teamVars(c: Club | undefined, t?: TeamMonth): Vars {
  if (!c) return {};
  return { team: c.city, teamVoll: c.name, platz: t?.place, punkte: t?.tablePts, spiele: t?.gp, siege: t ? t.w + t.otw : undefined, niederlagen: t ? t.l + t.otl : undefined };
}

function findStories(world: World, own: Club, f: Facts, final: boolean): Story[] {
  const W = M.STORY_W;
  const clubs = new Map(world.clubs.map((c) => [c.id, c]));
  const players = new Map(world.players.map((p) => [p.id, p]));
  const out: Story[] = [];
  const tm = (id: string) => f.teams.get(id)!;
  const leader = f.table[0]?.clubId, second = f.table[1]?.clubId, third = f.table[2]?.clubId;
  const gap = leader && second ? tm(leader).tablePts - tm(second).tablePts : 0;
  const mk = (kind: string, weight: number, team: string | undefined, vars: Vars, ctx: Ctx = {}, player?: string): Story => {
    const t = team ? tm(team) : undefined;
    return {
      kind, weight, team, player, vars: { ...teamVars(team ? clubs.get(team) : undefined, t), ...vars },
      ctx: { mine: team === own.id, place: t?.place, placeStart: t?.placeStart, top3: !!t && t.place <= 3, bottom3: !!t && t.place > f.n - 3, streak: t?.streak ?? 0, losing: t?.losing ?? 0, gap, ...ctx },
    };
  };
  const startLeader = f.tableStart[0]?.clubId;
  const hadTable = f.tableStart.some((r) => r.gp > 0);

  if (final) {
    const champ = f.comp.champion;
    if (champ && f.comp.series.length) {
      const fin = [...f.comp.series].sort((a, b) => b.roundNo - a.roundNo)[0];
      const loser = fin ? (fin.winner === fin.high ? fin.low : fin.high) : undefined;
      const ws = fin ? Math.max(fin.winsHigh, fin.winsLow) : 0, ls = fin ? Math.min(fin.winsHigh, fin.winsLow) : 0;
      out.push(mk('champion', W.champion, champ, { gegner: loser ? clubs.get(loser)?.city : undefined, serienstand: `${ws}:${ls}` }, { mine: champ === own.id }));
    } else if (leader) out.push(mk('final', W.final, leader, { zweiter: clubs.get(second!)?.city, abstand: gap }));
  }
  if (leader && hadTable && startLeader && leader !== startLeader) out.push(mk('leader', W.leader + (leader === own.id ? 2 : 0), leader, { vorgaenger: clubs.get(startLeader)?.city, abstand: gap, zweiter: clubs.get(second!)?.city }));
  else if (leader && gap >= 6) out.push(mk('dominance', W.dominance + gap / 3, leader, { abstand: gap, zweiter: clubs.get(second!)?.city }));
  if (leader && second && third && gap <= 2 && tm(leader).tablePts - tm(third).tablePts <= 4 && f.table[0].gp >= 8) {
    out.push(mk('tight', W.tight, leader, { zweiter: clubs.get(second)?.city, dritter: clubs.get(third)?.city, abstand: gap }));
  }
  for (const t of f.teams.values()) {
    const c = clubs.get(t.clubId);
    if (!c) continue;
    const bonus = t.clubId === own.id ? 1.5 : 0;
    if (t.streak >= M.STREAK_MIN) out.push(mk('streak', W.streak + t.streak / 2 + bonus, t.clubId, { serie: t.streak }));
    const drop = t.placeStart ? t.place - t.placeStart : 0;
    if (t.losing >= M.LOSING_MIN || (drop >= M.DROP_MIN && t.ppg < 1.2)) {
      out.push(mk('crash', W.crash + Math.min(3, t.losing / 3 + drop / 3) + bonus + (t.expect && t.expect <= 3 ? 1.5 : 0), t.clubId, { serie: t.losing || undefined, vorplatz: t.placeStart || undefined, verloren: t.l + t.otl }, { favorite: !!t.expect && t.expect <= 3 }));
    }
    if (t.expect && t.place <= Math.ceil(f.n / 2) && t.expect - t.place >= M.SURPRISE_MIN && f.table[0].gp >= 6) {
      out.push(mk('surprise', W.surprise + (t.expect - t.place) / 2 + bonus, t.clubId, { erwartet: t.expect }));
    }
    const coach = world.staff.find((s) => s.contract?.clubId === t.clubId && s.role === 'headCoach');
    if (coach && t.place > f.n * 0.6 && (t.losing >= 3 || (t.ppg < 1 && t.gp >= 4)) && t.expect && t.expect < t.place) {
      out.push(mk('coach', W.coach + t.losing / 2 + bonus, t.clubId, { trainer: name(coach), trainerNach: coach.lastName, serie: t.losing || undefined }));
    }
  }
  // Torhüter in Topform
  const goalies = f.players.filter((p) => p.pos === 'G' && p.gp >= 3 && p.sv != null && p.sv >= 0.925).sort((a, b) => b.gsax - a.gsax);
  const g = goalies[0];
  if (g && g.gsax >= 2) {
    const p = players.get(g.id)!;
    out.push(mk('goalie', W.goalie + g.gsax / 2 + (g.clubId === own.id ? 1.5 : 0), g.clubId, { spieler: name(p), spielerNach: p.lastName, fq: de(g.sv! * 100), gsax: de(g.gsax), zunull: g.so || undefined, einsaetze: g.gp }, { shutouts: g.so }, g.id));
  }
  // Punktejäger
  const sc = [...f.players].filter((p) => p.pos !== 'G').sort((a, b) => b.g + b.a - (a.g + a.a) || b.g - a.g)[0];
  if (sc && sc.g + sc.a >= Math.max(8, sc.gp * 1.4)) {
    const p = players.get(sc.id)!;
    out.push(mk('scorer', W.scorer + (sc.g + sc.a) / 4 + (sc.clubId === own.id ? 1.5 : 0), sc.clubId, { spieler: name(p), spielerNach: p.lastName, scorer: sc.g + sc.a, tore: sc.g, vorlagen: sc.a, einsaetze: sc.gp }, { goals: sc.g, points: sc.g + sc.a }, sc.id));
  }
  // Derby (eigenes zuerst)
  const derbies = f.games.filter((x) => clubs.get(x.home)?.rivals.includes(x.away)).sort((a, b) => Number(b.home === own.id || b.away === own.id) - Number(a.home === own.id || a.away === own.id));
  const d = derbies[0];
  if (d) {
    const r = d.result!;
    const homeWon = r.score[0] > r.score[1];
    const win = homeWon ? d.home : d.away, lose = homeWon ? d.away : d.home;
    const mineIn = d.home === own.id || d.away === own.id;
    out.push(mk('derby', W.derby + (mineIn ? 3 : 0), win, { gegner: clubs.get(lose)?.city, ergebnis: homeWon ? `${r.score[0]}:${r.score[1]}` : `${r.score[1]}:${r.score[0]}`, zusatz: r.decidedIn === 'OT' ? 'nach Verlängerung' : r.decidedIn === 'SO' ? 'im Penaltyschießen' : undefined }, { mine: mineIn, ownWon: win === own.id }));
  }
  // Zuschauer: ausverkaufte Halle mit Saisonrekord des Gastgebers
  let crowd: { club: Club; n: number; opp: string } | null = null;
  for (const x of f.games) {
    const c = clubs.get(x.home);
    const rep = c?.stadium.games.find((gm) => gm.fixtureId === x.id);
    if (!c || !rep) continue;
    const n = Object.values(rep.attendance).reduce((t, v) => t + v, 0);
    const best = Math.max(0, ...c.stadium.games.filter((gm) => gm.fixtureId !== x.id).map((gm) => Object.values(gm.attendance).reduce((t, v) => t + v, 0)));
    if (n >= c.arena.capacity * 0.98 && n >= best && (!crowd || n > crowd.n)) crowd = { club: c, n, opp: x.away };
  }
  if (crowd) out.push(mk('crowd', W.crowd + (crowd.club.id === own.id ? 2 : 0), crowd.club.id, { zuschauer: fmtNum(crowd.n), gegner: clubs.get(crowd.opp)?.city }));
  // Abstiegskampf (ab Januar)
  const mNo = Number(f.to.slice(5, 7));
  const last = f.table.at(-1), prev = f.table.at(-2);
  if (last && prev && mNo >= 1 && mNo <= 4 && prev.pts - last.pts <= 4 && !final) {
    out.push(mk('bottom', W.bottom + (last.clubId === own.id || prev.clubId === own.id ? 2 : 0), last.clubId, { vorletzter: clubs.get(prev.clubId)?.city, abstand: prev.pts - last.pts }));
  }
  // Rückfall: bestes Team des Monats
  const best = [...f.teams.values()].filter((t) => t.gp).sort((a, b) => b.ppg - a.ppg || (b.gf - b.ga) - (a.gf - a.ga))[0];
  if (best) out.push(mk('month', W.month, best.clubId, { punkteMonat: best.pts, tordiff: (best.gf - best.ga > 0 ? '+' : '') + (best.gf - best.ga) }));
  // je Art nur die stärkste, möglichst verschiedene Vereine
  out.sort((a, b) => b.weight - a.weight);
  const seenKind = new Set<string>(), seenTeam = new Map<string, number>();
  const picked: Story[] = [];
  for (const s of out) {
    if (seenKind.has(s.kind)) continue;
    if (s.team && (seenTeam.get(s.team) ?? 0) >= 1 && out.some((o) => !seenKind.has(o.kind) && o.kind !== s.kind && (!o.team || !seenTeam.has(o.team)))) continue;
    seenKind.add(s.kind);
    if (s.team) seenTeam.set(s.team, (seenTeam.get(s.team) ?? 0) + 1);
    picked.push(s);
    if (picked.length === 3) break;
  }
  return picked;
}

// ---------------------------------------------------------------- Kolumne

/** Lokalkolumnist eines Vereins: fest über Verein und Startwert der Welt */
export function columnistOf(world: World, clubId: string): { author: string; name: string; portrait: number } {
  const h = (k: string) => hash01(`${world.seed}|kolumne|${clubId}|${k}`);
  const portrait = Math.floor(h('bild') * PORTRAITS.length) % PORTRAITS.length;
  const female = PORTRAITS[portrait] === 'f';
  const firsts = female ? COLUMNISTS.female : COLUMNISTS.male;
  const first = firsts[Math.floor(h('vor') * firsts.length) % firsts.length];
  const last = COLUMNISTS.last[Math.floor(h('nach') * COLUMNISTS.last.length) % COLUMNISTS.last.length];
  return { author: `${first} ${last}`, name: COLUMN_NAMES[Math.floor(h('kolumne') * COLUMN_NAMES.length) % COLUMN_NAMES.length], portrait: portrait + 1 };
}

/** Ton der Kolumne (1 bissig-zynisch … 5 euphorisch) aus den letzten vier Wochen */
export function columnTone(world: World, club: Club, f: Facts): { tone: number; ppg4: number; games4: number; trend: number; avg4: number | null } {
  const from = addDays(f.to, -M.COLUMN_DAYS);
  const all = clubGames(f.comp, club.id, f.to);
  const recent = all.filter((x) => x.date > from);
  const before = all.filter((x) => x.date <= from);
  const ppg = (list: typeof all) => (list.length ? list.reduce((t, x) => t + pointsFor(x, club.id), 0) / list.length : 0);
  const ppg4 = ppg(recent);
  const trend = before.length >= 3 && recent.length ? ppg4 - ppg(before) : 0;
  const t = f.teams.get(club.id);
  const exp = expectedPpg(t?.expect ?? null, f.n);
  const gr = gradesBetween(f.comp, club.id, from, f.to);
  const sum = [...gr.values()].reduce((s, x) => s + x.sum, 0), n = [...gr.values()].reduce((s, x) => s + x.n, 0);
  const avg4 = n ? sum / n / 2 : null;
  const score = (ppg4 - exp) * M.TONE_PPG + trend * M.TONE_TREND + (avg4 != null ? (3.35 - avg4) * M.TONE_GRADE : 0);
  const tone = 1 + M.TONE_STEPS.filter((s) => score > s).length;
  return { tone, ppg4, games4: recent.length, trend, avg4 };
}

function buildColumn(world: World, club: Club, f: Facts, w: Writer, common: Vars, base: Ctx, ids: Set<string>): MagazineIssue['column'] {
  const who = columnistOf(world, club.id);
  const { tone, games4, trend } = columnTone(world, club, f);
  const t = f.teams.get(club.id)!;
  const recent = clubGames(f.comp, club.id, f.to).filter((x) => x.date > addDays(f.to, -M.COLUMN_DAYS));
  const rec = recent.reduce((a, x) => { const p = pointsFor(x, club.id); a[p === 3 ? 0 : p === 2 ? 1 : p === 1 ? 2 : 3]++; return a; }, [0, 0, 0, 0]);
  const players = new Map(world.players.map((p) => [p.id, p]));
  const gr = gradesBetween(f.comp, club.id, addDays(f.to, -M.COLUMN_DAYS), f.to);
  const graded = [...gr.entries()].filter(([id, x]) => x.n >= 2 && players.get(id)?.contract?.clubId === club.id).map(([id, x]) => ({ p: players.get(id)!, avg: x.sum / x.n / 2, n: x.n }));
  const star = [...graded].sort((a, b) => a.avg - b.avg)[0];
  const flop = [...graded].filter((x) => x.n >= 3 && x.p.id !== star?.p.id).sort((a, b) => b.avg - a.avg)[0];
  const next = nextGames(world, club, f.to, 3);
  const weak = weakSpot(f, club.id);
  const v: Vars = {
    ...common, team: club.city, teamVoll: club.name, platz: t.place, punkte: t.tablePts,
    spiele4: games4, siege4: rec[0] + rec[1], niederlagen4: rec[2] + rec[3],
    star: star ? name(star.p) : undefined, starNach: star?.p.lastName, starNote: star ? de(star.avg, 2) : undefined,
    flop: flop && flop.avg >= 3.8 ? name(flop.p) : undefined, flopNach: flop && flop.avg >= 3.8 ? flop.p.lastName : undefined, flopNote: flop ? de(flop.avg, 2) : undefined,
    gegner: next[0]?.opp.city, gegner2: next[1]?.opp.city, autor: who.author.split(' ')[0],
    quote: weak.value,
  };
  if (star) ids.add(star.p.id);
  if (flop && flop.avg >= 3.8) ids.add(flop.p.id);
  const c: Ctx = {
    ...base, tone, mine: true, place: t.place, top3: t.place <= 3, bottom3: t.place > f.n - 3, streak: t.streak, losing: t.losing,
    wins: rec[0] + rec[1], losses: rec[2] + rec[3], games: games4, home: next[0]?.home, derbyNext: next[0]?.derby, trend: trend > 0.4 ? 'up' : trend < -0.4 ? 'down' : 'flat',
  };
  const title = w.pick(`col.title.t${tone}`, v, c) ?? 'Notizen von der Bande';
  const p1 = w.para([`col.open.t${tone}`, 'col.fact', c.trend !== 'flat' ? `col.trend.${c.trend}` : null], v, c);
  const p2 = w.para([star ? `col.star.t${tone}` : null, v.flop ? 'col.flop' : null], v, c);
  const p3 = w.para([`col.weak.${weak.area}`, next.length ? 'col.next' : null, `col.close.t${tone}`], v, c);
  return { author: who.author, name: who.name, portrait: who.portrait, tone, title, paras: [p1, p2, p3].filter(Boolean) };
}

/** Größte Schwachstelle des eigenen Vereins im Ligavergleich (Saison bis jetzt) */
function weakSpot(f: Facts, clubId: string): { area: string; value: string } {
  const rows = f.comp.fixtures.filter((x) => x.result?.team && x.date <= f.to && f.ids.includes(x.home));
  const agg = new Map<string, { pp: number; ppg: number; pk: number; pkga: number; gf: number; xgf: number; ga: number; xga: number; sa: number; gaG: number }>();
  for (const x of rows) {
    const r = x.result!;
    for (const s of [0, 1] as const) {
      const id = s === 0 ? x.home : x.away;
      const a = agg.get(id) ?? { pp: 0, ppg: 0, pk: 0, pkga: 0, gf: 0, xgf: 0, ga: 0, xga: 0, sa: 0, gaG: 0 };
      a.pp += r.team![s].pp; a.ppg += r.team![s].ppg; a.pk += r.team![1 - s].pp; a.pkga += r.team![1 - s].ppg;
      a.gf += r.score[s]; a.xgf += r.team![s].xg; a.ga += r.score[1 - s]; a.xga += r.team![1 - s].xg;
      a.sa += r.shots[1 - s]; a.gaG += r.score[1 - s];
      agg.set(id, a);
    }
  }
  const me = agg.get(clubId);
  if (!me || agg.size < 4) return { area: 'none', value: '' };
  const metric: Record<string, (a: NonNullable<typeof me>) => number> = {
    pp: (a) => (a.pp ? a.ppg / a.pp : 0),
    pk: (a) => (a.pk ? 1 - a.pkga / a.pk : 1),
    goalie: (a) => (a.sa ? 1 - a.gaG / a.sa : 1),
    finish: (a) => (a.xgf ? a.gf / a.xgf : 1),
    defense: (a) => -(a.xga),
  };
  let worst = { area: 'none', pct: 0.35, value: '' };
  for (const [k, fn] of Object.entries(metric)) {
    const vals = [...agg.values()].map(fn).sort((a, b) => a - b);
    const mine = fn(me);
    const pct = vals.filter((x) => x < mine).length / vals.length;
    if (pct < worst.pct) {
      const value = k === 'pp' ? `${de(mine * 100, 1)} %` : k === 'pk' ? `${de(mine * 100, 1)} %` : k === 'goalie' ? `${de(mine * 100, 1)} %` : k === 'finish' ? `${me.gf} Tore aus ${de(me.xgf, 1)} erwarteten` : `${de(me.xga / Math.max(1, rows.filter((x) => x.home === clubId || x.away === clubId).length), 2)} xG gegen je Spiel`;
      worst = { area: k, pct, value };
    }
  }
  return { area: worst.area, value: worst.value };
}

// ---------------------------------------------------------------- Team des Monats

function teamOfMonth(f: Facts, w: Writer, common: Vars, base: Ctx, clubs: Map<string, Club>, players: Map<string, Player>): MagazineStar[] {
  const eligible = f.players.filter((p) => p.gn >= M.TEAM_MIN_GAMES && p.avg != null && players.has(p.id) && clubs.has(p.clubId));
  const best = (pos: 'G' | 'D' | 'F', k: number) => eligible.filter((p) => p.pos === pos).sort((a, b) => a.avg! - b.avg! || b.g + b.a - (a.g + a.a) || b.gn - a.gn).slice(0, k);
  const out: MagazineStar[] = [];
  for (const p of [...best('G', 1), ...best('D', 2), ...best('F', 3)]) {
    const pl = players.get(p.id)!;
    const c = clubs.get(p.clubId)!;
    const v: Vars = { ...common, spieler: name(pl), spielerNach: pl.lastName, team: c.city, tore: p.g, vorlagen: p.a, scorer: p.g + p.a, note: de(p.avg!, 2), einsaetze: p.gn, pm: p.pm > 0 ? `+${p.pm}` : String(p.pm), fq: p.sv != null ? de(p.sv * 100) : undefined, gsax: de(p.gsax), zunull: p.so || undefined };
    const kind = p.pos === 'G' ? (p.so >= 1 ? 'so' : 'wall') : p.pos === 'D' ? (p.g + p.a >= Math.max(4, p.gn) ? 'off' : 'def') : p.g >= 4 && p.g >= p.a ? 'sniper' : p.a >= 4 && p.a > p.g ? 'passer' : 'all';
    const text = w.pick(`tdm.${p.pos}.${kind}`, v, { ...base, goals: p.g, assists: p.a, points: p.g + p.a, shutouts: p.so, avgGood: p.avg! <= 2.5 }) ?? '';
    out.push({ id: p.id, clubId: p.clubId, pos: p.pos, gp: p.gn, g: p.g, a: p.a, pm: p.pm, avg: Math.round(p.avg! * 100) / 100, sv: p.sv != null ? Math.round(p.sv * 1000) / 1000 : null, gsax: p.pos === 'G' ? p.gsax : null, so: p.so, text });
  }
  return out;
}

// ---------------------------------------------------------------- Power-Ranking

function powerRanking(f: Facts, prev: Record<string, number>, w: Writer, common: Vars, base: Ctx, clubs: Map<string, Club>, players: Map<string, Player>, ownId: string): MagazineRank[] {
  const R = M.RANK_W;
  const score = (t: TeamMonth) => t.ppg * R.ppg + (t.gp ? (t.gf - t.ga) / t.gp : 0) * R.gd + (t.xgf + t.xga > 0 ? t.xgf / (t.xgf + t.xga) - 0.5 : 0) * R.xg + t.form * R.form - t.place * R.table;
  const list = [...f.teams.values()].sort((a, b) => score(b) - score(a) || a.place - b.place);
  const n = list.length;
  // bester Scorer und Torhüter je Verein im Monat (für Zusatzsätze)
  const top = new Map<string, PlayerMonth>();
  for (const p of f.players) if (p.pos !== 'G' && (!top.has(p.clubId) || p.g + p.a > top.get(p.clubId)!.g + top.get(p.clubId)!.a)) top.set(p.clubId, p);
  const gk = new Map<string, PlayerMonth>();
  for (const p of f.players) if (p.pos === 'G' && p.gp >= 3 && (!gk.has(p.clubId) || p.gsax > gk.get(p.clubId)!.gsax)) gk.set(p.clubId, p);
  return list.map((t, i) => {
    const rank = i + 1;
    const pr = prev[t.clubId] ?? null;
    const move = pr == null ? 'same' : pr > rank ? 'up' : pr < rank ? 'down' : 'same';
    const band = rank === 1 ? 'top' : rank <= 4 ? 'high' : rank > n - 2 ? 'bottom' : rank > n / 2 + 1 ? 'low' : 'mid';
    const c = clubs.get(t.clubId)!;
    const sc = top.get(t.clubId), g = gk.get(t.clubId);
    const scP = sc ? players.get(sc.id) : undefined, gP = g ? players.get(g.id) : undefined;
    const v: Vars = {
      ...common, team: c.city, teamVoll: c.name, platz: t.place, rang: rank, vorrang: pr ?? undefined, schritte: pr != null ? Math.abs(pr - rank) : undefined,
      siege: t.w + t.otw, niederlagen: t.l + t.otl, spiele: t.gp, tordiff: (t.gf - t.ga > 0 ? '+' : '') + (t.gf - t.ga), tore: t.gf, gegentore: t.ga,
      serie: t.streak >= 3 ? t.streak : t.losing >= 3 ? t.losing : undefined,
      spieler: scP ? name(scP) : undefined, spielerNach: scP?.lastName, scorer: sc ? sc.g + sc.a : undefined,
      torwart: gP ? gP.lastName : undefined, fq: g?.sv != null ? de(g.sv * 100) : undefined,
    };
    const ctx: Ctx = { ...base, rank, steps: pr != null ? Math.abs(pr - rank) : 0, last: rank === n, up: move === 'up', down: move === 'down', same: move === 'same', streak: t.streak, losing: t.losing, place: t.place, mine: t.clubId === ownId, wins: t.w + t.otw, losses: t.l + t.otl, games: t.gp, gd: t.gf - t.ga };
    const extraKind = t.streak >= 4 ? 'streak' : t.losing >= 4 ? 'losing' : sc && sc.g + sc.a >= Math.max(6, t.gp * 1.3) ? 'scorer' : g && g.sv != null && g.sv >= 0.93 ? 'goalie' : null;
    const parts = [w.pick(`pr.${band}.${move}`, v, ctx) ?? w.pick(`pr.${band}.same`, v, ctx), extraKind && hash01(`${common.monat}|${t.clubId}`) < 0.75 ? w.pick(`pr.extra.${extraKind}`, v, ctx) : null];
    return { clubId: t.clubId, rank, prev: pr, rec: [t.w, t.otw, t.otl, t.l] as [number, number, number, number], gd: t.gf - t.ga, text: parts.filter(Boolean).join(' ') };
  });
}

// ---------------------------------------------------------------- Interview

/** Antwortstil nach Charakterzug (Spieler) bzw. Trainer-Eigenschaft */
const PLAYER_STYLE: Partial<Record<TraitId, string>> = {
  leader: 'leader', mentor: 'leader', kaempfer: 'leader', diva: 'diva', schoenwetter: 'diva', egoist: 'diva',
  kabinenclown: 'clown', freigeist: 'clown', hitzkopf: 'hitzkopf', stillerArbeiter: 'stiller', teamplayer: 'stiller', perfektionist: 'stiller',
};
const COACH_STYLE: Partial<Record<TraitId, string>> = { disziplinfanatiker: 'streng', motivator: 'motivator', spielerversteher: 'motivator', taktikfuchs: 'analytiker', ausbilder: 'analytiker' };
const styleOf = (traits: { id: TraitId }[], map: Partial<Record<TraitId, string>>, fallback: string) => traits.map((t) => map[t.id]).find(Boolean) ?? fallback;

function buildInterview(world: World, club: Club, f: Facts, team: MagazineStar[], no: number, w: Writer, common: Vars, base: Ctx): MagazineIssue['interview'] {
  const kinds = ['coach', 'captain', 'star', 'oppCoach'] as const;
  const final = base.playoffs === true;
  const players = new Map(world.players.map((p) => [p.id, p]));
  const roster = world.players.filter((p) => p.contract?.clubId === club.id);
  const t = f.teams.get(club.id)!;
  const next = nextGames(world, club, f.to, 2);
  const injured = roster.filter((p) => injuryStatus(p, f.to) === 'injured').sort((a, b) => overall(b) - overall(a))[0];
  const coachOf = (id: string) => world.staff.find((s) => s.contract?.clubId === id && s.role === 'headCoach');
  for (let k = 0; k < kinds.length; k++) {
    const kind = kinds[(no - 1 + k) % kinds.length];
    let person: Player | Staff | undefined, pClub = club, role = '', style = 'neutral', isCoach = false;
    if (kind === 'coach') { person = coachOf(club.id); role = 'Cheftrainer'; isCoach = true; }
    else if (kind === 'captain') { person = captainOf(world, club) ?? undefined; role = 'Kapitän'; }
    else if (kind === 'star') {
      const own = team.find((x) => x.clubId === club.id && x.pos !== 'G') ?? team.find((x) => x.clubId === club.id);
      const pick = own ?? team[0];
      person = pick ? players.get(pick.id) : undefined;
      pClub = pick ? world.clubs.find((c) => c.id === pick.clubId) ?? club : club;
      role = 'Team des Monats';
    } else {
      const oppId = next[0]?.opp.id ?? (f.table[0]?.clubId !== club.id ? f.table[0]?.clubId : f.table[1]?.clubId);
      const opp = oppId ? world.clubs.find((c) => c.id === oppId) : undefined;
      if (opp) { person = coachOf(opp.id); pClub = opp; role = `Cheftrainer ${opp.city}`; isCoach = true; }
    }
    if (!person) continue;
    // Charakterzüge nur bei eigenen Spielern (fremde sind ggf. nicht gescoutet)
    if (isCoach) style = styleOf(person.traits, COACH_STYLE, 'sachlich');
    else if (pClub.id === club.id) style = styleOf((person as Player).traits, PLAYER_STYLE, 'neutral');
    const pt = f.teams.get(pClub.id) ?? t;
    const pp = !isCoach ? f.players.find((x) => x.id === person!.id) : undefined;
    const theirNext = isCoach && pClub.id !== club.id ? { opp: club } : next[0];
    const v: Vars = {
      ...common, name: name(person), nachname: person.lastName, team: pClub.city, platz: pt.place, punkte: pt.tablePts,
      serie: pt.streak >= 3 ? pt.streak : pt.losing >= 3 ? pt.losing : undefined, gegner: theirNext?.opp.city, mein: club.city,
      note: pp?.avg != null ? de(pp.avg, 2) : undefined, tore: pp?.g, vorlagen: pp?.a, scorer: pp ? pp.g + pp.a : undefined,
      verletzter: injured && pClub.id === club.id ? injured.lastName : undefined, rolle: role,
    };
    const good = pt.ppg >= 1.6 || pt.streak >= 3;
    const bad = pt.ppg < 1.2 || pt.losing >= 3;
    const lage = good ? 'lage_gut' : bad ? 'lage_schlecht' : 'lage_mittel';
    const topics: string[] = [lage];
    if (!isCoach && pp?.avg != null) topics.push(pp.avg <= 3 ? 'form_gut' : pp.avg >= 3.8 ? 'form_schlecht' : 'form_mittel');
    if (isCoach && pClub.id !== club.id) topics.push('gegner');
    else if (next[0]?.derby && pClub.id === club.id) topics.push('derby');
    else if (v.verletzter && pClub.id === club.id) topics.push('verletzung');
    else if (!isCoach && (person as Player).contract && (person as Player).contract!.untilSeason <= f.comp.year && pClub.id === club.id) topics.push('vertrag');
    else if (isCoach) topics.push('schwach');
    topics.push(final || (Number(f.to.slice(5, 7)) >= 2 && Number(f.to.slice(5, 7)) <= 4 && pt.place <= Math.ceil(f.n * 0.7)) ? 'playoffs' : 'ausblick');
    const ctx: Ctx = { ...base, mine: pClub.id === club.id, place: pt.place, streak: pt.streak, losing: pt.losing, top3: pt.place <= 3, bottom3: pt.place > f.n - 3 };
    const who = isCoach ? 'coach' : 'player';
    const qa = topics.map((tp) => {
      const q = w.pick(`iv.q.${who}.${tp}`, v, ctx) ?? w.pick(`iv.q.any.${tp}`, v, ctx);
      const a = w.pick(`iv.a.${tp}.${style}`, v, ctx) ?? w.pick(`iv.a.${tp}.${isCoach ? 'sachlich' : 'neutral'}`, v, ctx);
      return q && a ? { q, a } : null;
    }).filter((x): x is { q: string; a: string } => !!x);
    if (qa.length < 2) continue;
    const intro = w.pick(`iv.intro.${kind}`, v, ctx) ?? '';
    return { kind, personId: person.id, clubId: pClub.id, name: name(person), role, intro, qa };
  }
  return null;
}

export { streaksOf };
