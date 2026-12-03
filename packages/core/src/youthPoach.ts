/**
 * Abwerbung im Nachwuchs (S-01b Teil 2, Entscheidungen 5 und 16, Projekt `jugendarbeit.md`).
 *
 * - **Gegen den Manager:** im Dezember und im Sommer fragen Vereine mit höherer Liga oder besserem Akademie-Ruf bei
 *   Top-Talenten an (`rollApproaches`). Der Manager entscheidet im Fenster: Fördergeld zahlen (bindet ein Jahr),
 *   Perspektive versprechen (bleibt mit einer Chance; bis zum Stichtag einmal hochziehen, sonst geht er) oder ziehen lassen
 *   gegen die Ausbildungsentschädigung. Ohne Antwort entscheidet der Nachwuchsleiter (Perspektive).
 * - **Durch den Manager:** Top-Talente der KI-Vereine (echte Spieler, erzeugt in `data/academy.ts`) lassen sich mit einem
 *   Angebot (Perspektive, Internatsplatz, Fördergeld) holen; der abgebende Verein bekommt die feste Entschädigung.
 *
 * Stellschrauben `config/youth.ts` (`POACH`). Eingaben als `(world, clubId, …) => World` (Leitplanke Multiplayer).
 */
import type { Club, Player, World, YouthTeam } from '@ehm/schema';
import { POACH, ACADEMY as A } from './config/youth.ts';
import { youthPlayers, youthAge, sendDown, noteYouth, TEAM_LABEL } from './academy.ts';
import { levelOfClub } from './leagues.ts';
import { isHuman } from './managers.ts';
import { bookExpense } from './ledger.ts';
import { addNews, myNews } from './news.ts';
import { updateClub } from './update.ts';
import { addDays, daysBetween, hash01 } from './calendar.ts';
import { fmtNum } from './format.ts';
import { clamp } from './rng.ts';
import { ageOn } from './ratings.ts';

const nameOf = (p: Player) => `${p.firstName} ${p.lastName}`;
const clubOf = (world: World, id: string | null | undefined) => world.clubs.find((c) => c.id === id);

/** Echte Sterne aus dem Potenzial (ohne Unschärfe des Nachwuchsleiters) */
export const realStars = (p: Player) => Math.max(0.5, Math.min(5, Math.round(((p.hidden.potential - 70) / 12) * 2) / 2));
const starTier = (p: Player) => { const s = realStars(p); return s < 3.5 ? 0 : s < 4.5 ? 1 : 2; };

/** Ausbildungsentschädigung (feste Tabelle nach Alter und Talent) */
export function trainingFee(p: Player, season: number): number {
  const age = youthAge(p, season);
  return POACH.FEE[age <= 16 ? 0 : age <= 18 ? 1 : 2][starTier(p)];
}

/** Fördergeld, um ein angefragtes Talent zu binden */
export const bondBonus = (p: Player) => POACH.BONUS[starTier(p)];

/** Team im Nachwuchs nach Alter (Saisonjahr) */
const teamFor = (p: Player, season: number): YouthTeam => (youthAge(p, season) <= 16 ? 'u17' : 'u20');

/** Vereine, die bei einem Manager-Verein anfragen: KI mit höherer Liga oder klar besserem Akademie-Ruf */
export function suitorsFor(world: World, clubId: string): Club[] {
  const me = clubOf(world, clubId);
  if (!me) return [];
  const lv = levelOfClub(world, clubId);
  return world.clubs.filter((c) => c.matchplan && c.id !== clubId && !isHuman(c) && (levelOfClub(world, c.id) < lv || c.academy.reputation > me.academy.reputation + 1));
}

/** Kann dieses Talent gerade angefragt werden? */
const askable = (p: Player, date: string) =>
  !!p.youth && p.youth.team !== 'cand' && !p.youth.upUntil && !p.youth.promise && !(p.youth.boundUntil && p.youth.boundUntil > date) && realStars(p) >= POACH.MIN_STARS;

/** Talent wechselt zu einem anderen Verein (Nachwuchs), Entschädigung fließt */
function moveYouth(world: World, p0: Player, toId: string, fee: number, date: string, extra: Partial<NonNullable<Player['youth']>> = {}): World {
  let w = p0.youth?.upUntil ? sendDown(world, p0.id) : world;
  const p = w.players.find((x) => x.id === p0.id)!;
  const fromId = p.youthClub!;
  w = {
    ...w,
    players: w.players.map((x) => (x.id === p.id ? {
      ...x, contract: null, youthClub: toId,
      youth: { ...x.youth!, team: teamFor(x, w.season), keep: null, upUntil: null, promise: null, boundUntil: null, boarding: false, gp: 0, g: 0, a: 0, ...extra },
    } : x)),
  };
  if (fee) w = bookExpense(bookExpense(w, fromId, 'youth', -fee), toId, 'youth', fee);
  return w;
}

