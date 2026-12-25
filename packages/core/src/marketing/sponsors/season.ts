/** Sponsoring: Saisonablauf (Termine, Zufriedenheit, Sommer, Saisonstart) */
import { clubOf, compOf, finalPlaceOf, nextLeagueOf, relegatedClubs } from '../../base/index.ts';
import { addDays, daysBetween, hash01 } from '../../base/index.ts';
import { isHuman } from '../../base/index.ts';
import { clamp } from '../../base/index.ts';
import type { Club, SponsorDeal, SponsorOffer, World } from '@ehm/schema';
import { SLOT, SLOT_ORDER, SPON, SPON_LOYALTY, SPONSOR_WORK, k1 } from './catalog.ts';
import { autoDecide, sponsorNews, setClub } from './negotiate.ts';
import { activeDeals, attractiveness, dealOf, makeOffer, offerValue } from './offers.ts';
import { PROMOTION } from '../../config/economy.ts';
import { businessManager, sponsorManager } from '../../people/index.ts';

/** Fehlende Verträge anlegen (neue Welt, alte Spielstände): alle Flächen belegt, Laufzeiten gestaffelt */
export function ensureSponsors(world: World): World {
  if (world.clubs.every((c) => c.sponsors.deals.length)) return world;
  return {
    ...world,
    clubs: world.clubs.map((c) => {
      if (c.sponsors.deals.length || !c.matchplan) return c;
      const deals: SponsorDeal[] = [];
      SLOT_ORDER.forEach((slot, i) => {
        const key = `${world.seed}:${c.id}:start:${slot}`;
        const base = { ...c, mood: { fans: 50, sponsors: 50 }, sponsors: { ...c.sponsors, deals } };
        // K-13 1c: Startverträge so, wie sie im Spiel zustande kommen – bestes von mehreren Angeboten, mit KI-Verhandlung
        // (vorher ein einzelnes Angebot ohne Verhandlung → die Sponsoren holten in den ersten Saisons um +28 % auf)
        const w0 = { ...world, archive: [] };
        const spm = sponsorManager(w0, c.id);
        const n = (slot === 'main' || slot === 'naming' ? 3 : 2) + (spm && spm.skill >= SPONSOR_WORK.EXTRA_OFFER_FROM ? 1 : 0);
        const cands = Array.from({ length: n }, (_, j) => makeOffer(w0, base, slot, j ? `${key}:${j}` : key, 1 / attractiveness(w0, base)));
        const best = cands.sort((a, b) => offerValue(b, 'balanced') - offerValue(a, 'balanced'))[0];
        const o = { ...best, base: k1(best.base + (best.limit - best.base) * SPON.AI_NEGOTIATE) };
        // Startwelt: Partner unterschiedlich lange dabei (Loyalität 20–65)
        const years = Math.floor(hash01(`${key}:seit`) * 6);
        deals.push({ id: `sd-${c.id}-${slot}-${world.season}`, slot, name: o.name, type: o.type, base: o.base, bonuses: o.bonuses, termine: o.termine, termineDone: 0, untilSeason: world.season + Math.floor(hash01(`${key}:${i}:dauer`) * 3), satisfaction: 60, relegationExit: o.relegationExit, leagueClause: 'adjust', loyalty: Math.round(20 + years * 9 * (0.5 + SPON_LOYALTY.RATE[o.type] / 2)), since: world.season - years });
      });
      return { ...c, sponsors: { ...c.sponsors, deals } };
    }),
  };
}

/** Verträge mit offenen Pflichtterminen, Vorschlag zuerst (größter Rückstand, bei Gleichstand höchster Vertrag) */
export function openTerminDeals(club: Club, season: number): SponsorDeal[] {
  return activeDeals(club, season).filter((d) => d.termine > d.termineDone).sort((a, b) => b.termine - b.termineDone - (a.termine - a.termineDone) || b.base - a.base);
}

/**
 * Pflichttermin erledigt (Business-Spieltag, Werbedreh): dem gewählten Partner gutschreiben,
 * sonst (oder wenn dessen Termine schon erfüllt sind) dem Partner mit dem größten Rückstand.
 */
export function creditSponsorTermin(world: World, clubId: string, dealId?: string): World {
  return setClub(world, clubId, (c) => {
    const list = openTerminDeals(c, world.season);
    const open = list.find((d) => d.id === dealId) ?? list[0];
    if (!open) return c;
    return { ...c, sponsors: { ...c.sponsors, deals: c.sponsors.deals.map((d) => (d.id === open.id ? { ...d, termineDone: d.termineDone + 1, satisfaction: clamp(d.satisfaction + 3, 0, 100) } : d)) } };
  });
}

