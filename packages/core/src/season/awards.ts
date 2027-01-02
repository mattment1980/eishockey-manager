import type { World, Player, StatLine, Fixture, Competition, ClubSummer } from '@ehm/schema';
import { INPUT_MSG, type Refused, isOneOf, refuseInput } from '../base/index.ts';
import { ClubSummerSchema } from '@ehm/schema';
import { summerOf, setSummer } from '../base/index.ts';
import { compOf, finalPlaceOf, humanComp } from '../base/index.ts';
import { hash01 } from '../base/index.ts';
import { ageOn, overall, fmtNum } from '../base/index.ts';
import { teamStrength } from '../lineup/index.ts';
import { ovrChange } from '../training/index.ts';
import { applyEffects, eventCtx } from '../effects/index.ts';
import { isDefenseman } from '../base/index.ts';
import { updatePlayer, clubOf, playClubId, squadOf, contractedTo, endsWithSeason, leavesAfter } from '../base/index.ts';
import { AWARDS } from '../config/season.ts';

/**
 * Saisonfinale (Sommerpause, Phase Saisonende): Ligaehrungen, All-Star-Team, Vereinsehrungen (Fanwahl,
 * Entdeckung, Spiel der Saison), Jahrbuch, Abschiede und Trikotversteigerung.
 * Ehrungen werden deterministisch aus der Statistik der Hauptrunde berechnet und beim Saisonwechsel archiviert.
 */

export interface Award { key: string; label: string; playerId: string | null; clubId: string; name: string; value: string }

const isD = isDefenseman;
const pts = (s: StatLine) => s.g + s.a;
const svp = (s: StatLine) => (s.sa > 0 ? (s.sa - s.ga) / s.sa : 0);
const fmtSv = (v: number) => `${(v * 100).toFixed(1).replace('.', ',')} %`;
const pname = (p: Player) => `${p.firstName} ${p.lastName}`;

function regularGames(comp: Competition): number {
  return Math.max(1, ...comp.fixtures.filter((f) => f.stage === 'regular').map((f) => f.day));
}

/** Kandidaten: Spieler mit Statistik der Hauptrunde */
function lines(world: World, comp: Competition | null): { p: Player; s: StatLine }[] {
  const reg = comp?.stats.regular ?? {};
  const byId = new Map(world.players.map((p) => [p.id, p]));
  return Object.entries(reg).map(([id, s]) => ({ p: byId.get(id)!, s })).filter((x) => x.p && x.s.gp > 0);
}

const skaterScore = (x: { s: StatLine }) => pts(x.s) + x.s.pm * 0.3;
const goalieScore = (x: { s: StatLine }, games: number) => (svp(x.s) - 0.895) * 1000 * (x.s.gs / games) * 3;

