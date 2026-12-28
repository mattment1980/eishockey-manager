/** Sponsoring: Verhandeln und Abschließen */
import { INPUT_MSG, type Refused, isInt, isNum, isRecord, refuseInput } from '../../base/index.ts';
import { hash01 } from '../../base/index.ts';
import { isHuman } from '../../base/index.ts';
import { addNews, myNews } from '../../base/index.ts';
import { clamp } from '../../base/index.ts';
import type { Club, LeagueClause, NewsTopic, SponsorDeal, SponsorOffer, World } from '@ehm/schema';
import { SLOT, SPON, SPON_LOYALTY, SPONSOR_WORK, TYPE, k1 } from './catalog.ts';
import { offerValue } from './offers.ts';
import { businessManager, sponsorManager } from '../../people/index.ts';
import { updateClub, clubOf } from '../../base/index.ts';

export const sponsorNews = (world: World, text: string, topic: NewsTopic = 'sponsor.deal'): World => addNews(world, myNews(world.date, text, topic));
export const setClub = (world: World, clubId: string, f: (c: Club) => Club): World => (updateClub(world, clubId, (c) => f(c)));

/** Saison, ab der ein neuer Vertrag läuft (in der Sommerpause: die kommende) */
const startSeason = (world: World) => (world.offseason ? world.season + 1 : world.season);

/** Angebot annehmen: Vertrag ab jetzt bzw. ab der kommenden Saison */
export function acceptOffer(world: World, clubId: string, offerId: string): World;
export function acceptOffer(world: World, clubId: string, offerId: string): World | Refused {
  const club = clubOf(world, clubId)!;
  const o = club.sponsors.offers.find((x) => x.id === offerId);
  if (!o) return refuseInput(world, INPUT_MSG.unknown);
  const from = startSeason(world);
  const deal: SponsorDeal = {
    id: o.id.replace(/^so-/, 'sd-'), slot: o.slot, name: o.name, type: o.type, base: o.base, bonuses: o.bonuses,
    termine: o.termine, termineDone: 0, untilSeason: from + o.years - 1, satisfaction: 65, relegationExit: o.relegationExit, leagueClause: o.leagueClause ?? 'none',
    loyalty: o.loyalty ?? SPON_LOYALTY.START, since: o.since ?? from, from,
  };
  const w = setClub(world, clubId, (c) => ({
    ...c,
    sponsors: {
      ...c.sponsors,
      // bisheriger Vertrag dieser Fläche endet mit der laufenden Saison
      deals: [...c.sponsors.deals.filter((d) => !(d.slot === o.slot && d.untilSeason >= from)), deal],
      offers: c.sponsors.offers.filter((x) => x.slot !== o.slot),
    },
  }));
  return isHuman(club) ? sponsorNews(w, `${SLOT[o.slot].label}: ${o.name} unterschreibt (${(o.base / 1000).toLocaleString('de-DE')} T€ pro Saison, ${o.years} ${o.years === 1 ? 'Saison' : 'Saisons'}).`) : w;
}

export function rejectOffer(world: World, clubId: string, offerId: string): World {
  return setClub(world, clubId, (c) => ({ ...c, sponsors: { ...c.sponsors, offers: c.sponsors.offers.filter((x) => x.id !== offerId) } }));
}

/**
 * Nachverhandeln: Forderung nach Grundbetrag und Zahl der Pflichttermine.
 * Liegt die Forderung im Rahmen der (verdeckten) Schmerzgrenze, sagt der Partner zu. Sonst macht er ein Gegenangebot
 * auf halbem Weg – oder steigt aus, je gieriger die Forderung und je ungeduldiger der Partner. Nach der 3. Runde ist Schluss.
 */