// ── Gegen den Manager ──────────────────────────────────────────────────────

/** Anfragefenster würfeln (einmal je Fenster und Manager-Verein; höchstens eine offene Anfrage) */
export function rollApproaches(world: World, date: string, key: string): World {
  let w = world;
  for (const club of world.clubs) {
    if (!isHuman(club) || !club.matchplan || club.academy.approach || club.academy.approachWindow === key) continue;
    w = updateClub(w, club.id, (c) => ({ ...c, academy: { ...c.academy, approachWindow: key } }));
    const suitors = suitorsFor(w, club.id);
    if (!suitors.length) continue;
    const cands = youthPlayers(w, club.id).filter((p) => askable(p, date)).sort((a, b) => b.hidden.potential - a.hidden.potential);
    let n = 0;
    for (const p of cands) {
      if (n >= POACH.MAX_PER_WINDOW) break;
      const chance = POACH.CHANCE + POACH.CHANCE_PER_HALF * (realStars(p) - POACH.MIN_STARS) * 2;
      if (hash01(`${w.seed}:anfrage:${key}:${p.id}`) >= chance) continue;
      // höhere Ligen fragen eher an
      const ranked = [...suitors].sort((a, b) => levelOfClub(w, a.id) - levelOfClub(w, b.id) || b.academy.reputation - a.academy.reputation);
      const from = ranked[Math.floor(hash01(`${w.seed}:anfrager:${key}:${p.id}`) ** 2 * ranked.length)];
      const fee = trainingFee(p, w.season);
      w = updateClub(w, club.id, (c) => ({ ...c, academy: { ...c.academy, approach: { playerId: p.id, fromClubId: from.id, date, fee } } }));
      w = addNews(w, myNews(date, `Anfrage: ${from.name} will ${nameOf(p)} (${TEAM_LABEL[p.youth!.team as YouthTeam]}) abwerben – Entscheidung im Nachwuchs.`, 'youth'));
      n++;
    }
  }
  return w;
}

/** Chance, dass ein Talent nach dem Versprechen einer Perspektive bleibt */
export function stayChance(world: World, clubId: string, fromId: string): number {
  const me = clubOf(world, clubId)!, from = clubOf(world, fromId)!;
  return clamp(POACH.STAY_BASE + POACH.STAY_PER_LEVEL * (levelOfClub(world, clubId) - levelOfClub(world, fromId)) + POACH.STAY_PER_REP * (from.academy.reputation - me.academy.reputation), 0.15, 0.95);
}

export type ApproachChoice = 'bonus' | 'promise' | 'release';

/** Offene Anfrage mit allem, was das Fenster zeigt (null = keine) */
export function pendingApproach(world: World, clubId: string): { player: Player; from: Club; fee: number; bonus: number; stay: number; date: string } | null {
  const ap = clubOf(world, clubId)?.academy.approach;
  if (!ap) return null;
  const player = world.players.find((p) => p.id === ap.playerId);
  const from = clubOf(world, ap.fromClubId);
  if (!player || !from || player.youthClub !== clubId || !player.youth) return null;
  return { player, from, fee: ap.fee, bonus: bondBonus(player), stay: stayChance(world, clubId, from.id), date: ap.date };
}

