/**
 * Social-Media-Feed (L-07): Posts von Fans, Spielern, Sponsoren und Gegnern passend zur echten Lage.
 * Rein darstellend – ändert nur `club.feed`, keine Werte. Läuft nach jedem Spieltag für Manager-Vereine (matchday.ts).
 * Inhalte: content/feed/ (Posts, Handles), Stellschrauben: config/social.ts.
 */
import { clubOf, squadOf, contractedTo } from '../base/index.ts';
import type { World, Club, Fixture, Player, FeedPost, FeedSender, FeedTone } from '@ehm/schema';
import { FEED_TONES } from '@ehm/schema';
import { Rng, clamp } from '../base/index.ts';
import { addDays, daysBetween } from '../base/index.ts';
import { isHuman } from '../base/index.ts';
import { compOf, fixturesOfClub, homeNation } from '../base/index.ts';
import { regularTableOf } from '../competition/index.ts';
import { ageOn } from '../base/index.ts';
import { SOCIAL } from '../config/social.ts';
import { MEDIA_TEAM } from '../config/business.ts';
import { bizOf } from '../business/index.ts';
import { stadiumSignals } from '../arena/index.ts';
import { POSTS, IMAGE_POOLS } from '../content/feed/posts.ts';
import { FIRST_NAMES, HOCKEY, FREE, FAN_PATTERNS, ULTRA_PATTERNS, ULTRA_NAMES, FAN_AVATARS } from '../content/feed/handles.ts';
import { SCHWERE_SPEC } from '../content/events/schwere.ts';
import type { FeedCond, FeedOccasion, FeedSubject, PostDef } from '../content/feed/format.ts';

export type { PostDef, FeedOccasion, FeedCond, FeedSubject };
export { POSTS as FEED_POSTS, IMAGE_POOLS as FEED_IMAGE_POOLS };

const WEEKDAY = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const NUM = ['', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht'];

/** Spieler im Fokus eines Posts mit seinen Zahlen aus dem Spiel */
interface Subj { p: Player; goals: number; points: number; pens: number; saves: number; shots: number }

/** Lage, auf die sich ein Post bezieht */
export interface FeedLage {
  date: string;
  club: Club;
  opp?: Club;
  fixture?: Fixture;
  home?: boolean;
  derby: boolean;
  playoffs: boolean;
  /** nur nach dem Spiel */
  won?: boolean;
  gf?: number;
  ga?: number;
  ot?: boolean;
  so?: boolean;
  winStreak: number;
  loseStreak: number;
  place: number;
  teams: number;
  points: number;
  fans: number;
  subjects: Partial<Record<FeedSubject, Subj>>;
  transfer?: 'in' | 'out';
  event?: { id: string; title: string; good: boolean; strict?: boolean };
  injuryDays?: number;
  attendance?: number;
  /** Anlass stadium (S-02a): Thema der Halle */
  stadium?: { topic: string; good: boolean };
  /** Ton-Verschiebung je Anlass (Verletzung −, Zugang + …) */
  shift: number;
}

// ---------------------------------------------------------------- Hilfen

const ascii = (s: string) => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9_.]/g, '');
const count = (rng: Rng, x: number) => Math.floor(x) + (rng.chance(x - Math.floor(x)) ? 1 : 0);
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp(t, 0, 1);
const fullName = (p: { firstName: string; lastName: string }) => `${p.firstName} ${p.lastName}`;

/** Grundmenge Posts je Woche nach Fanbasis */
export const feedWeekBase = (club: Club) => lerp(SOCIAL.WEEK_MIN, SOCIAL.WEEK_MAX, club.fanBase / 100);

function streaks(world: World, clubId: string): { win: number; lose: number } {
  const games = fixturesOfClub(world, clubId).filter((f) => f.result);
  let win = 0, lose = 0;
  for (let i = games.length - 1; i >= 0; i--) {
    const f = games[i], r = f.result!;
    const mine = f.home === clubId ? r.score[0] : r.score[1], theirs = f.home === clubId ? r.score[1] : r.score[0];
    if (mine > theirs) { if (lose) break; win++; } else { if (win) break; lose++; }
  }
  return { win, lose };
}

