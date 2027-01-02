/**
 * Letzte Runde (K-22 L49–L51): In der Marktrunde vor dem Stichtag bleiben die besten Angebote übrig, neue nimmt der Spieler nicht mehr an.
 * Die KI gibt ihr letztes Gebot verdeckt ab: Es liegt bis zum Stichtag hier und zählt nur für den eigenen Verein als gebundenes Geld. So bieten alle
 * gegen denselben Stand. Manager bessern bis zum Stichtag nach; wer nichts tut, dessen Angebot gilt weiter. Die Welt wartet auf niemanden.
 */
import type { Offer, Player, World } from '@ehm/schema';
import { DECISION } from '../config/market.ts';
import { addDays, clubOf, contractedTo, formatDate, humanClubIds, mondayOf, playerIndex, probe, settledNext } from '../base/index.ts';
import { availability, checkLimits, marketNews, stageText, tendency } from './offers.ts';
import { offerUtility } from './valuation.ts';
import { planningStart } from './window.ts';
import { climbRefusal } from '../training/index.ts';

/** Erste Marktrunde, in der alle Vereine bieten dürfen: Vorher sagt niemand mit laufendem Vertrag zu (L48) */
export function firstJointRound(season: number): string {
  const start = planningStart(season), monday = mondayOf(start);
  return monday === start ? start : addDays(monday, 7);
}

/** Angebot so, wie es am Stichtag gilt (mit dem verdeckten letzten Gebot); null = der Verein steigt aus */
export function finalOffer(world: World, o: Offer): Offer | null {
  const bid = world.market.finals[o.playerId]?.bids[o.clubId];
  return bid === undefined ? o : bid === null ? null : { ...o, terms: { ...o.terms, ...bid } };
}

/** Letzte Runde für alle Spieler eröffnen, deren Stichtag vor der nächsten Marktrunde liegt; zurück kommen auch ihre IDs */
export function openFinals(world: World): { world: World; opened: string[] } {
  const next = addDays(world.date, 7), by = world.market.decideBy, opened: string[] = [], byPlayer = new Map<string, Offer[]>();
  for (const o of world.market.offers) {
    if (o.status !== 'open' || world.market.finals[o.playerId] || !(by[o.playerId] > world.date && by[o.playerId] <= next)) continue;
    const l = byPlayer.get(o.playerId);
    if (l) l.push(o); else byPlayer.set(o.playerId, [o]);
  }
  let w = world;
  const idx = playerIndex(world), human = humanClubIds(world);
  for (const [pid, offers] of byPlayer) {
    const p = idx.get(pid);
    if (!p || settledNext(w, p)) continue;
    const best = offers.filter((o) => !checkLimits(w, p, o.clubId, o.forSeason, o.terms) && availability(w, p, o.clubId, !!o.terms.fromNext).ok && !climbRefusal(w, p, o.clubId))
      .map((o) => ({ o, u: offerUtility(w, p, o.clubId, o.terms, o.forSeason) })).sort((a, b) => b.u - a.u).slice(0, DECISION.FINAL_CLUBS).map((x) => x.o);
    if (!best.length) continue;
    const stay = new Set(best.map((o) => o.id)), out = offers.filter((o) => !stay.has(o.id)), gone = new Set(out.map((o) => o.id));
    opened.push(pid);
    probe({ kind: 'finalOpen', club: best[0].clubId, option: w.date.slice(5, 7), chosen: true, reason: offers.every((o) => o.date === w.date && !o.raises) ? 'gleiche Runde' : 'später', value: best.length, ref: pid });
    w = { ...w, market: {
      ...w.market,
      offers: gone.size ? w.market.offers.map((o) => (gone.has(o.id) ? { ...o, status: 'rejected' as const } : o)) : w.market.offers,
      finals: { ...w.market.finals, [pid]: { from: w.date, clubs: best.map((o) => o.clubId), bids: {} } },
    } };
    for (const o of out) if (human.has(o.clubId)) w = { ...w, market: marketNews(w.market, { date: w.date, kind: 'decision', mine: true, topic: 'market.decision', text: `Absage: ${p.firstName} ${p.lastName} verhandelt nur noch mit den ${DECISION.FINAL_CLUBS} besten Angeboten weiter – eures ist nicht dabei.` }) };
    // Eigener Spieler, um den ein anderer Verein mitbietet: Meldung an den Manager, das Fenster kommt über die offenen Entscheidungen
    const home = p.contract?.clubId;
    if (home && human.has(home) && best.some((o) => o.clubId !== home)) w = { ...w, market: marketNews(w.market, { date: w.date, kind: 'offer', mine: true, topic: 'market.final', text: `Letzte Runde um ${p.firstName} ${p.lastName}: Er entscheidet sich am ${formatDate(by[pid])}. ${best.some((o) => o.clubId === home) ? stageText(tendency(w, p, home).code) : p.nextContract ? 'Mit seiner Aufstiegsoption darf er in eine höhere Liga.' : 'Von euch liegt kein Angebot vor.'}` }) };
  }
  return { world: w, opened };
}