/** Entscheidung zu einer Anfrage (Eingabe); ohne Wahl entscheidet der Nachwuchsleiter (Perspektive) */
export function resolveApproach(world: World, clubId: string, choice?: ApproachChoice): World {
  const pa = pendingApproach(world, clubId);
  let w = updateClub(world, clubId, (c) => ({ ...c, academy: { ...c.academy, approach: null } }));
  if (!pa) return w;
  const { player: p, from, fee } = pa;
  const date = w.date;
  const who = choice ? '' : 'Der Nachwuchsleiter entscheidet: ';
  const c = choice ?? 'promise';
  if (c === 'bonus') {
    w = bookExpense(w, clubId, 'youth', pa.bonus);
    w = { ...w, players: w.players.map((x) => (x.id === p.id ? { ...x, youth: { ...x.youth!, boundUntil: addDays(date, 365) } } : x)) };
    return addNews(w, myNews(date, `${who}${nameOf(p)} bleibt – Fördergeld ${fmtNum(pa.bonus)} €, für ein Jahr gebunden.`, 'youth'));
  }
  if (c === 'promise' && hash01(`${w.seed}:bleibt:${pa.date}:${p.id}`) < pa.stay) {
    w = { ...w, players: w.players.map((x) => (x.id === p.id ? { ...x, youth: { ...x.youth!, promise: { since: date, until: addDays(date, 240), clubId: from.id } } } : x)) };
    const up = ageOn(p.birthDate, addDays(date, 240)) >= 17;
    return addNews(w, myNews(date, `${who}${nameOf(p)} bleibt – du hast ihm eine Perspektive versprochen${up ? ' (in den nächsten Monaten einmal zu den Profis hochziehen)' : ''}.`, 'youth'));
  }
  w = moveYouth(w, p, from.id, fee, date);
  w = noteYouth(w, clubId, date, 'jugendAbgang', 'Talent abgeworben', `${nameOf(p)} wechselt zu ${from.name}.`, 'bad');
  const why = c === 'promise' ? `${who}Perspektive versprochen, aber ${p.firstName} entscheidet sich für ${from.name}.` : `${nameOf(p)} wechselt zu ${from.name}.`;
  return addNews(w, myNews(date, `${why} Ausbildungsentschädigung: ${fmtNum(fee)} €.`, 'youth.big'));
}

/** Versprechen prüfen: Stichtag erreicht und nie hochgezogen → er geht zum Verein, der angefragt hatte */
export function checkPromises(world: World, date: string): World {
  let w = world;
  for (const p of world.players) {
    const pr = p.youth?.promise;
    if (!pr || pr.until > date || !p.youthClub) continue;
    const kept = (p.youth!.upAt && p.youth!.upAt >= pr.since) || ageOn(p.birthDate, pr.until) < 17;
    if (kept || !clubOf(w, pr.clubId)) {
      w = { ...w, players: w.players.map((x) => (x.id === p.id ? { ...x, youth: { ...x.youth!, promise: null } } : x)) };
      continue;
    }
    const fee = trainingFee(p, w.season), home = p.youthClub;
    w = moveYouth(w, p, pr.clubId, fee, date);
    w = noteYouth(w, home, date, 'jugendAbgang', 'Talent verloren', `${nameOf(p)} wechselt zu ${clubOf(w, pr.clubId)!.name}.`, 'bad');
    if (isHuman(clubOf(w, home)!)) w = addNews(w, myNews(date, `Versprechen nicht gehalten: ${nameOf(p)} wurde nie hochgezogen und wechselt zu ${clubOf(w, pr.clubId)!.name}. Ausbildungsentschädigung: ${fmtNum(fee)} €.`, 'youth.big'));
  }
  return w;
}

/** Fällige Anfragen ohne Antwort: Nachwuchsleiter entscheidet */
export function decideDueApproaches(world: World, date: string, force = false): World {
  let w = world;
  for (const c of world.clubs) {
    const ap = c.academy.approach;
    if (ap && (force || daysBetween(ap.date, date) >= POACH.DECIDE_DAYS)) w = resolveApproach(w, c.id);
  }
  return w;
}

/** Saison-Takt (jeder Spieltag): Versprechen, fällige Anfragen, Winterfenster im Dezember */
export function youthPoachTick(world: World, date: string): World {
  let w = decideDueApproaches(checkPromises(world, date), date);
  if (Number(date.slice(5, 7)) === POACH.WINTER_MONTH) w = rollApproaches(w, date, `${w.season}-W`);
  return w;
}

// ── Durch den Manager ──────────────────────────────────────────────────────

export interface PoachOffer {
  /** Perspektive (Hochziehen) versprechen */
  promise: boolean;
  /** Internatsplatz (nur mit eigenem Internat) */
  housing: boolean;
  /** Fördergeld (einmalig, €) */
  money: number;
}

/** Top-Talente der KI-Vereine (echte Spieler) einer Ligastufe (Standard: alle), beste zuerst */
export function topTalents(world: World, clubId: string, level?: number): Player[] {
  const ids = new Set(world.clubs.filter((c) => c.matchplan && !isHuman(c) && c.id !== clubId && (level === undefined || levelOfClub(world, c.id) === level)).map((c) => c.id));
  return world.players.filter((p) => p.youth && p.youth.team !== 'cand' && p.youthClub && ids.has(p.youthClub) && !p.contract)
    .sort((a, b) => b.hidden.potential - a.hidden.potential);
}