function baseLage(world: World, club: Club, date: string): FeedLage {
  const comp = compOf(world, club.id);
  const table = comp ? regularTableOf(world, comp, club.leagueId) : [];
  const i = table.findIndex((r) => r.clubId === club.id);
  const s = streaks(world, club.id);
  // nächster Gegner (für Gegner-Fans bei Tabelle und Verletzungen)
  const next = comp?.fixtures.find((f) => !f.result && (f.home === club.id || f.away === club.id));
  const opp = next ? world.clubs.find((c) => c.id === (next.home === club.id ? next.away : next.home)) : undefined;
  return {
    date, club, opp, derby: false, playoffs: false, winStreak: s.win, loseStreak: s.lose,
    place: i + 1 || Math.ceil(table.length / 2), teams: table.length || 14, points: i >= 0 ? table[i].pts : 0,
    fans: club.mood.fans, subjects: {}, shift: 0,
  };
}

/** Lage rund um ein Spiel (vor oder nach dem Anpfiff) */
function gameLage(world: World, club: Club, f: Fixture, date: string): FeedLage {
  const l = baseLage(world, club, date);
  const home = f.home === club.id;
  const opp = world.clubs.find((c) => c.id === (home ? f.away : f.home));
  const x: FeedLage = { ...l, fixture: f, opp, home, derby: !!opp && club.rivals.includes(opp.id), playoffs: f.stage !== 'regular' };
  const r = f.result;
  if (!r) return x;
  const side = home ? 0 : 1;
  const gf = r.score[side], ga = r.score[1 - side];
  const byId = new Map(world.players.map((p) => [p.id, p]));
  const stat = new Map<string, Subj>();
  const get = (id: string) => {
    const p = byId.get(id);
    if (!p) return null;
    if (!stat.has(id)) stat.set(id, { p, goals: 0, points: 0, pens: 0, saves: 0, shots: 0 });
    return stat.get(id)!;
  };
  for (const g of r.goals ?? []) {
    if (g.s !== side) continue;
    const s = get(g.p); if (s) { s.goals++; s.points++; }
    for (const a of g.a) { const t = get(a); if (t) t.points++; }
  }
  for (const pen of r.pens ?? []) if (pen.s === side) { const s = get(pen.p); if (s) s.pens++; }
  let goalie: Subj | undefined;
  for (const gk of r.gk ?? []) {
    if (gk.s !== side) continue;
    const s = get(gk.p);
    if (s) { s.shots += gk.sa; s.saves += gk.sa - gk.ga; if (!goalie || s.shots > goalie.shots) goalie = s; }
  }
  const all = [...stat.values()].filter((s) => s.p.position !== 'G' || s.goals + s.points > 0);
  const best = (k: (s: Subj) => number) => all.filter((s) => k(s) > 0).sort((a, b) => k(b) - k(a))[0];
  const scorer = best((s) => s.goals);
  const star = best((s) => s.points * 10 + s.goals) ?? scorer;
  const sinner = [...stat.values()].filter((s) => s.pens > 0).sort((a, b) => b.pens - a.pens)[0];
  const game = home ? club.stadium.games.find((g) => g.fixtureId === f.id) : undefined;
  return {
    ...x, won: gf > ga, gf, ga, ot: r.decidedIn === 'OT', so: r.decidedIn === 'SO',
    subjects: { scorer, star, goalie, sinner },
    attendance: game ? game.attendance.standing + game.attendance.seated + game.attendance.business : undefined,
  };
}

/** Stimmungswert der Lage (−2 … +2 vor der Streuung) aus Sicht des eigenen Vereins; `game` = nur der Spielanteil */
function moodScore(l: FeedLage): { all: number; game: number } {
  let game = 0;
  if (l.won !== undefined) {
    game = l.won ? 1 : -1;
    const diff = Math.abs((l.gf ?? 0) - (l.ga ?? 0));
    if (diff >= 4) game += l.won ? 0.6 : -0.6;
    if (!l.won && (l.ot || l.so)) game += 0.6;
    if (l.derby) game *= 1.3;
    if (l.playoffs) game *= 1.2;
  }
  let s = game + l.shift;
  if (l.winStreak >= 3) s += 0.5;
  if (l.loseStreak >= 3) s -= 0.6 + 0.15 * (l.loseStreak - 3);
  s += ((l.fans - 50) / 50) * 0.7;
  s += (((l.teams + 1) / 2 - l.place) / l.teams) * 1.0;
  return { all: s, game };
}