/** Offene Pflichttermine der laufenden Saison */
export const openSponsorTermine = (club: Club, season: number) => activeDeals(club, season).reduce((s, d) => s + Math.max(0, d.termine - d.termineDone), 0);

/** Zielwert der Zufriedenheit je Partner-Typ */
function satisfactionTarget(world: World, club: Club, d: SponsorDeal, place: number | null, expected: number | null): number {
  let t = club.mood.sponsors;
  const fill = club.finances.attendance.length ? club.finances.attendance.reduce((a, b) => a + b, 0) / club.finances.attendance.length / club.arena.capacity : 0.75;
  const scandals = club.events.log.filter((l) => ['feiern', 'pyro', 'streit', 'protest'].includes(l.defId) && daysBetween(l.date, world.date) <= 60).length;
  switch (d.type) {
    case 'konzern': t += place && expected ? (expected - place) * 3 : 0; break;
    case 'brauerei': t += (fill - 0.75) * 80; break;
    case 'mittelstand': t += 8 + (club.mood.fans - 50) * 0.2; break;
    case 'bank': t -= scandals * 7; break;
    case 'autohaus': t += d.termineDone * 4; break;
    case 'startup': t += (club.mood.fans - 50) * 0.3; break;
  }
  return clamp(t, 0, 100);
}

/**
 * Monatlich: Zufriedenheit, Ausstiege, Insolvenzen, neue Angebote für freie Flächen, abgelaufene Angebote.
 * `place`/`expected` liefern Tabellenplatz und Zielplatz (aus der Wirtschaft).
 */
export function sponsorMonth(world: World, month: string, place: (clubId: string) => number | null, expected: (c: Club) => number | null): World {
  let w = world;
  const msgs: string[] = [];
  const season = world.season;
  for (const c0 of world.clubs) {
    if (!c0.sponsors.deals.length) continue;
    let c = c0;
    const deals: SponsorDeal[] = [];
    for (const d of c.sponsors.deals) {
      if (d.untilSeason < season) { deals.push(d); continue; }
      const sat = clamp(d.satisfaction + (satisfactionTarget(w, c, d, place(c.id), expected(c)) - d.satisfaction) * 0.3, 0, 100);
      if (d.type === 'startup' && hash01(`${world.seed}:${d.id}:${month}:pleite`) < SPON.STARTUP_BANKRUPT) {
        if (isHuman(c)) msgs.push(`${d.name} ist insolvent – die Fläche „${SLOT[d.slot].label}“ ist frei.`);
        continue;
      }
      if (sat < SPON.QUIT_BELOW - d.loyalty * SPON_LOYALTY.FORGIVE && d.slot !== 'business') {
        if (isHuman(c)) msgs.push(`${d.name} kündigt den Vertrag als ${SLOT[d.slot].label} – die Unzufriedenheit war zu groß.`);
        continue;
      }
      deals.push({ ...d, satisfaction: Math.round(sat * 10) / 10 });
    }
    // abgelaufene Angebote entfernen
    let offers = c.sponsors.offers.filter((o) => o.until >= world.date);
    c = { ...c, sponsors: { ...c.sponsors, deals, offers } };
    // freie Flächen während der Saison: gelegentlich ein (schwächeres) Angebot
    if (!world.offseason) {
      for (const slot of SLOT_ORDER) {
        if (dealOf(c, slot, season) || offers.some((o) => o.slot === slot)) continue;
        if (hash01(`${world.seed}:${c.id}:${month}:${slot}:angebot`) >= SPON.MIDSEASON_OFFER) continue;
        offers = [...offers, makeOffer(w, { ...c, sponsors: { ...c.sponsors, offers } }, slot, `${c.id}-${month}-${slot}`, SPON.MIDSEASON_VALUE)];
      }
      c = { ...c, sponsors: { ...c.sponsors, offers } };
    }
    w = setClub(w, c.id, () => c);
    if (c.controller.type === 'ai' && offers.length) w = autoDecide(w, c.id, 'ai');
    else if (isHuman(c) && c.sponsors.delegate && businessManager(w, c.id) && offers.length) w = autoDecide(w, c.id, 'gm');
  }
  for (const m of msgs) w = sponsorNews(w, m, 'sponsor.exit');
  return w;
}