/** Ligaehrungen der abgelaufenen Saison */
export function seasonAwards(world: World, comp: Competition | null = humanComp(world)): Award[] {
  if (!comp?.finalStandings) return [];
  const all = lines(world, comp);
  const games = regularGames(comp);
  const skaters = all.filter((x) => x.p.position !== 'G');
  const goalies = all.filter((x) => x.p.position === 'G' && x.s.gs >= games * 0.4);
  const out: Award[] = [];
  const add = (key: string, label: string, x: { p: Player; s: StatLine } | undefined, value: string) => {
    if (x) out.push({ key, label, playerId: x.p.id, clubId: x.s.clubId, name: pname(x.p), value });
  };
  const best = <T>(arr: T[], f: (t: T) => number) => [...arr].sort((a, b) => f(b) - f(a))[0];
  const n = comp.groupStandings ? Math.max(...Object.values(comp.groupStandings).map((g) => g.length)) : comp.finalStandings.length;
  const place = (clubId: string) => finalPlaceOf(world, clubId) ?? n;
  const teamBonus = (clubId: string) => 1 + ((n - place(clubId)) / n) * 0.3;
  const mvp = best([...skaters.map((x) => ({ x, v: skaterScore(x) * teamBonus(x.s.clubId) })), ...goalies.map((x) => ({ x, v: goalieScore(x, games) * teamBonus(x.s.clubId) }))], (o) => o.v);
  if (mvp) add('mvp', 'Wertvollster Spieler (MVP)', mvp.x, mvp.x.p.position === 'G' ? `${fmtSv(svp(mvp.x.s))} Fangquote` : `${pts(mvp.x.s)} Punkte in ${mvp.x.s.gp} Spielen`);
  const top = best(skaters, (x) => pts(x.s) * 100 + x.s.g);
  add('scorer', 'Topscorer', top, top ? `${pts(top.s)} Punkte (${top.s.g} T, ${top.s.a} V)` : '');
  const gl = best(skaters, (x) => x.s.g * 100 + pts(x.s));
  add('goals', 'Torschützenkönig', gl, gl ? `${gl.s.g} Tore` : '');
  const g = best(goalies, (x) => svp(x.s));
  add('goalie', 'Bester Torhüter', g, g ? `${fmtSv(svp(g.s))} Fangquote, ${g.s.so} Shutouts` : '');
  const d = best(skaters.filter((x) => isD(x.p)), (x) => pts(x.s) + x.s.pm * 0.5);
  add('defense', 'Bester Verteidiger', d, d ? `${pts(d.s)} Punkte, ${d.s.pm > 0 ? '+' : ''}${d.s.pm}` : '');
  const rookie = best(skaters.filter((x) => ageOn(x.p.birthDate, `${comp.year}-09-01`) <= 21), (x) => skaterScore(x));
  add('rookie', 'Rookie des Jahres', rookie, rookie ? `${pts(rookie.s)} Punkte mit ${ageOn(rookie.p.birthDate, `${comp.year}-09-01`)} Jahren` : '');
  // Trainer des Jahres: größter Sprung gegenüber der Kaderstärke
  const byId = new Map(world.players.map((p) => [p.id, p]));
  const clubs = world.clubs.filter((c) => comp.finalStandings!.includes(c.id) && c.matchplan);
  const strengthRank = [...clubs].sort((a, b) => teamStrength(b.matchplan!, byId) - teamStrength(a.matchplan!, byId)).map((c) => c.id);
  const coachClub = best(clubs, (c) => strengthRank.indexOf(c.id) + 1 - place(c.id) + (comp.champion === c.id ? 1.5 : 0));
  if (coachClub) {
    const head = world.staff.find((s) => contractedTo(s, coachClub.id) && s.role === 'headCoach');
    out.push({ key: 'coach', label: 'Trainer des Jahres', playerId: null, clubId: coachClub.id, name: head ? `${head.firstName} ${head.lastName}` : coachClub.name, value: `Kaderstärke Rang ${strengthRank.indexOf(coachClub.id) + 1}, Platz ${place(coachClub.id)} nach der Hauptrunde` });
  }
  return out;
}

/** All-Star-Team: beste Spieler je Position */
export function allStarTeam(world: World, comp: Competition | null = humanComp(world)): Award[] {
  if (!comp) return [];
  const all = lines(world, comp);
  const games = regularGames(comp);
  const out: Award[] = [];
  const POS: [string, string][] = [['LW', 'Linker Flügel'], ['C', 'Center'], ['RW', 'Rechter Flügel'], ['LD', 'Verteidiger links'], ['RD', 'Verteidiger rechts'], ['G', 'Torhüter']];
  for (const [pos, label] of POS) {
    const cand = all.filter((x) => x.p.position === pos && (pos !== 'G' || x.s.gs >= games * 0.4));
    const b = [...cand].sort((a, c) => (pos === 'G' ? svp(c.s) - svp(a.s) : skaterScore(c) - skaterScore(a)))[0];
    if (b) out.push({ key: `allstar-${pos}`, label, playerId: b.p.id, clubId: b.s.clubId, name: pname(b.p), value: pos === 'G' ? fmtSv(svp(b.s)) : `${pts(b.s)} P, ${b.s.pm > 0 ? '+' : ''}${b.s.pm}` });
  }
  return out;
}

/** Beliebtheit bei den Fans (Fanwahl, Trikotversteigerung) */
export function popularity(world: World, p: Player): number {
  const club = clubOf(world, playClubId(p));
  const comp = p.contract ? compOf(world, playClubId(p)!) : null;
  const r = comp?.stats.regular[p.id], q = comp?.stats.post[p.id];
  const points = (r ? pts(r) : 0) + (q ? pts(q) : 0);
  const g = p.position === 'G' && r && r.sa > 0 ? (svp(r) - 0.88) * 600 : 0;
  return points + g + (r?.pm ?? 0) * 0.3 + (p.youthClub && p.youthClub === club?.id ? 10 : 0) + (club?.matchplan?.captain === p.id ? 8 : 0) + (p.contract?.role === 'star' ? 6 : 0);
}