// ---------------------------------------------------------------- Bedingungen und Platzhalter

function subjectOf(def: PostDef, l: FeedLage, roster: Player[], rng: Rng): Subj | null | undefined {
  if (!def.subject) return undefined;
  if (def.subject === 'any') {
    const s = l.subjects.any;
    if (s) return s;
    const pool = roster.filter((p) => !p.injury);
    if (!pool.length) return null;
    return { p: rng.pick(pool), goals: 0, points: 0, pens: 0, saves: 0, shots: 0 };
  }
  return l.subjects[def.subject] ?? null;
}

export function feedCondOk(c: FeedCond | undefined, l: FeedLage, s: Subj | undefined, world: World): boolean {
  if (!c) return true;
  const game = l.won !== undefined;
  const diff = game ? Math.abs(l.gf! - l.ga!) : 0;
  const bad = (cond: boolean) => !cond;
  if (c.won !== undefined && (!game || l.won !== c.won)) return false;
  if (c.home !== undefined && l.home !== c.home) return false;
  if (c.derby !== undefined && l.derby !== c.derby) return false;
  if (c.playoffs !== undefined && l.playoffs !== c.playoffs) return false;
  if (c.close && bad(game && diff === 1)) return false;
  if (c.blowout && bad(game && diff >= 4)) return false;
  if (c.overtime && bad(game && !!l.ot)) return false;
  if (c.shootout && bad(game && !!l.so)) return false;
  if (c.shutout && bad(game && l.ga === 0)) return false;
  if (c.shutoutAgainst && bad(game && l.gf === 0)) return false;
  if (c.winStreakAtLeast !== undefined && l.winStreak < c.winStreakAtLeast) return false;
  if (c.losingStreakAtLeast !== undefined && l.loseStreak < c.losingStreakAtLeast) return false;
  if (c.placeAtMost !== undefined && l.place > c.placeAtMost) return false;
  if (c.placeAtLeast !== undefined && l.place < c.placeAtLeast) return false;
  if (c.bottom !== undefined && (l.place > (l.teams * 2) / 3) !== c.bottom) return false;
  if (c.top !== undefined && (l.place <= l.teams / 3) !== c.top) return false;
  if (c.fansBelow !== undefined && l.fans >= c.fansBelow) return false;
  if (c.fansAbove !== undefined && l.fans <= c.fansAbove) return false;
  if (c.months && !c.months.includes(Number(l.date.slice(5, 7)))) return false;
  if (c.transfer && l.transfer !== c.transfer) return false;
  if (c.event && (!l.event || !c.event.includes(l.event.id))) return false;
  if (c.eventGood !== undefined && (!l.event || l.event.good !== c.eventGood)) return false;
  if (c.stadium && (!l.stadium || !c.stadium.includes(l.stadium.topic))) return false;
  const needsSubj = c.goalsAtLeast !== undefined || c.pointsAtLeast !== undefined || c.penaltiesAtLeast !== undefined || c.savePctAtLeast !== undefined
    || c.savePctBelow !== undefined || c.subjectTrait || c.subjectPos || c.subjectImport !== undefined || c.subjectYoung || c.subjectVeteran;
  if (!needsSubj) return true;
  if (!s) return false;
  if (c.goalsAtLeast !== undefined && s.goals < c.goalsAtLeast) return false;
  if (c.pointsAtLeast !== undefined && s.points < c.pointsAtLeast) return false;
  if (c.penaltiesAtLeast !== undefined && s.pens < c.penaltiesAtLeast) return false;
  const pct = s.shots ? (s.saves / s.shots) * 100 : null;
  if (c.savePctAtLeast !== undefined && (pct === null || pct < c.savePctAtLeast)) return false;
  if (c.savePctBelow !== undefined && (pct === null || pct >= c.savePctBelow)) return false;
  if (c.subjectTrait && !c.subjectTrait.some((t) => s.p.traits.some((x) => x.id === t && x.strength >= 50))) return false;
  if (c.subjectPos) {
    const pos = s.p.position === 'G' ? 'G' : s.p.position === 'LD' || s.p.position === 'RD' ? 'D' : 'F';
    if (pos !== c.subjectPos) return false;
  }
  if (c.subjectImport !== undefined && !s.p.nationalities.includes(homeNation(world, l.club.id)) !== c.subjectImport) return false;
  if (c.subjectYoung && ageOn(s.p.birthDate, l.date) > 21) return false;
  if (c.subjectVeteran && ageOn(s.p.birthDate, l.date) < 32) return false;
  return true;
}