export function negotiateOffer(world: World, clubId: string, offerId: string, ask: { base: number; termine: number; clause?: LeagueClause }): { world: World; result: 'accepted' | 'counter' | 'final' | 'walked'; error?: string } {
  const club = clubOf(world, clubId)!;
  const o = club.sponsors.offers.find((x) => x.id === offerId);
  if (!o) return { world, result: 'final', error: INPUT_MSG.unknown };
  if (!isRecord(ask) || !isNum(ask.base, 0) || !isInt(ask.termine, 0)) return { world, result: 'final', error: INPUT_MSG.number };
  if (!o || o.round >= SPON.MAX_ROUNDS) return { world, result: 'final' };
  const gm = businessManager(world, clubId);
  const spm = sponsorManager(world, clubId);
  const limit = o.limit * (1 + (gm ? gm.skill * 0.004 : 0) + (spm ? spm.skill * SPONSOR_WORK.LIMIT_PER_POINT : 0));
  // B-05: Mehr Termine als angeboten bringen nur Spielraum, wenn der Partner Termine will (Brauerei, Autohaus)
  const extraWanted = SPON.EXTRA_TERMIN_TYPES.includes(o.type);
  const termCost = Math.max(0, o.termine - ask.termine) * SPON.TERMIN_VALUE * o.base - (extraWanted ? Math.max(0, ask.termine - o.termine) * SPON.TERMIN_VALUE * o.base * 0.5 : 0);
  // Ligaklausel (P-06): eine andere als die vorgeschlagene zu fordern kostet Spielraum
  const clause = ask.clause ?? o.leagueClause ?? 'none';
  const clauseCost = clause !== (o.leagueClause ?? 'none') ? SPON.CLAUSE_VALUE * o.base : 0;
  const effective = ask.base + termCost + clauseCost;
  const round = o.round + 1;
  const replace = (patch: Partial<SponsorOffer>) => setClub(world, clubId, (c) => ({ ...c, sponsors: { ...c.sponsors, offers: c.sponsors.offers.map((x) => (x.id === offerId ? { ...x, ...patch } : x)) } }));
  if (effective <= limit) {
    const w = replace({ base: k1(ask.base), termine: ask.termine, leagueClause: clause, round, reply: 'Einverstanden – so machen wir es.' });
    return { world: acceptOffer(w, clubId, offerId), result: 'accepted' };
  }
  const greed = effective / limit - 1;
  const walk = clamp(greed * 2.5 * (1.2 - TYPE[o.type].patience) + (round - 1) * 0.08, 0, 0.9);
  if (hash01(`${world.seed}:${o.id}:runde${round}`) < walk) {
    const w = rejectOffer(world, clubId, offerId);
    return { world: sponsorNews(w, `${o.name} bricht die Verhandlungen ab – die Forderung war zu hoch.`), result: 'walked' };
  }
  // Gegenangebot: halber Weg zur Schmerzgrenze, ein Pflichttermin Entgegenkommen pro Runde
  const termine = ask.termine < o.termine ? o.termine - 1 : o.termine;
  const base = k1(Math.min(limit - Math.max(0, o.termine - termine) * SPON.TERMIN_VALUE * o.base, o.base + (limit - o.base) * 0.5));
  const final = round >= SPON.MAX_ROUNDS;
  return {
    world: replace({ base: Math.max(o.base, base), termine, round, reply: final ? `Unser letztes Wort: ${(Math.max(o.base, base) / 1000).toLocaleString('de-DE')} T€ bei ${termine} Terminen.` : `Wir kommen Ihnen entgegen: ${(Math.max(o.base, base) / 1000).toLocaleString('de-DE')} T€ bei ${termine} Terminen.` }),
    result: final ? 'final' : 'counter',
  };
}

/** Geschäftsführer bzw. KI entscheidet: bestes Angebot je Fläche nach Leitlinie, mit Verhandlungsgeschick */
export function autoDecide(world: World, clubId: string, by: 'gm' | 'ai' | 'board'): World {
  let w = world;
  const club = clubOf(w, clubId)!;
  const strategy = by === 'ai' ? 'balanced' : by === 'board' ? 'safe' : club.sponsors.strategy;
  const gm = businessManager(w, clubId);
  const slots = [...new Set(club.sponsors.offers.map((o) => o.slot))];
  for (const slot of slots) {
    const c = clubOf(w, clubId)!;
    const best = c.sponsors.offers.filter((o) => o.slot === slot).sort((a, b) => offerValue(b, strategy) - offerValue(a, strategy))[0];
    if (!best) continue;
    // Verhandlungsgeschick: ein Teil des Spielraums bis zur Schmerzgrenze
    const share = by === 'gm' && gm ? 0.15 + gm.skill * 0.03 : by === 'ai' ? SPON.AI_NEGOTIATE : 0;
    const base = k1(best.base + (best.limit - best.base) * share);
    w = setClub(w, clubId, (x) => ({ ...x, sponsors: { ...x.sponsors, offers: x.sponsors.offers.map((o) => (o.id === best.id ? { ...o, base } : o)) } }));
    w = acceptOffer(w, clubId, best.id);
    if (by !== 'ai') w = sponsorNews(w, `${by === 'gm' ? 'Der Geschäftsführer' : 'Der Vorstand'} hat ${best.name} als ${SLOT[slot].label} unterschrieben.`);
  }
  return w;
}