/** Fanwahl „Spieler der Saison“: drei Nominierte mit Stimmenanteil */
export function fanVoteNominees(world: World, clubId: string): { playerId: string; share: number }[] {
  const own = squadOf(world, clubId);
  const top = own.map((p) => ({ p, v: popularity(world, p) * (0.8 + hash01(`fanwahl:${world.season}:${p.id}`) * 0.4) })).sort((a, b) => b.v - a.v).slice(0, 3);
  const sum = top.reduce((t, x) => t + Math.max(1, x.v), 0);
  return top.map((x) => ({ playerId: x.p.id, share: Math.round((Math.max(1, x.v) / sum) * 100) }));
}

export interface ClubHonors { discovery: { playerId: string; gain: number } | null; gameOfSeason: { fixture: Fixture; text: string } | null; stars: { playerId: string; s1: number; s2: number; s3: number } | null }

/** Three Stars (L-03): Sterne eines Spielers in einer Saison (Hauptrunde + Playoffs), Wertung 3/2/1 Punkte */
export function seasonStars(comp: { stats: { regular: Record<string, { s1?: number; s2?: number; s3?: number }>; post: Record<string, { s1?: number; s2?: number; s3?: number }> } }, playerId: string) {
  const a = comp.stats.regular[playerId], b = comp.stats.post[playerId];
  const s1 = (a?.s1 ?? 0) + (b?.s1 ?? 0), s2 = (a?.s2 ?? 0) + (b?.s2 ?? 0), s3 = (a?.s3 ?? 0) + (b?.s3 ?? 0);
  return { s1, s2, s3, points: 3 * s1 + 2 * s2 + s3 };
}

/** Vereinsehrungen: Entdeckung der Saison, Spiel der Saison */
export function clubHonors(world: World, clubId: string): ClubHonors {
  const own = squadOf(world, clubId);
  const disc = own.map((p) => ({ p, gain: ovrChange(p) ?? 0 })).sort((a, b) => b.gain - a.gain)[0];
  const comp = compOf(world, clubId)!;
  const club = clubOf(world, clubId)!;
  const mine = comp.fixtures.filter((f) => f.result && (f.home === clubId || f.away === clubId));
  const margin = (f: Fixture) => { const r = f.result!; return f.home === clubId ? r.score[0] - r.score[1] : r.score[1] - r.score[0]; };
  const weight = (f: Fixture) => margin(f) + (f.stage === 'playoffs' ? 2 : 0) + (club.rivals.includes(f.home === clubId ? f.away : f.home) ? 1.5 : 0);
  const best = mine.filter((f) => margin(f) > 0).sort((a, b) => weight(b) - weight(a))[0];
  const opp = best ? world.clubs.find((c) => c.id === (best.home === clubId ? best.away : best.home)) : undefined;
  const star = own.map((p) => ({ p, ...seasonStars(comp, p.id) })).sort((a, b) => b.points - a.points)[0];
  return {
    stars: star && star.points > 0 ? { playerId: star.p.id, s1: star.s1, s2: star.s2, s3: star.s3 } : null,
    discovery: disc && disc.gain > 0 ? { playerId: disc.p.id, gain: disc.gain } : null,
    gameOfSeason: best && opp ? { fixture: best, text: `${best.home === clubId ? 'gegen' : 'bei'} ${opp.name} ${best.home === clubId ? best.result!.score[0] : best.result!.score[1]}:${best.home === clubId ? best.result!.score[1] : best.result!.score[0]}${best.stage === 'playoffs' ? ' (Playoffs)' : ''}${club.rivals.includes(opp.id) ? ' – Derbysieg' : ''}` } : null,
  };
}

/** Tabellenplatz nach jedem Hauptrunden-Spieltag */
export function placeHistory(world: World, clubId: string): number[] {
  const comp = compOf(world, clubId);
  if (!comp) return [];
  const league = clubOf(world, clubId)!.leagueId;
  const ids = world.clubs.filter((c) => c.leagueId === league).map((c) => c.id);
  const pts = new Map(ids.map((id) => [id, 0])), gd = new Map(ids.map((id) => [id, 0]));
  const days = Math.max(0, ...comp.fixtures.filter((f) => f.stage === 'regular').map((f) => f.day));
  const out: number[] = [];
  for (let d = 1; d <= days; d++) {
    for (const f of comp.fixtures.filter((x) => x.day === d && x.stage === 'regular' && x.result && pts.has(x.home))) {
      const [h, a] = f.result!.score;
      const ot = f.result!.decidedIn !== 'REG';
      pts.set(f.home, pts.get(f.home)! + (h > a ? (ot ? 2 : 3) : ot ? 1 : 0));
      pts.set(f.away, pts.get(f.away)! + (a > h ? (ot ? 2 : 3) : ot ? 1 : 0));
      gd.set(f.home, gd.get(f.home)! + h - a); gd.set(f.away, gd.get(f.away)! + a - h);
    }
    const order = [...ids].sort((x, y) => pts.get(y)! - pts.get(x)! || gd.get(y)! - gd.get(x)!);
    out.push(order.indexOf(clubId) + 1);
  }
  return out;
}