/** Platzhalter füllen; null, wenn einer in dieser Lage fehlt */
export function fillFeedText(text: string, vars: Record<string, string | undefined>): string | null {
  let missing = false;
  const out = text.replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = vars[k];
    if (v === undefined || v === '') { missing = true; return ''; }
    return v;
  });
  return missing ? null : out.replace(/\.\.(?!\.)/g, '.');
}

function varsOf(world: World, l: FeedLage, s: Subj | undefined): Record<string, string | undefined> {
  const c = l.club, o = l.opp;
  const coach = world.staff.find((x) => x.role === 'headCoach' && contractedTo(x, c.id));
  const capId = c.matchplan?.captain;
  const cap = capId ? world.players.find((p) => p.id === capId) : undefined;
  const sponsor = c.sponsors.deals[0]?.name;
  const comp = compOf(world, c.id);
  const ser = l.fixture?.seriesId ? comp?.series.find((x) => x.id === l.fixture!.seriesId) : undefined;
  const serStand = ser ? (ser.high === c.id ? `${ser.winsHigh}:${ser.winsLow}` : `${ser.winsLow}:${ser.winsHigh}`) : undefined;
  const next = comp?.fixtures.find((f) => !f.result && (f.home === c.id || f.away === c.id) && f.date > l.date);
  const gameDate = l.fixture && !l.fixture.result ? l.fixture.date : next?.date;
  const decided = l.ot ? ' n. V.' : l.so ? ' n. P.' : '';
  const pct = s && s.shots ? `${((s.saves / s.shots) * 100).toFixed(1).replace('.', ',')} %` : undefined;
  const streak = Math.max(l.winStreak, l.loseStreak);
  return {
    verein: c.name, kurz: c.shortName, stadt: c.city, halle: c.arena.name,
    gegner: o?.name, gegnerKurz: o?.shortName, gegnerStadt: o?.city,
    ergebnis: l.won !== undefined ? `${l.gf}:${l.ga}${decided}` : undefined,
    ergebnisGegner: l.won !== undefined ? `${l.ga}:${l.gf}${decided}` : undefined,
    spieler: s ? fullName(s.p) : undefined, spielerVorname: s?.p.firstName, spielerNachname: s?.p.lastName,
    tore: s && s.goals ? String(s.goals) : undefined, punkte: s && s.points ? String(s.points) : undefined,
    paraden: s && s.shots ? String(s.saves) : undefined, fangquote: pct, strafen: s && s.pens ? String(s.pens) : undefined,
    platz: String(l.place), punkteTabelle: String(l.points), serie: streak >= 2 ? String(streak) : undefined,
    zuschauer: l.attendance ? l.attendance.toLocaleString('de-DE') : undefined,
    trainer: coach ? fullName(coach) : undefined, kapitaen: cap ? fullName(cap) : undefined, sponsor,
    ausfall: l.injuryDays ? (l.injuryDays >= 14 ? `${NUM[Math.min(8, Math.round(l.injuryDays / 7))] || Math.round(l.injuryDays / 7)} Wochen` : 'etwa eine Woche') : undefined,
    termin: l.event?.title, runde: ser?.roundName, serienstand: serStand,
    tag: gameDate ? WEEKDAY[new Date(`${gameDate}T12:00:00Z`).getUTCDay()] : undefined,
  };
}

// ---------------------------------------------------------------- Absender

interface Author { name: string; handle: string; avatar: string }