/** Saisonende: Boni auswerten, fehlende Pflichttermine kosten Zufriedenheit. Gibt die Boni je Verein zurück. */
export function sponsorSeasonEnd(world: World, reached: (clubId: string, round: string) => boolean): { world: World; bonus: Map<string, number> } {
  const bonus = new Map<string, number>();
  const clubs = world.clubs.map((c) => {
    if (!c.sponsors.deals.length) return c;
    const comp = compOf(world, c.id);
    if (!comp) return c;
    const regPlace = finalPlaceOf(world, c.id) ?? 0;
    const fill = c.finances.attendance.length ? c.finances.attendance.reduce((a, b) => a + b, 0) / c.finances.attendance.length / c.arena.capacity : 0;
    const playoffs = reached(c.id, 'Viertelfinale') || reached(c.id, 'Halbfinale') || reached(c.id, 'Finale');
    let sum = 0;
    const deals = c.sponsors.deals.map((d) => {
      if (d.untilSeason < world.season) return d;
      for (const b of d.bonuses) {
        const ok = b.kind === 'playoffs' ? playoffs
          : b.kind === 'semifinal' ? reached(c.id, 'Halbfinale') || reached(c.id, 'Finale')
          : b.kind === 'title' ? comp.champion === c.id
          : b.kind === 'top6' ? regPlace > 0 && regPlace <= 6
          : fill >= (b.threshold ?? 1);
        if (ok) sum += b.amount;
      }
      const missed = Math.max(0, d.termine - d.termineDone);
      const satisfaction = clamp(d.satisfaction - missed * SPON.MISSED_TERMIN, 0, 100);
      return { ...d, satisfaction, termineDone: 0, loyalty: loyaltyAfterSeason(d, satisfaction) };
    });
    bonus.set(c.id, sum);
    return { ...c, sponsors: { ...c.sponsors, deals, paidBonus: sum } };
  });
  return { world: { ...world, clubs }, bonus };
}

/**
 * Sponsorenverträge nach einem Ligawechsel (P-06): „nur diese Liga“ endet, „angepasst“ folgt dem Liganiveau (Aufsteiger stufenweise, Absteiger sofort voll).
 * Verträge, die erst ab `season` (Saison in der neuen Liga) laufen, sind schon dafür bemessen. Eine Regel für den Saisonwechsel und den Finanzplan.
 */
export function dealsAfterMove(world: World, deals: SponsorDeal[], from: string, to: string, season: number): SponsorDeal[] {
  const league = (id: string) => world.leagues.find((l) => l.id === id);
  const a = league(from)?.budgetFactor ?? 1, b = league(to)?.budgetFactor ?? 1;
  const share = (league(to)?.level ?? 99) < (league(from)?.level ?? 99) ? PROMOTION.PHASE[0] ?? 1 : 1;
  const factor = (a + (b - a) * share) / a, isNew = (d: SponsorDeal) => (d.from ?? 0) >= season;
  return deals.filter((d) => isNew(d) || d.leagueClause !== 'leagueOnly')
    .map((d) => (!isNew(d) && d.leagueClause === 'adjust' ? { ...d, base: Math.round((d.base * factor) / 1000) * 1000 } : d));
}

/** Angebot für die kommende Saison: bewertet den Verein in der Liga, in der er dann spielt */
function offerNext(world: World, club: Club, ...rest: [Parameters<typeof makeOffer>[2], string, number?, SponsorDeal['type']?]): SponsorOffer {
  const id = nextLeagueOf(world, club.id).id;
  if (id === club.leagueId) return makeOffer(world, club, ...rest);
  return makeOffer({ ...world, clubs: world.clubs.map((c) => (c.id === club.id ? { ...c, leagueId: id } : c)) }, { ...club, leagueId: id }, ...rest);
}