export interface YearbookFact { label: string; value: string }

/** Jahrbuch: Zahlen und Momente der Saison für den eigenen Verein */
export function yearbook(world: World, clubId: string): { places: number[]; facts: YearbookFact[] } {
  const comp = compOf(world, clubId)!;
  const club = clubOf(world, clubId)!;
  const mine = comp.fixtures.filter((f) => f.result && (f.home === clubId || f.away === clubId)).sort((a, b) => a.day - b.day);
  const my = (f: Fixture) => (f.home === clubId ? f.result!.score[0] : f.result!.score[1]);
  const their = (f: Fixture) => (f.home === clubId ? f.result!.score[1] : f.result!.score[0]);
  const won = (f: Fixture) => my(f) > their(f);
  let streak = 0, best = 0;
  for (const f of mine) { streak = won(f) ? streak + 1 : 0; best = Math.max(best, streak); }
  const big = [...mine].sort((a, b) => my(b) - their(b) - (my(a) - their(a)))[0];
  const derbies = mine.filter((f) => club.rivals.includes(f.home === clubId ? f.away : f.home));
  const home = mine.filter((f) => f.home === clubId && f.stage === 'regular');
  const att = club.stadium.games;
  const total = (g: (typeof att)[number]) => g.attendance.standing + g.attendance.seated + g.attendance.business;
  const record = [...att].sort((a, b) => total(b) - total(a))[0];
  const result = club.finances.ledger.reduce((s, m) => s + Object.values(m.items).reduce((x, y) => x + y, 0), 0);
  const name = (id: string) => clubOf(world, id)?.name ?? id;
  const facts: YearbookFact[] = [
    { label: 'Bilanz', value: `${mine.filter(won).length} Siege, ${mine.length - mine.filter(won).length} Niederlagen, ${mine.reduce((t, f) => t + my(f), 0)}:${mine.reduce((t, f) => t + their(f), 0)} Tore` },
    { label: 'Heimbilanz Hauptrunde', value: `${home.filter(won).length} von ${home.length} gewonnen` },
    { label: 'Längste Siegesserie', value: `${best} Spiele` },
  ];
  if (big && my(big) > their(big)) facts.push({ label: 'Höchster Sieg', value: `${my(big)}:${their(big)} ${big.home === clubId ? 'gegen' : 'bei'} ${name(big.home === clubId ? big.away : big.home)}` });
  if (derbies.length) facts.push({ label: 'Derbys', value: `${derbies.filter(won).length} von ${derbies.length} gewonnen` });
  if (record) facts.push({ label: 'Zuschauerrekord', value: `${total(record).toLocaleString('de-DE')} gegen ${name(record.opponent)}` });
  // ohne Auslastung: die Halle kann sich seit den Spielen verändert haben (Umbau), der Anteil wäre dann falsch (UI-050)
  if (att.length) facts.push({ label: 'Zuschauerschnitt', value: Math.round(att.reduce((t, g) => t + total(g), 0) / att.length).toLocaleString('de-DE') });
  facts.push({ label: 'Saisonergebnis', value: `${result >= 0 ? '+' : '−'}${fmtNum(Math.round(Math.abs(result)))} €` });
  return { places: placeHistory(world, clubId), facts };
}

/** Abschiede: Spieler, deren Vertrag endet und die nicht bleiben; Vereinslegende ab 4 Saisons im Verein */
export function departures(world: World, clubId: string): { p: Player; seasons: number; legend: boolean; to: string | null }[] {
  return world.players
    .filter((p) => contractedTo(p, clubId) && (leavesAfter(world, p) || (endsWithSeason(world, p) && p.nextContract?.clubId !== clubId)))
    .map((p) => {
      const seasons = p.career.filter((c) => (c.regular?.clubId ?? c.post?.clubId) === clubId).length + 1;
      return { p, seasons, legend: seasons >= 4 || (p.youthClub === clubId && seasons >= 3), to: p.nextContract?.clubId ?? null };
    })
    .sort((a, b) => b.seasons - a.seasons || overall(b.p) - overall(a.p));
}