/** Internatsplätze: belegt (Spieler mit Platz im eigenen Nachwuchs) und vorhanden */
export function boardingPlaces(world: World, club: Club): { used: number; total: number } {
  return { used: youthPlayers(world, club.id).filter((p) => p.youth!.boarding).length, total: A.BOARDING_PLACES[club.academy.housing] };
}
/** Internatsplatz anbietbar? (Internat vorhanden und ein Platz frei) */
export const canOfferHousing = (world: World, club: Club) => { const b = boardingPlaces(world, club); return b.used < b.total; };

/** Zusage-Chance eines Talents für ein Angebot (Perspektive bei dir gegen die jetzige plus Zusätze) */
export function poachChance(world: World, clubId: string, p: Player, offer: PoachOffer): number {
  const me = clubOf(world, clubId), from = clubOf(world, p.youthClub);
  if (!me || !from) return 0;
  const team = teamFor(p, world.season);
  const x = POACH.ACCEPT_BASE
    + POACH.ACCEPT_PER_LEVEL * (levelOfClub(world, from.id) - levelOfClub(world, clubId))
    + POACH.ACCEPT_PER_REP * (me.academy.reputation - from.academy.reputation)
    + POACH.ACCEPT_TIER * (from.academy.tiers[team] - me.academy.tiers[team])
    + (offer.promise ? POACH.OFFER_PROMISE : 0)
    + (offer.housing && canOfferHousing(world, me) ? POACH.OFFER_HOUSING : 0)
    + (POACH.OFFER_PER_10K * Math.max(0, offer.money)) / 10_000;
  return 1 / (1 + Math.exp(-POACH.ACCEPT_SLOPE * x));
}

/** Talent eines anderen Vereins abwerben (Eingabe): ein Versuch je Spieler und Saison */
export function poachTalent(world: World, clubId: string, playerId: string, offer: PoachOffer): { world: World; error?: string; accepted?: boolean } {
  const me = clubOf(world, clubId);
  const p = world.players.find((x) => x.id === playerId);
  const from = clubOf(world, p?.youthClub);
  if (!me || !p?.youth || !from || from.id === clubId || p.contract) return { world, error: 'Kein Nachwuchsspieler eines anderen Vereins' };
  if (isHuman(from)) return { world, error: 'Talente anderer Manager lassen sich nicht abwerben' };
  if (me.academy.tried.includes(p.id)) return { world, error: 'Diese Saison schon angesprochen' };
  const team = teamFor(p, world.season);
  if (youthPlayers(world, clubId, team).length >= A.ROSTER + POACH.ROSTER_EXTRA) return { world, error: `${TEAM_LABEL[team]} ist voll (${A.ROSTER + POACH.ROSTER_EXTRA} Spieler bis zum Saisonwechsel)` };
  if (offer.housing && !canOfferHousing(world, me)) return { world, error: 'Kein Internatsplatz frei' };
  const chance = poachChance(world, clubId, p, offer);
  let w = updateClub(world, clubId, (c) => ({ ...c, academy: { ...c.academy, tried: [...c.academy.tried, p.id] } }));
  const accepted = hash01(`${w.seed}:abwerben:${w.season}:${p.id}`) < chance;
  if (!accepted) return { world: addNews(w, myNews(w.date, `${nameOf(p)} bleibt bei ${from.name} – dein Angebot hat ihn nicht überzeugt.`, 'youth')), accepted };
  const fee = trainingFee(p, w.season), money = Math.max(0, Math.round(offer.money));
  const promise = offer.promise ? { since: w.date, until: addDays(w.date, 300), clubId: from.id } : null;
  w = moveYouth(w, p, clubId, fee, w.date, { promise, boundUntil: addDays(w.date, 365), boarding: offer.housing });
  if (money) w = bookExpense(w, clubId, 'youth', money);
  w = noteYouth(w, clubId, w.date, 'jugendZugang', 'Neues Talent', `${nameOf(p)} kommt von ${from.name} in den Nachwuchs.`, 'good');
  return { world: addNews(w, myNews(w.date, `Neu im Nachwuchs: ${nameOf(p)} kommt von ${from.name} in deine ${TEAM_LABEL[team]}. Ausbildungsentschädigung ${fmtNum(fee)} €${money ? `, Fördergeld ${fmtNum(money)} €` : ''}.`, 'youth.big')), accepted };
}

/** Saisonwechsel: Versuche zurücksetzen */
export const resetTried = (world: World): World => ({ ...world, clubs: world.clubs.map((c) => (c.academy.tried.length ? { ...c, academy: { ...c.academy, tried: [] } } : c)) });