/** Sommerpause (Vertragsgespräche): Angebote für auslaufende und freie Flächen; KI unterschreibt sofort */
export function sponsorSummer(world: World, who: 'ai' | 'human'): World {
  let w = world;
  const next = world.season + 1, turn = (c: Club) => (c.controller.type === 'ai') === (who === 'ai');
  for (const rel of relegatedClubs(world)) if (turn(clubOf(world, rel)!)) w = sponsorRelegation(w, rel);
  for (const c of w.clubs) {
    if (!c.sponsors.deals.length || !turn(c)) continue;
    const offers: SponsorOffer[] = [];
    for (const slot of SLOT_ORDER) {
      if (dealOf(c, slot, next)) continue;
      const old = c.sponsors.deals.find((d) => d.slot === slot && d.untilSeason === world.season);
      // Verlängerung vom bisherigen Partner, wenn er zufrieden war – treue Partner verzeihen mehr und zahlen mehr
      if (old && old.satisfaction >= SPON_LOYALTY.RENEW_FROM - old.loyalty * SPON_LOYALTY.FORGIVE) {
        // K-13 1c: Kette Zufriedenheit → Loyalität → Aufschlag – die Zufriedenheit wirkt über die Loyalität (und ob verlängert wird), nicht noch einmal als eigener Faktor
        const o = offerNext(w, { ...c, sponsors: { ...c.sponsors, offers } }, slot, `${c.id}-${next}-${slot}-alt`, renewalFactor(old.loyalty), old.type);
        offers.push({ ...o, name: old.name, loyalty: old.loyalty, since: old.since ?? world.season, reply: `Verlängerungsangebot des bisherigen Partners (${loyaltyText(old.loyalty)}, seit ${old.since ?? world.season}).` });
      }
      const spm = sponsorManager(w, c.id);
      const n = (slot === 'main' || slot === 'naming' ? 3 : 2) + (spm && spm.skill >= SPONSOR_WORK.EXTRA_OFFER_FROM ? 1 : 0);
      for (let i = 0; i < n; i++) offers.push(offerNext(w, { ...c, sponsors: { ...c.sponsors, offers } }, slot, `${c.id}-${next}-${slot}-${i}`));
    }
    const until = addDays(world.date, 80);
    w = setClub(w, c.id, (x) => ({ ...x, sponsors: { ...x.sponsors, offers: offers.map((o) => ({ ...o, until })) } }));
    if (c.controller.type === 'ai') w = autoDecide(w, c.id, 'ai');
    else if (c.sponsors.delegate && businessManager(w, c.id)) w = autoDecide(w, c.id, 'gm');
  }
  return w;
}

/**
 * Saisonwechsel (vor dem Jahreswechsel aufrufen): offene Flächen mit Angeboten unterschreibt der Vorstand bzw. der Geschäftsführer,
 * Absteiger verlieren Partner mit Ausstiegsklausel, abgelaufene Verträge werden entfernt.
 */
export function sponsorKickoff(world: World): World {
  let w = world;
  for (const rel of relegatedClubs(world)) w = sponsorRelegation(w, rel);
  for (const c of w.clubs) {
    if (!c.sponsors.deals.length) continue;
    // Was bis jetzt leer ist, bekommt eine Notlösung zu schlechteren Konditionen
    const offers = [...c.sponsors.offers];
    for (const slot of SLOT_ORDER) {
      if (dealOf(c, slot, w.season + 1) || offers.some((o) => o.slot === slot)) continue;
      offers.push(offerNext(w, { ...c, sponsors: { ...c.sponsors, offers } }, slot, `${c.id}-${w.season + 1}-${slot}-not`, SPON.MIDSEASON_VALUE));
    }
    w = setClub(w, c.id, (x) => ({ ...x, sponsors: { ...x.sponsors, offers } }));
    if (!offers.length) continue;
    w = autoDecide(w, c.id, c.controller.type === 'ai' ? 'ai' : c.sponsors.delegate && businessManager(w, c.id) ? 'gm' : 'board');
  }
  return {
    ...w,
    clubs: w.clubs.map((c) => ({ ...c, sponsors: { ...c.sponsors, deals: c.sponsors.deals.filter((d) => d.untilSeason > w.season), offers: [], paidBonus: 0 } })),
  };
}

/** Abstieg: Partner mit Ausstiegsklausel steigen aus – außer sehr treuen */
export function sponsorRelegation(world: World, clubId: string): World {
  return setClub(world, clubId, (c) => ({ ...c, sponsors: { ...c.sponsors, deals: c.sponsors.deals.filter((d) => !d.relegationExit || (d.from ?? 0) > world.season || d.loyalty >= SPON_LOYALTY.STAY_AFTER_RELEGATION) } }));
}

/** Loyalität nach einer Saison: wächst aus Zufriedenheit, Tempo je Partner-Typ */
export function loyaltyAfterSeason(d: SponsorDeal, satisfaction: number): number {
  const L = SPON_LOYALTY;
  const step = clamp(L.RATE[d.type] * (satisfaction - L.PIVOT) * L.PER_POINT, -L.MAX_STEP, L.MAX_STEP);
  return Math.round(clamp(d.loyalty + step, 0, 100) * 10) / 10;
}

/** Aufschlag einer Verlängerung nach Loyalität (neutral bei NEUTRAL) */
export const renewalFactor = (loyalty: number) => 1 + ((loyalty - SPON_LOYALTY.NEUTRAL) / 70) * SPON_LOYALTY.PREMIUM;

/** Qualitative Treue eines Partners (Anzeige) */
export function loyaltyText(v: number): string {
  return v >= 75 ? 'enge Bindung' : v >= 55 ? 'treuer Partner' : v >= 35 ? 'gewachsene Bindung' : 'lose Bindung';
}
