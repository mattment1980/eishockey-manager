/**
 * Meisterfeier (P-31): Was die Präsentation zeigt – reine Berechnung aus der Welt, nichts wird gespeichert.
 * Die Auswahl der Bilder und Texte hängt am Titel (Verein + Saison): Dieselbe Feier sieht beim erneuten Ansehen gleich aus.
 */
import type { Competition, FeedPost, Player, Series, StatLine, World } from '@ehm/schema';
import { compOf, clubOf, hash01, playerIndex, regularTable } from '@ehm/core';
import { HEADLINES, PARAGRAPHS, POSTS, SUBLINES, type Line, type PartyFacts } from './texts.ts';

/** Meister der letzten so vielen Jahre auf der Pokal-Folie */
const PAST_YEARS = 10;
/** „Lange gewartet“ schreibt die Zeitung erst, wenn so viele Meister ohne den Verein bekannt sind */
const KNOWN_YEARS = 5;
/** Torhüter ab diesem Anteil der Spiele des Stammtorhüters */
const GOALIE_SHARE = 0.4;

export type SlideKind = 'trophy' | 'photo' | 'playoffs' | 'table' | 'best' | 'fans' | 'paper' | 'team';
export interface Slide { kind: SlideKind; img: string; seconds: number }

/** Folien in fester Folge (Matthias 23.12.2026), vor jeder ein Feierbild aus der genannten Gruppe */
const FLOW: [group: string, kind: SlideKind, seconds: number][] = [
  ['eis', 'playoffs', 9], ['kabine', 'table', 9], ['fans', 'best', 10], ['eis', 'fans', 12], ['stadt', 'paper', 12], ['kabine', 'team', 16],
];
const GROUPS = ['eis', 'kabine', 'fans', 'stadt'];
const PHOTO_SECONDS = 5;
const TROPHY_SECONDS = 10;

const pick = <T,>(list: T[], key: string): T => list[Math.floor(hash01(key) * list.length)];
/** Liste in einer am Schlüssel festgemachten Zufallsfolge */
const shuffled = <T,>(list: T[], key: string): T[] => list.map((x, i) => ({ x, h: hash01(`${key}:${i}`) })).sort((a, b) => a.h - b.h).map((o) => o.x);

/** Wettbewerb, den der Verein in dieser Saison gewonnen hat, sonst null */
export function titleOf(world: World, clubId: string): Competition | null {
  const comp = compOf(world, clubId);
  return comp?.champion === clubId ? comp : null;
}
const keyOf = (world: World, clubId: string, comp: Competition) => `${world.seed}.${clubId}.${comp.year}`;
/** Merker „Feier schon gesehen“ (Ansichts-Merker im Browser) */
export const partyFlag = (world: World, clubId: string, comp: Competition) => `feier.${keyOf(world, clubId, comp)}`;

/** Ablauf: Pokal, dann je Folie ein Feierbild. Ohne weiteres unbenutztes Bild folgt die Folie direkt. */
export function buildSlides(key: string, images: (group: string) => string[]): Slide[] {
  const pools = new Map(GROUPS.map((g) => [g, shuffled(images(g), `${key}:${g}`)]));
  const next = (group: string): string | null => {
    const own = pools.get(group)!;
    if (own.length) return own.shift()!;
    // Gruppe leer: aus der mit den meisten übrigen Bildern
    const rest = [...pools.values()].sort((a, b) => b.length - a.length)[0];
    return rest.shift() ?? null;
  };
  const trophies = images('pokal');
  const slides: Slide[] = [{ kind: 'trophy', img: trophies.length ? pick(trophies, `${key}:pokal`) : 'match/meister', seconds: TROPHY_SECONDS }];
  let img = slides[0].img;
  for (const [group, kind, seconds] of FLOW) {
    const photo = next(group);
    if (photo) { img = photo; slides.push({ kind: 'photo', img, seconds: PHOTO_SECONDS }); }
    slides.push({ kind, img, seconds });
  }
  return slides;
}

export interface Best { label: string; player: Player; value: string }

const points = (s: StatLine) => s.g + s.a;
const saveRate = (s: StatLine) => (s.sa ? (s.sa - s.ga) / s.sa : 0);
const add = (a: StatLine | undefined, b: StatLine | undefined): StatLine | undefined =>
  a && b ? { ...a, gp: a.gp + b.gp, g: a.g + b.g, a: a.a + b.a, gs: a.gs + b.gs, sa: a.sa + b.sa, ga: a.ga + b.ga, w: a.w + b.w, so: a.so + b.so } : a ?? b;