/** Stichtag: Die verdeckten letzten Gebote gelten, wer aussteigt, zieht zurück */
export function closeFinal(world: World, playerId: string): World {
  const { [playerId]: _done, ...finals } = world.market.finals;
  const offers = world.market.offers.map((o) => {
    if (o.playerId !== playerId || o.status !== 'open') return o;
    const x = finalOffer(world, o);
    return !x ? { ...o, status: 'withdrawn' as const } : x === o ? o : { ...x, raises: o.raises + 1, date: world.date };
  });
  return { ...world, market: { ...world.market, offers, finals } };
}

/** Eigene Spieler eines Vereins in der letzten Runde, um die ein anderer Verein mitbietet und für die sein Angebot noch steht */
export function ownFinals(world: World, clubId: string): { player: Player; offer: Offer; opened: string; due: string }[] {
  const idx = playerIndex(world);
  return Object.entries(world.market.finals).flatMap(([pid, f]) => {
    const player = idx.get(pid), offer = world.market.offers.find((o) => o.playerId === pid && o.clubId === clubId && o.status === 'open');
    return player && offer && clubOf(world, clubId) && contractedTo(player, clubId) && f.clubs.some((c) => c !== clubId) ? [{ player, offer, opened: f.from, due: world.market.decideBy[pid] }] : [];
  });
}

/**
 * Warnung vor der letzten Runde (L56): eigene Spieler, für die ein anderer Verein bietet und der eigene noch nicht, wenn die letzte Runde in höchstens
 * einer Woche beginnt. Verschwindet mit dem eigenen Angebot oder dem Beginn der Runde.
 */
export function finalWarnings(world: World, clubId: string): { player: Player; start: string; due: string; rivals: number }[] {
  const offers = new Map<string, Offer[]>(), idx = playerIndex(world);
  for (const o of world.market.offers) if (o.status === 'open') offers.set(o.playerId, [...(offers.get(o.playerId) ?? []), o]);
  return [...offers].flatMap(([pid, list]) => {
    const player = idx.get(pid), due = world.market.decideBy[pid];
    if (!player || !due || !contractedTo(player, clubId) || world.market.finals[pid] || list.some((o) => o.clubId === clubId) || !availability(world, player, clubId).ok) return [];
    const start = mondayOf(addDays(due, -1));
    return start > world.date && start <= addDays(world.date, 7) ? [{ player, start, due, rivals: list.length }] : [];
  });
}

/** Meldung zur Warnung, einmal je Spieler und Stichtag; das Fenster kommt über die offenen Entscheidungen */
export function warnFinals(world: World): World {
  let w = world;
  for (const clubId of humanClubIds(world)) for (const x of finalWarnings(world, clubId)) {
    const text = `${x.player.firstName} ${x.player.lastName}: Ab dem ${formatDate(x.start)} verhandelt er nur noch mit den besten Angeboten. Von euch liegt keins vor.`;
    if (!w.market.news.some((n) => n.text === text)) w = { ...w, market: marketNews(w.market, { date: w.date, kind: 'offer', mine: true, topic: 'market.final.warn', text }) };
  }
  return w;
}