function build(pattern: string, rng: Rng, club: Club): string {
  const year = rng.chance(0.5) ? String(rng.int(1965, 2009)) : String(rng.int(65, 99)).padStart(2, '0');
  return ascii(pattern
    .replace('{vorname}', rng.pick(FIRST_NAMES)).replace('{kurz}', club.shortName).replace('{stadt}', club.city.split(/[\s-]/)[0])
    .replace('{jahr}', year).replace('{zahl}', String(rng.int(1, 99))).replace('{hockey}', rng.pick(HOCKEY))
    .replace('{frei}', rng.pick(FREE)).replace('{frei2}', rng.pick(FREE))).slice(0, 24);
}

/** Stammposter Nr. i eines Vereins (fest über Verein + Nummer) */
export function fanAuthor(club: Club, i: number): Author {
  const rng = new Rng(`feedfan:${club.id}:${i}`);
  const first = rng.pick(FIRST_NAMES);
  const handle = build(rng.pick(FAN_PATTERNS), rng, club);
  const name = rng.chance(0.6) ? `${first} ${String.fromCharCode(65 + rng.int(0, 25))}.` : handle.replace(/[_.]/g, ' ').replace(/\d+$/, '').trim() || first;
  return { name, handle, avatar: `img:feed/${rng.pick(FAN_AVATARS)}` };
}

function ultraAuthor(club: Club, i: number): Author {
  const rng = new Rng(`feedultra:${club.id}:${i}`);
  const frei = rng.pick(FREE);
  const name = rng.pick(ULTRA_NAMES).replace('{stadt}', club.city).replace('{frei}', frei);
  return { name, handle: build(rng.pick(ULTRA_PATTERNS).replace('{frei}', frei), rng, club), avatar: `img:feed/${rng.chance(0.5) ? 'avatar-schal' : 'avatar-trikot'}` };
}

function playerAuthor(p: Player): Author {
  const n = Number.parseInt(p.id.replace(/\D/g, '').slice(-2) || '0', 10) % 100;
  return { name: fullName(p), handle: ascii(`${p.firstName}${p.lastName}${n || ''}`).toLowerCase().slice(0, 24), avatar: `player:${p.id}` };
}

function author(from: FeedSender, l: FeedLage, s: Subj | undefined, rng: Rng): Author | null {
  const c = l.club;
  switch (from) {
    case 'fan': return fanAuthor(c, rng.int(0, Math.round(lerp(SOCIAL.REGULARS_MIN, SOCIAL.REGULARS_MAX, c.fanBase / 100)) - 1));
    case 'ultra': return ultraAuthor(c, rng.int(0, 1));
    case 'player': return s ? playerAuthor(s.p) : null;
    case 'sponsor': {
      const d = c.sponsors.deals.length ? rng.pick(c.sponsors.deals) : null;
      return d ? { name: d.name, handle: ascii(d.name).slice(0, 24), avatar: `sponsor:${d.type}:${d.name}` } : null;
    }
    case 'oppFan': return l.opp ? fanAuthor(l.opp, rng.int(0, 9)) : null;
    case 'oppClub': return l.opp ? { name: l.opp.name, handle: ascii(l.opp.name).slice(0, 24), avatar: `club:${l.opp.id}` } : null;
    case 'club': return { name: c.name, handle: ascii(c.name).slice(0, 24), avatar: `club:${c.id}` };
  }
}

// ---------------------------------------------------------------- Auswahl

const toneIndex = (t: FeedTone) => 2 - FEED_TONES.indexOf(t); // euphoric 2 … angry −2