/** Ehrungen: Moral für ausgezeichnete Spieler (beim Übergang zur Saisonbilanz) */
export function applyAwardsMorale(world: World): World {
  const winners = new Set([...seasonAwards(world), ...allStarTeam(world)].map((a) => a.playerId).filter((x): x is string => !!x));
  if (!winners.size) return world;
  return { ...world, players: world.players.map((p) => (winners.has(p.id) ? { ...p, condition: { ...p.condition, morale: Math.min(100, p.condition.morale + AWARDS.MORALE_AWARD) } } : p)) };
}

const updShow = (world: World, clubId: string, f: (s: ClubSummer['show']) => ClubSummer['show']): World =>
  world.offseason ? setSummer(world, clubId, (x) => ({ ...x, show: f(x.show) })) : world;

/** Fanwahl auszählen: Sieger bekommt Moral, die Fans freuen sich */
export function countFanVote(world: World, clubId: string): World {
  if (!world.offseason || summerOf(world, clubId).show.fanVote) return world;
  const win = fanVoteNominees(world, clubId)[0];
  if (!win) return world;
  const w = updatePlayer(world, win.playerId, (p) => ({ ...p, condition: { ...p.condition, morale: Math.min(100, p.condition.morale + AWARDS.MORALE_FAN_VOTE) } }));
  return updShow(applyEffects(w, clubId, [{ kind: 'fans', amount: AWARDS.FANS_FAN_VOTE }], eventCtx(w, clubId, w.date)), clubId, (s) => ({ ...s, fanVote: win.playerId }));
}

/** Verabschiedung mit Ehrenrunde (höchstens 3): Fans und Kabine danken es */
export function honorFarewell(world: World, clubId: string, playerId: string): World;
export function honorFarewell(world: World, clubId: string, playerId: string): World | Refused {
  const show = world.offseason ? summerOf(world, clubId).show : null;
  if (show && !departures(world, clubId).some((d) => d.p.id === playerId)) return refuseInput(world, INPUT_MSG.unknown);
  if (!show || show.farewells.includes(playerId) || show.farewells.length >= 3) return world;
  const legend = departures(world, clubId).find((d) => d.p.id === playerId)?.legend;
  const w = applyEffects(world, clubId, [{ kind: 'fans', amount: legend ? AWARDS.FAREWELL_FANS_LEGEND : AWARDS.FAREWELL_FANS }, { kind: 'morale', target: 'team', amount: legend ? AWARDS.FAREWELL_MORALE_LEGEND : AWARDS.FAREWELL_MORALE }], eventCtx(world, clubId, world.date));
  return updShow(w, clubId, (s) => ({ ...s, farewells: [...s.farewells, playerId] }));
}

/** Kandidaten für die Trikotversteigerung (beliebteste Spieler) */
export const auctionCandidates = (world: World, clubId: string) =>
  squadOf(world, clubId).sort((a, b) => popularity(world, b) - popularity(world, a)).slice(0, 8);

/** Trikotversteigerung: Erlös je Spieler; Vereinskasse oder guter Zweck */
export function runAuction(world: World, clubId: string, playerIds: string[], purpose: 'club' | 'charity'): World;
export function runAuction(world: World, clubId: string, playerIds: string[], purpose: 'club' | 'charity'): World | Refused {
  if (!world.offseason || summerOf(world, clubId).show.auction || (Array.isArray(playerIds) && !playerIds.length)) return world;
  if (!isOneOf(purpose, ClubSummerSchema.shape.show.removeDefault().shape.auction.removeDefault().unwrap().shape.purpose.options)) return refuseInput(world);
  if (!Array.isArray(playerIds) || !playerIds.every((id) => typeof id === 'string' && world.players.some((x) => x.id === id))) return refuseInput(world, INPUT_MSG.unknown);
  const club = clubOf(world, clubId)!;
  const results = playerIds.slice(0, 5).map((id) => {
    const p = world.players.find((x) => x.id === id)!;
    const base = 800 + popularity(world, p) * 70 + club.fanBase * 30;
    const amount = Math.round((base * (0.7 + hash01(`auktion:${world.season}:${id}`) * 0.6) * (0.75 + club.mood.fans / 200)) / 10) * 10;
    return { playerId: id, amount };
  });
  const sum = results.reduce((t, r) => t + r.amount, 0);
  const effects = purpose === 'club'
    ? [{ kind: 'money' as const, amount: sum, cat: 'merch' as const }]
    : [{ kind: 'fans' as const, amount: 3 }, { kind: 'sponsors' as const, amount: 4 }, { kind: 'board' as const, amount: 2 }, { kind: 'fanBase' as const, amount: 0.3 }];
  const w = applyEffects(world, clubId, effects, eventCtx(world, clubId, world.date));
  return updShow(w, clubId, (s) => ({ ...s, auction: { purpose, results } }));
}