export function partyData(world: World, clubId: string) {
  const comp = titleOf(world, clubId);
  const club = clubOf(world, clubId);
  if (!comp || !club) return null;
  const key = keyOf(world, clubId, comp);
  const players = playerIndex(world);
  const year = comp.year + 1;

  // Meister der letzten Jahre in dieser Liga (nur gespielte Saisons)
  const past = new Map<number, string>();
  for (const a of world.archive) {
    if (a.leagueId !== club.leagueId || a.season >= comp.year || a.season < comp.year - PAST_YEARS || !a.champion) continue;
    past.set(a.season, clubOf(world, a.champion)?.name ?? a.clubs[a.champion]?.name ?? '');
  }
  const champions = [...past].sort((a, b) => b[0] - a[0]).filter(([, name]) => name).map(([season, name]) => ({ year: season + 1, name }));

  // Eigene Serien in der Reihenfolge der Runden
  const road = comp.series.filter((s) => s.winner === clubId && s.stage !== 'playdowns').sort((a, b) => a.roundNo - b.roundNo).map((s: Series) => ({
    round: s.roundName, opponent: s.high === clubId ? s.low : s.high, won: Math.max(s.winsHigh, s.winsLow), lost: Math.min(s.winsHigh, s.winsLow),
    games: comp.fixtures.filter((f) => f.seriesId === s.id && f.result).sort((a, b) => a.day - b.day).map((f) => {
      const i = f.home === clubId ? 0 : 1;
      return { id: f.id, own: f.result!.score[i], opp: f.result!.score[1 - i], extra: f.result!.decidedIn };
    }),
  }));

  const table = regularTable(world, club.leagueId);
  const place = table.findIndex((r) => r.clubId === clubId) + 1;

  // Spieler, die für den Verein gespielt haben (Hauptrunde + Playoffs)
  const reg = comp.stats.regular, post = comp.stats.post;
  const own = (s: StatLine | undefined) => (s?.clubId === clubId && s.gp > 0 ? s : undefined);
  const squad = [...new Set([...Object.keys(reg), ...Object.keys(post)])].flatMap((id) => {
    const player = players.get(id), all = add(own(reg[id]), own(post[id]));
    return player && all ? [{ player, all, post: own(post[id]) }] : [];
  });
  const skaters = squad.filter((x) => x.player.position !== 'G');
  const goalies = squad.filter((x) => x.player.position === 'G');
  const top = <T,>(list: T[], f: (x: T) => number): T | undefined => [...list].sort((a, b) => f(b) - f(a))[0];
  const best: Best[] = [];
  const scorer = top(skaters, (x) => points(x.all) * 100 + x.all.g);
  if (scorer) best.push({ label: 'Topscorer', player: scorer.player, value: `${points(scorer.all)} Punkte (${scorer.all.g} Tore, ${scorer.all.a} Vorlagen)` });
  const goals = top(skaters, (x) => x.all.g * 100 + x.all.a);
  if (goals) best.push({ label: 'Torjäger', player: goals.player, value: `${goals.all.g} Tore in ${goals.all.gp} Spielen` });
  const hero = top(skaters.filter((x) => x.post), (x) => points(x.post!) * 100 + x.post!.g);
  if (hero) best.push({ label: 'Playoff-Held', player: hero.player, value: `${points(hero.post!)} Punkte in ${hero.post!.gp} Playoff-Spielen` });
  const most = Math.max(0, ...goalies.map((x) => x.all.gs));
  const goalie = top(goalies.filter((x) => x.all.gs >= most * GOALIE_SHARE), (x) => saveRate(x.all));
  if (goalie) best.push({ label: 'Rückhalt im Tor', player: goalie.player, value: `${(saveRate(goalie.all) * 100).toFixed(1).replace('.', ',')} % Fangquote, ${goalie.all.w} Siege` });

  const line = (p: Player) => (p.position === 'G' ? 0 : p.position === 'LD' || p.position === 'RD' ? 1 : 2);
  const team = squad.sort((a, b) => line(a.player) - line(b.player) || b.all.gp - a.all.gp).map((x) => x.player);
  const coach = world.staff.find((s) => s.role === 'headCoach' && s.contract?.clubId === clubId) ?? null;

  const final = road[road.length - 1];
  const rival = final ? clubOf(world, final.opponent) : undefined;
  const facts: PartyFacts = {
    stadt: club.city, verein: club.name, kurz: club.shortName, jahr: String(year), liga: world.leagues.find((l) => l.id === club.leagueId)?.name ?? '',
    gegner: rival?.city ?? '', serie: final ? `${final.won}:${final.lost}` : '', platz: place,
    topscorer: scorer ? `${scorer.player.firstName} ${scorer.player.lastName}` : '', held: hero?.player.lastName ?? '', torwart: goalie?.player.lastName ?? '',
    sweep: !!final && final.lost === 0, full: !!final && final.won - final.lost === 1, erster: champions.length >= KNOWN_YEARS && !champions.some((c) => c.name === club.name),
  };

  // Texte: passende Zeilen, Platzhalter gefüllt, je Titel fest gewählt
  const fill = (t: string) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(facts[k as keyof PartyFacts] ?? ''));
  const fitting = (list: Line[]) => list.filter((l) => !l.if || l.if(facts)).map((l) => l.text);
  const one = (list: Line[], k: string) => fill(pick(fitting(list), `${key}:${k}`));
  const paper = { headline: one(HEADLINES, 'head'), sub: one(SUBLINES, 'sub'), paras: PARAGRAPHS.map((list, i) => one(list, `para${i}`)) };

  const posts: FeedPost[] = shuffled(POSTS.fan.filter((p) => !p.if || p.if(facts)), `${key}:fan`).slice(0, 3).concat(
    pick(POSTS.ultra, `${key}:ultra`), pick(POSTS.club, `${key}:club`), rival ? [pick(POSTS.rival, `${key}:rival`)] : [],
  ).map((p, i) => ({
    def: `feier-${i}`, date: world.date, from: p.from, tone: 'euphoric' as const, text: fill(p.text),
    name: p.from === 'club' ? club.name : p.from === 'oppClub' ? rival!.name : fill(p.name),
    handle: p.from === 'club' ? club.shortName : p.from === 'oppClub' ? rival!.shortName : fill(p.handle).replace(/[^\w]/g, ''),
    avatar: p.from === 'club' ? `club:${club.id}` : p.from === 'oppClub' ? `club:${rival!.id}` : `img:feed/${p.avatar}`,
    likes: Math.round(120 + hash01(`${key}:l${i}`) * club.fanBase * 45), comments: Math.round(8 + hash01(`${key}:c${i}`) * club.fanBase * 4),
  }));

  return { key, comp, club, year, league: facts.liga, champions, road, table, place, best, team, coach, paper, posts };
}
export type PartyData = NonNullable<ReturnType<typeof partyData>>;