/** Einen Post für Absender + Anlass in dieser Lage erzeugen (oder null) */
export function makePost(world: World, l: FeedLage, from: FeedSender, on: FeedOccasion, rng: Rng, recent: Set<string>, date: string): FeedPost | null {
  const roster = squadOf(world, l.club.id);
  const sc = moodScore(l);
  const raw = from === 'oppFan' || from === 'oppClub' ? -sc.game : sc.all;
  const want = clamp(Math.round(raw + rng.float(-SOCIAL.TONE_NOISE, SOCIAL.TONE_NOISE)), -2, 2);
  const opts: { def: PostDef; s: Subj | undefined; text: string; w: number }[] = [];
  for (const def of POSTS) {
    if (def.from !== from || def.on !== on || recent.has(def.id)) continue;
    // Sommer-Termine (Z-6) und schwere Ereignisse (A-74): nur Posts, die genau diesen Anlass nennen
    if (l.event?.strict && !def.if?.event?.includes(l.event.id)) continue;
    const s = subjectOf(def, l, roster, rng);
    if (s === null) continue;
    if (!feedCondOk(def.if, l, s, world)) continue;
    const text = fillFeedText(def.text, varsOf(world, l, s));
    if (!text) continue;
    const d = Math.abs(toneIndex(def.tone) - want);
    opts.push({ def, s, text, w: d === 0 ? 4 : d === 1 ? 1.2 : d === 2 ? 0.15 : 0.02 });
  }
  if (!opts.length) return null;
  const o = rng.weighted(opts, opts.map((x) => x.w));
  const a = author(from, l, o.s, rng);
  if (!a) return null;
  const good = toneIndex(o.def.tone) >= 0;
  const pool = o.def.image ?? IMAGE_POOLS.find((p) => (!p.from || p.from.includes(from)) && (!p.on || p.on.includes(on)) && (p.good === undefined || p.good === good))?.pool;
  const image = pool?.length && rng.chance(o.def.image ? SOCIAL.IMAGE_SHARE * 1.5 : SOCIAL.IMAGE_SHARE) ? `feed/${rng.pick(pool)}` : undefined;
  const base = SOCIAL.LIKES_BASE + SOCIAL.LIKES_SQ * ((from === 'oppFan' || from === 'oppClub') && l.opp ? l.opp.fanBase : l.club.fanBase) ** 2;
  const likes = Math.round(base * rng.float(0.3, 1.6) * SOCIAL.LIKES_BY[from] * (Math.abs(toneIndex(o.def.tone)) === 2 ? 1.3 : 1));
  recent.add(o.def.id);
  return {
    def: o.def.id, date, from, name: a.name, handle: a.handle, avatar: a.avatar, text: o.text, tone: o.def.tone,
    ...(image ? { image, tint: from === 'oppFan' || from === 'oppClub' ? l.opp?.id : l.club.id } : {}),
    likes, comments: Math.round(likes * rng.float(SOCIAL.COMMENTS[0], SOCIAL.COMMENTS[1])),
  };
}

function senderFor(on: FeedOccasion, l: FeedLage, rng: Rng): FeedSender {
  const mix = SOCIAL.MIX[on];
  const ok = (s: FeedSender) => (s === 'sponsor' ? l.club.sponsors.deals.length > 0 : s === 'oppFan' || s === 'oppClub' ? !!l.opp : true);
  const list = (Object.keys(mix) as FeedSender[]).filter(ok);
  return rng.weighted(list, list.map((s) => mix[s]));
}

/** Sommer-Termin (Z-6) für den Feed: Kennung (`termin.<id>` in den Posts) und Titel */
export interface FeedTermin { id: string; title: string; date?: string }

/**
 * Feed eines Manager-Vereins für den Zeitraum seit dem letzten Lauf bis `date` fortschreiben; `played` = heutige Spiele.
 * Sommerpause (`summer`): kein Alltag und keine Tabelle, dafür Posts zu den Terminen des Tages.
 */
/** `calm` = Ruhe im Verein (P-12, von `flow` übergeben, rein darstellend: Menge und Tonlage des Alltags) */
export function runFeed(world: World, clubId: string, date: string, played: Fixture[], summer?: { termine: FeedTermin[] }, calm?: number): World {
  const club = clubOf(world, clubId);
  if (!club || !compOf(world, clubId)) return world;
  const rng = new Rng(`feed:${clubId}:${date}`);
  const last = club.feed.last && club.feed.last < date ? club.feed.last : addDays(date, -7);
  const span = clamp(daysBetween(last, date), 1, 14);
  const dayIn = () => addDays(last, rng.int(1, span));
  const B = feedWeekBase(club);
  const recent = new Set(club.feed.posts.slice(0, SOCIAL.NO_REPEAT).map((p) => p.def));
  const out: FeedPost[] = [];
  const add = (l: FeedLage, on: FeedOccasion, n: number, when: () => string) => {
    for (let i = 0; i < n; i++) {
      const from = senderFor(on, l, rng);
      const post = makePost(world, l, from, on, rng, recent, when()) ?? (from !== 'fan' ? makePost(world, l, 'fan', on, rng, recent, when()) : null);
      if (post) out.push(post);
    }
  };
  const base0 = baseLage(world, club, date);
  const base: FeedLage = calm === undefined ? base0 : { ...base0, shift: base0.shift + (calm / 100) * SOCIAL.CALM_TONE };
  // Alltag und Tabelle über den Zeitraum verteilt (P-12: mehr Posts, je unruhiger oder euphorischer der Verein)
  const daily = summer ? 0 : count(rng, B * SOCIAL.DAILY_SHARE * span / 7 * (calm === undefined ? 1 : 1 + (Math.abs(calm) / 100) * SOCIAL.CALM_VOLUME));
  for (let i = 0; i < daily; i++) add(base, rng.chance(0.25) ? 'table' : 'daily', 1, dayIn);
  // Spiele des Tages: Vorbericht am Vortag, Ergebnis am Spieltag
  for (const f of played.filter((x) => x.result && (x.home === clubId || x.away === clubId))) {
    const after = gameLage(world, club, f, date);
    const before: FeedLage = { ...gameLage(world, club, { ...f, result: undefined }, addDays(f.date, -1)), winStreak: Math.max(0, after.winStreak - (after.won ? 1 : 0)), loseStreak: Math.max(0, after.loseStreak - (after.won ? 0 : 1)) };
    const mult = (after.derby ? SOCIAL.DERBY : 1) * (after.playoffs ? SOCIAL.PLAYOFFS : 1) * (Math.max(after.winStreak, after.loseStreak) >= 3 ? SOCIAL.STREAK : 1);
    const eve = addDays(f.date, -1) > last ? addDays(f.date, -1) : f.date;
    add(before, 'preview', count(rng, B * SOCIAL.PREVIEW_SHARE * mult), () => eve);
    add(after, 'result', count(rng, B * SOCIAL.RESULT_SHARE * mult), () => f.date);
  }
  // Medienteam (S-02b): der eigene Verein postet – zu Spielen und unter der Woche, je stärker das Team, desto öfter
  const clubPost = MEDIA_TEAM.POST[bizOf(club).media];
  if (clubPost > 0) {
    for (const f of played.filter((x) => x.result && (x.home === clubId || x.away === clubId))) {
      if (!rng.chance(clubPost)) continue;
      const post = makePost(world, gameLage(world, club, f, date), 'club', 'result', rng, recent, f.date);
      if (post) out.push(post);
    }
    for (let i = 0; i < (summer ? 0 : count(rng, clubPost * 2 * span / 7)); i++) {
      const post = makePost(world, base, 'club', 'daily', rng, recent, dayIn());
      if (post) out.push(post);
    }
  }
  // Zu- und Abgänge (Vergleich mit dem Kader beim letzten Lauf)
  const roster = squadOf(world, clubId);
  const ids = roster.map((p) => p.id);
  if (club.feed.roster.length) {
    const before = new Set(club.feed.roster);
    const now = new Set(ids);
    const moves = [
      ...roster.filter((p) => !before.has(p.id)).map((p) => ({ p, dir: 'in' as const })),
      ...club.feed.roster.filter((id) => !now.has(id)).map((id) => ({ p: world.players.find((x) => x.id === id), dir: 'out' as const })),
    ].filter((m): m is { p: Player; dir: 'in' | 'out' } => !!m.p).slice(0, 4);
    for (const m of moves) {
      const l: FeedLage = { ...base, transfer: m.dir, shift: m.dir === 'in' ? 0.4 : -0.3, subjects: { news: { p: m.p, goals: 0, points: 0, pens: 0, saves: 0, shots: 0 } } };
      add(l, 'transfer', SOCIAL.PER_TRANSFER + (B >= SOCIAL.BIG_CLUB ? 1 : 0), dayIn);
    }
  }
  // Längere Verletzungen, die im Zeitraum passiert sind
  for (const p of roster) {
    const inj = p.injury;
    if (!inj || inj.date <= last || inj.date > date) continue;
    const days = daysBetween(inj.date, inj.out);
    if (days < SOCIAL.INJURY_DAYS) continue;
    const l: FeedLage = { ...base, injuryDays: days, shift: -0.5, subjects: { news: { p, goals: 0, points: 0, pens: 0, saves: 0, shots: 0 } } };
    add(l, 'injury', SOCIAL.PER_INJURY + (B >= SOCIAL.BIG_CLUB ? 1 : 0), () => inj.date);
  }
  // Halle (S-02a): nach Heimspielen Rückmeldungen, wenn etwas passt oder nicht passt (schlechte Signale häufiger)
  const builtNews = world.market.news.some((n) => n.mine && n.topic === 'stadium.build' && n.date > last && n.date <= date);
  for (const f of played.filter((x) => x.result && x.home === clubId)) {
    const game = club.stadium.games.find((g) => g.fixtureId === f.id);
    if (!game) continue;
    const signals = stadiumSignals(world, club, game, builtNews);
    if (!signals.length) continue;
    const bad = signals.some((s) => !s.good);
    const n = (rng.chance(SOCIAL.STADIUM_CHANCE) ? 1 : 0) + (bad && rng.chance(SOCIAL.STADIUM_SECOND) ? 1 : 0);
    const used = new Set<string>();
    for (let i = 0; i < n; i++) {
      const pool = signals.filter((s) => !used.has(s.topic));
      if (!pool.length) break;
      const s = rng.weighted(pool, pool.map((x) => x.weight));
      used.add(s.topic);
      const l: FeedLage = { ...gameLage(world, club, f, date), stadium: { topic: s.topic, good: s.good }, shift: s.good ? 1 : -1.5, subjects: {} };
      const senders = SOCIAL.STADIUM_FROM[s.topic] ?? ['fan'];
      const from = rng.pick(senders.filter((x) => (x === 'sponsor' ? club.sponsors.deals.length > 0 : true)));
      const post = from ? makePost(world, l, from, 'stadium', rng, recent, f.date) ?? makePost(world, l, 'fan', 'stadium', rng, recent, f.date) : null;
      if (post) out.push(post);
    }
  }
  // Sommer-Termine (Z-6): Reaktionen am Tag des Termins; Saisonbilanz-Termine je nach Abschneiden
  for (const t of summer?.termine ?? []) {
    const id = `termin.${t.id}`;
    const good = SOCIAL.SUMMER_JUDGED.includes(t.id) ? base.place <= Math.ceil(base.teams / 2) : true;
    const l: FeedLage = { ...base, event: { id, title: t.title, good, strict: true }, shift: good ? 0.5 : -0.5 };
    const day = t.date ?? date;
    add(l, 'event', count(rng, SOCIAL.SUMMER_POSTS * (B >= SOCIAL.BIG_CLUB ? 1.4 : 1)), () => day);
    if (clubPost > 0 && rng.chance(Math.min(1, clubPost * 1.5))) {
      const post = makePost(world, l, 'club', 'event', rng, recent, day);
      if (post) out.push(post);
    }
  }
  // Termine, Spieltagsaktionen, Zufallsereignisse
  for (const e of club.events.log.filter((x) => x.date > last && x.date <= date)) {
    // P-12 b3a: öffentliche bzw. durchgesickerte Anlässe immer und als Schwall
    // schwere Zufallsereignisse immer als Schwall und nur mit eigenen Beiträgen (A-74)
    const severe = SCHWERE_SPEC.some((x) => x.id === e.defId);
    const loud = e.loud || severe;
    if (!loud && !rng.chance(SOCIAL.EVENT_CHANCE)) continue;
    const good = e.tone === 'good';
    const l: FeedLage = { ...base, event: { id: e.defId, title: e.title, good, ...(severe && { strict: true }) }, shift: good ? 0.5 : e.tone === 'bad' ? -0.5 : 0 };
    add(l, 'event', 1 + (loud ? SOCIAL.LOUD_POSTS : 0), () => e.date);
  }
  out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const posts = [...out, ...club.feed.posts].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, SOCIAL.MAX_POSTS);
  return { ...world, clubs: world.clubs.map((c) => (c.id === clubId ? { ...c, feed: { posts, roster: ids, last: date } } : c)) };
}

/** Feeds aller Manager-Vereine nach einem Spieltag */
export function runFeeds(world: World, date: string, played: Fixture[], calm?: (clubId: string) => number): World {
  let w = world;
  for (const c of world.clubs) if (isHuman(c)) w = runFeed(w, c.id, date, played, undefined, calm?.(c.id));
  return w;
}
