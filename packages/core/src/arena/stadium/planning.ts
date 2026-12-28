/** Stadion: Planung, Geschäftsführer, KI, Saisonwechsel */
import { marketingShop, marketingFanbase, bizOf } from '../../business/index.ts';
import { outletsMonth } from '../../business/index.ts';
import { finalPlaceOf, k22Income, levelOfClub } from '../../base/index.ts';
import { hash01 } from '../../base/index.ts';
import { clamp } from '../../base/index.ts';
import { ACTIONS } from './actions.ts';
import type { Club, StandValues, World } from '@ehm/schema';
import { cateringOf } from './catering.ts';
import { baseDemand, fanBaseline } from './catchment.ts';
import { FAN_POTENTIAL } from '../../config/stadium.ts';
import { ST, map, sumOf } from './constants.ts';
import { DEMAND } from '../../config/stadium.ts';
import { seasonTicketOffer } from './seasonTickets.ts';
import { r1 } from '../../base/index.ts';
import { type GameForecast, formDemand, tableDemand } from './demand.ts';
import { ensureVenue } from '../venue/layout.ts';
import { averagePrice, cateringMode, defaultPrices, demandShare, priceDemandFactor, pricesOf, refPrices, roundPrice, seatsOf } from './prices.ts';
import { cityFanbaseT } from '../../business/index.ts';
import { aiPriceStrategy } from '../../base/index.ts';
import { marketingLoyalty } from '../../business/index.ts';
import type { ClubFans, FanSegmentKey } from '@ehm/schema';
import { FANS } from '../../config/stadium.ts';
import { contractedTo } from '../../base/index.ts';
import { FAN_SEGMENTS, FAN_SEGMENT_LABEL, startFans, fansOf } from '../../marketing/index.ts';

/** K-13 1e: gelernter Zuschlag der Zuschauerplanung */
export const planUplift = (club: Club) => club.stadium.planUplift ?? 1;
/** O-30 (D): gelernter Faktor der Catering-Planung (Zuschauer über der Planung, Siege, Derbys, Aktionen) */
export const planCatering = (club: Club) => club.stadium.planCatering ?? 1;

/**
 * K-13 1e (E9): Ticketplanung aus der Vorsaison – Faktor = tatsächlicher Ticketerlös der Hauptrunde (Monatsbuch, inkl. Dauerkarten)
 * ÷ Summe der rechnerischen Erlöse der Heimspiele. K-13 1f: Der rechnerische Erlös wird je Heimspiel mit der Fanbasis des Spieltags und
 * den Startpreisen der Saison gebildet (bookFixture, `withStartPrices`), geplant wird ebenso zu den Startpreisen. Vorher einmal zu
 * Saisonbeginn mit den Preisen dieses Tages – lagen sie hinter der Schmerzgrenze, sprang der Faktor (gemessen 0,9 ↔ 2,9).
 * Der rechnerische Erlös ist der der Planung ohne Faktor; der Faktor ist damit nicht selbstbezüglich (kein Aufschaukeln) und
 * fängt alles ein, was die Rechnung nicht kennt: Ausweichen auf andere Bereiche, Dauerkarten, Freikarten, Spieltagseinflüsse.
 * `expected` = Wirkung des erwarteten Erfolgs der neuen Saison (`expectedSport`): Im Faktor steckt der Erfolg der Vorsaison, die Prognose rechnet
 * mit der Mitte zwischen beiden (`PLAN_SPORT_SHARE`, L71). Nach einem Wechsel der Ligaebene (`moved`) zählt allein der erwartete Rang: Siege in einer
 * anderen Liga sagen nichts über die neue (T-14 S5). Die Euphorie eines Aufstiegs steckt in Fanbasis und Ligaebene. Ohne Angabe: gleicher Erfolg wie im Vorjahr.
 * Vor dem Löschen der Spielberichte aufrufen.
 */
export function learnPlanUplift(club: Club, expected?: number, moved = false): Club {
  // Nur die Hauptrunde, wie im Vergleichswert: Pre-Playoffs und Playdowns stehen in den Spielberichten dahinter (B-50)
  const n = club.stadium.planGames, games = club.stadium.games.filter((g) => !g.playoffs).slice(0, n);
  if (!games.length || !(club.stadium.planDemand > 0)) return club;
  // Ticketerlös der Saison aus dem Monatsbuch (Tageskarten je Spiel + Dauerkarten im Sommer; Playoffs stehen getrennt)
  const season = club.finances.ledger.reduce((t, m) => t + Math.max(0, m.items.tickets ?? 0), 0);
  if (!(season > 0)) return club;
  // O-30 (D): Catering ebenso – tatsächlicher Catering-Erlös der Hauptrunden-Heimspiele ÷ rechnerischer Erlös ohne Faktor
  const cat = games.reduce((t, g) => t + g.catering, 0);
  const planCatering = club.stadium.planCateringDemand > 0 && cat > 0 ? Math.round((cat / club.stadium.planCateringDemand) * 1000) / 1000 : club.stadium.planCatering ?? 1;
  // Zuschauer ebenso (A-105): Der Ticketerlös verrät sie nicht, Dauerkarten und Freikarten füllen Plätze für weniger Geld
  const came = games.reduce((t, g) => t + sumOf(g.attendance), 0);
  const planFans = club.stadium.planFansDemand > 0 && came > 0 ? Math.round((came / club.stadium.planFansDemand) * 1000) / 1000 : club.stadium.planFans;
  const last = club.stadium.sportDemand / n, next = last + ((expected ?? last) - last) * (moved ? 1 : ST.PLAN_SPORT_SHARE);
  const planSport = Math.round(((1 + next) / (1 + last)) * 1000) / 1000;
  return { ...club, stadium: { ...club.stadium, planUplift: Math.round((season / club.stadium.planDemand) * 1000) / 1000, planCatering, planFans, planSport, planWant: map((s) => Math.round((club.stadium.demandSum[s] / n) * 1000) / 1000) } };
}

/** Wirkung des erwarteten Erfolgs auf die Zuschauer: Tabellenplatz, dazu die Form eines Vereins, der dort zuletzt landete (L71) */
export function expectedSport(world: World, club: Club, place: number): number {
  const n = world.clubs.filter((c) => c.matchplan && c.leagueId === club.leagueId).length;
  const table = world.archive.filter((a) => a.leagueId === club.leagueId).sort((a, b) => b.season - a.season)[0]?.table;
  const row = table?.[Math.min(place, table.length) - 1];
  return tableDemand(club, place, n) + (row ? formDemand(club, (row.w + row.otw) / Math.max(1, row.gp)) : 0);
}

/** Erwartung je Heimspiel ohne Sondereinflüsse (Saisonplanung, Liquiditätsprognose) */
export function expectedHomeGame(world: World, club0: Club): { fans: number; tickets: number; rawTickets: number; rawFans: number; catering: number; cateringIncome: number; cateringCosts: number; rawCatering: number; demand: number; rawWant: StandValues; load: StandValues; ticketsBy: StandValues; cateringBy: Record<string, number> } {
  // K-13 1f: Planung immer zu den Startpreisen der Saison; was die Preise in der Saison bewegen, steckt im Lernfaktor
  const club = withStartPrices(world, club0);
  const seats = seatsOf(club), p = pricesOf(club), ref = refPrices(club, levelOfClub(world, club.id));
  const base = baseDemand(world, club) * ST.PLAN_UPLIFT;
  // K-13 1b: gleiche Preiskurve und Kundschaft wie am Spieltag (B-03, B-06)
  const share = demandShare(club);
  /** Besuch und Erlöse bei `k` × Grundnachfrage, vor den Lernfaktoren */
  const at = (k: number) => {
    const want = map((s) => base * k * share[s] * priceDemandFactor(ref[s], p[s], ST.ELASTICITY[s]));
    const att = map((s) => Math.min(seats[s], want[s])), total = sumOf(att), ticketsBy = map((s) => att[s] * p[s]);
    const fc = { fixtureId: 'plan', derby: false, playoffs: false, attendance: att, fill: total / club.arena.capacity } as GameForecast;
    return { want, total, ticketsBy, tickets: sumOf(ticketsBy), cat: cateringOf(world, club, fc, null, null) };
  };
  // Vergleichswert für die Lernfaktoren ohne den erwarteten Erfolg, sonst lernte der Faktor an der eigenen Prognose
  const raw = at(1), sport = club.stadium.planSport, { want, total, ticketsBy, tickets, cat } = sport === 1 ? raw : at(sport);
  const up = planUplift(club);
  // Mehr als eine volle Halle ist nicht zu verkaufen: Der Lernfaktor zählt nur, soweit noch Plätze frei sind (L71)
  const fit = up > 1 && total > 0 ? Math.min(1, Math.max(1, club.arena.capacity / total) / up) : 1;
  // Störfälle mit ihrem Erwartungswert statt des Zufallswurfs
  const incident = cateringMode(club) === 'own' ? ST.INCIDENT * 6000 : 0;
  // O-30 (D): Lernfaktor der Vorsaison auf den Catering-Erlös und die mitlaufenden Kosten (Wareneinsatz); Personal und Störfälle fest
  const fc0 = planCatering(club) * fit;
  const cateringIncome = cat.income * fc0;
  const cateringCosts = (cat.costs - cat.incident - cat.fixed) * fc0 + cat.fixed + incident;
  // K-13 1e: Lernfaktor der Vorsaison auf den Ticketerlös; `rawTickets` = rechnerischer Erlös ohne Faktor (Vergleichswert)
  // K-22 L67: Kamen in der Vorsaison mehr Zuschauer als gerechnet, braucht die Halle auch mehr Personal und Ordner; dazu entscheidet die Zahl über
  // den Zuschauerbonus der Sponsoren (A-105)
  const fans = k22Income() ? Math.min(club.arena.capacity, total * club.stadium.planFans) : total;
  return { fans, tickets: tickets * up * fit, rawTickets: raw.tickets, rawFans: raw.total, catering: cateringIncome - cateringCosts, cateringIncome, cateringCosts, rawCatering: raw.cat.income, demand: sumOf(want),
    // erwartete Nachfrage ÷ Plätze je Bereich, auch über 1: Grundlage der Ticketpreise
    rawWant: raw.want, load: map((s) => (want[s] * club.stadium.planWant[s]) / Math.max(1, seats[s])), ticketsBy, cateringBy: cat.by };
}

/**
 * Erwartung je Heimspiel nach der Hauptrunde: Zuschlag der Runde wie am Spieltag (`homeGameForecast`), in den Playoffs dazu der Preisaufschlag.
 * Dauerkarten gelten weiter (W-14): Ihre Inhaber sitzen in der Halle und essen, Eintritt zahlen nur die übrigen.
 */
export function expectedPostGame(world: World, club: Club, stage: 'prePlayoffs' | 'playoffs' | 'playdowns', round: string): { fans: number; tickets: number; cateringIncome: number; cateringCosts: number } {
  const playoffs = stage === 'playoffs', st = club.stadium.seasonTickets;
  const seats = seatsOf(club), list = pricesOf(club), ref = refPrices(club, levelOfClub(world, club.id)), share = demandShare(club);
  const base = baseDemand(world, club) * ST.PLAN_UPLIFT * planUplift(club) * club.stadium.planSport * (1 + (playoffs ? DEMAND.PLAYOFF_STAGE[round] ?? DEMAND.PLAYOFFS : DEMAND.OTHER_STAGE));
  const p = map((s) => list[s] * (1 + (playoffs ? club.stadium.playoffSurcharge : 0))), accept = 1 + (playoffs ? ST.ACCEPT_PLAYOFF : 0);
  const holders = st.holders ?? seasonTicketOffer(world, club, st.discount, st.campaign).holders, held = map((s) => holders[s] * ST.ST_SHOW);
  const att = map((s) => Math.min(seats[s], Math.max(held[s], base * share[s] * priceDemandFactor(ref[s] * accept, p[s], ST.ELASTICITY[s]))));
  const fans = sumOf(att), cat = cateringOf(world, club, { fixtureId: 'plan', derby: false, playoffs, attendance: att, fill: fans / club.arena.capacity } as GameForecast, null, null);
  return {
    fans, tickets: sumOf(map((s) => Math.max(0, att[s] - held[s]) * p[s])), cateringIncome: cat.income,
    cateringCosts: cat.costs - cat.incident + (cateringMode(club) === 'own' ? ST.INCIDENT * 6000 : 0),
  };
}

/** Erwarteter Fanshop-Gewinn einer Saison: Shop in der Halle plus Läden in der Stadt und online (S-02b), Marketing wirkt auf den Umsatz */
export const expectedShopSeason = (world: World, club: Club) => {
  const sh = ST.SHOP[club.stadium.shop];
  const mk = marketingShop(world, club);
  const base = club.fanBase * ST.SHOP_PER_POINT * (1 + mk) * Object.values(ST.SHOP_MONTH).reduce((a, b) => a + b, 0);
  const out = outletsMonth(club, base, mk);
  // Miete/Fixkosten der Läden fallen zwölfmal an (outletsMonth rechnet einen Monat)
  const fixed = outletsMonth(club, 0, mk).costs;
  return base * sh.rev * (1 - ST.SHOP_COST) - sh.fixed * 12 + out.revenue - out.costs - fixed * 11;
};

/**
 * Preise, mit denen ein Verein in die nächste Saison geht – für Planungen im Voraus (Sanierungsfall, Sanierungsziel, Vorverträge).
 * Preise gelten die ganze Saison (P-09 E26): geplant wird mit den gesetzten Preisen, der Verein bleibt unverändert. (K-13 1f)
 */
export function withStartPrices(world: World, club: Club): Club {
  return club;
}

/** Vorschlag des Geschäftsführers für ein Heimspiel */
export function beginSeasonStadium(club: Club): Club {
  const cat = club.stadium.catering;
  const c = { ...club, stadium: { ...club.stadium, games: [], actions: {}, catering: cat.nextMode ? { ...cat, mode: cat.nextMode, nextMode: null } : cat } };
  return { ...c, finances: { ...c.finances, ticketPrice: averagePrice(c) } };
}

/** Darf das Catering-Modell sofort gewechselt werden? (vor dem ersten Heimspiel der Saison oder in der Sommerpause) */
export function fanBaseChange(world: World, club: Club): { delta: number; reasons: string[]; parts?: [string, number][]; drift?: number } {
  const games = club.stadium.games.filter((g) => !g.playoffs);
  const reasons: string[] = [];
  if (!games.length) return { delta: 0, reasons };
  const fill = games.reduce((t, g) => t + (g.attendance.standing + g.attendance.seated + g.attendance.business) / club.arena.capacity, 0) / games.length;
  const want = games.reduce((t, g) => t + (g.demand.standing + g.demand.seated + g.demand.business) / club.arena.capacity, 0) / games.length;
  const n = world.clubs.filter((c) => c.leagueId === club.leagueId).length || 14;
  const place = finalPlaceOf(world, club.id);
  // K-13 1a: Grundniveau und Potenzial; u = Ausschöpfung des Spielraums über dem Grundniveau
  const fp = fanBaseline(world, club);
  const u = Math.max(0, (club.fanBase - fp.base) / FAN_POTENTIAL.HEADROOM);
  // Hebel (Marketing, Fanarbeit, Halle) wirken mit abnehmendem Ertrag zum Potenzial: positive Beiträge × (1 − u)
  // K-13 1f: Gegenstück unten – je tiefer die Fanbasis unter dem Grundniveau liegt, desto weniger kostet ein Rückschlag (treuer Kern);
  // ab CORE_DEPTH Punkten darunter gehen keine Fans mehr verloren, die Rückstellung zieht wieder hoch
  const d = Math.max(0, (fp.base - club.fanBase) / FAN_POTENTIAL.CORE_DEPTH);
  const core = (v: number) => (v < 0 ? v * Math.max(0, 1 - d) : v);
  const lever = (v: number) => (v > 0 ? v * Math.max(0, 1 - u) : core(v));
  const st = club.stadium.seasonTickets;
  const parts: [string, number][] = [
    ['Zuschauerzuspruch', core(clamp((Math.min(1.1, want) - 0.8) * 5, -1.2, 1.2))],
    ['sportliches Abschneiden', core(place ? ((n / 2 + 0.5 - place) / n) * 2 : 0)],
    ['Fanstimmung', lever(((club.mood.fans - 50) / 50) * 1.2)],
    ['Familien- und Nachwuchsaktionen', lever(Math.min(1.5, games.filter((g) => g.actionId && ACTIONS.find((a) => a.id === g.actionId)?.family).length * 0.25))],
    // B-04: Familienpaket der Dauerkarten zählt hier (vorher direkt gebucht)
    ['Familienpaket', lever(st?.campaign === 'family' && st.season === world.season ? FAN_POTENTIAL.FAMILY_SEASON_TICKETS : 0)],
    ['Erlebnis in der Halle', lever(((games.reduce((t, g) => t + g.atmosphere, 0) / games.length - 55) / 45) * 0.6)],
    ['überfüllte Halle', core(fill > 0.97 && want > 1.15 ? -0.3 : 0)],
    ['Marketing', lever(marketingFanbase(world, club))],
    // Store in der Innenstadt (S-02b): Präsenz unter der Woche
    ['Fanshop in der Innenstadt', lever(cityFanbaseT()[bizOf(club).shops.city])],
  ];
  // Rückstellung zum Grundniveau (ersetzt „Rückkehr zur 50“ und „Konkurrenz in der Stadt“); stärker, je mehr der Spielraum ausgeschöpft ist
  const drift = -(club.fanBase - fp.base) * FAN_POTENTIAL.PULL * (1 + FAN_POTENTIAL.CURVE * u * u);
  let delta = parts.reduce((t, [, v]) => t + v, 0) + drift;
  delta = r1(clamp(delta, -ST.FANBASE_MAX, ST.FANBASE_MAX));
  for (const [label, v] of parts) if (Math.abs(v) >= 0.3) reasons.push(`${label} ${v > 0 ? '+' : ''}${v.toFixed(1).replace('.', ',')}`);
  if (Math.abs(drift) >= 0.3) reasons.push(`${drift > 0 ? 'Zulauf zum' : 'Rückgang zum'} Grundniveau ${drift > 0 ? '+' : ''}${drift.toFixed(1).replace('.', ',')}`);
  return { delta, reasons, parts, drift };
}

/** Alte Spielstände und neue Welten: Platzaufteilung, Durchschnittspreis, Rivalen */
export function ensureStadium(world: World): World {
  const needRivals = world.clubs.some((c) => !c.rivals.length);
  let clubs = world.clubs.map((c) => {
    const x = c.arena.seats && sumOf(c.arena.seats) === c.arena.capacity ? c : { ...c, arena: { ...c.arena, seats: seatsOf(c) } };
    // K-13 1b: Startpreise mit Ligafaktor, damit die Startwelt nicht über/unter dem üblichen Preis beginnt
    // P-09 E26: Preise gelten ein ganzes Jahr – KI-Vereine starten deshalb gleich beim Zielpreis ihrer Preishaltung (bisher erreichten sie ihn monatlich)
    const start = (c: Club) => (c.controller.type === 'ai' ? map((s) => roundPrice(refPrices(c, levelOfClub(world, c.id))[s] * ST.STRATEGY[aiPriceStrategy(c)].price)) : defaultPrices(c, levelOfClub(world, c.id)));
    const y = x.stadium.prices ? x : { ...x, stadium: { ...x.stadium, prices: start(x) } };
    return { ...y, finances: { ...y.finances, ticketPrice: averagePrice(y) } };
  });
  if (needRivals) {
    // Je Liga feste Derby-Paare (deterministisch aus dem Startwert)
    const leagues = [...new Set(clubs.map((c) => c.leagueId))];
    const rivals = new Map<string, string[]>();
    for (const l of leagues) {
      const ids = clubs.filter((c) => c.leagueId === l && !c.rivals.length).map((c) => c.id).sort((a, b) => hash01(`${world.seed}:derby:${a}`) - hash01(`${world.seed}:derby:${b}`));
      for (let i = 0; i + 1 < ids.length; i += 2) { rivals.set(ids[i], [ids[i + 1]]); rivals.set(ids[i + 1], [ids[i]]); }
    }
    clubs = clubs.map((c) => (c.rivals.length || !rivals.has(c.id) ? c : { ...c, rivals: rivals.get(c.id)! }));
  }
  // Halle & Ausbau (S-02a): Blöcke und Räume aus der bisherigen Halle
  return ensureVenue({ ...world, clubs });
}

/**
 * Änderung der Segmente zum Saisonwechsel (Stand vor dem Wechsel, `move` = Auf-/Abstieg).
 * Treue Fans reagieren träge (Identifikation: Eigengewächse, Stimmung über die Saison), Gelegenheitsfans auf Erfolg und Erlebnis,
 * Business auf Erfolg und die Sponsorenstimmung. Leichte Rückkehr zum Startwert des Vereinstyps.
 */
export function fansChange(world: World, club: Club, move: 'up' | 'down' | null): { fans: ClubFans; notes: string[] } {
  const f = fansOf(club);
  const start = startFans(club.profile);
  const n = world.clubs.filter((c) => c.leagueId === club.leagueId).length || 14;
  const place = finalPlaceOf(world, club.id);
  const table = place ? (n / 2 + 0.5 - place) / n : 0; // −0,5 … +0,5
  const mood = (club.mood.fans - 50) / 50;
  const sponsors = (club.mood.sponsors - 50) / 50;
  const games = club.stadium.games.filter((g) => !g.playoffs);
  const atmo = games.length ? (games.reduce((t, g) => t + g.atmosphere, 0) / games.length - 55) / 45 : 0;
  const family = games.filter((g) => g.actionId && ACTIONS.find((a) => a.id === g.actionId)?.family).length;
  // K-18 Stufe 2 (B27): mit Förderlizenz zählen nur Eigengewächse, die für den Verein auflaufen (in der Aufstellung)
  const dressed = club.matchplan ? new Set([...club.matchplan.forwardLines.flat(), ...club.matchplan.defensePairs.flat(), ...club.matchplan.goalies]) : null;
  const homegrown = world.players.filter((p) => contractedTo(p, club.id) && p.youthClub === club.id && (!dressed || dressed.has(p.id))).length;
  const mv = (move === 'down' ? FANS.RELEGATION : move === 'up' ? FANS.PROMOTION : 0) + marketingLoyalty(world, club);
  const raw: Record<FanSegmentKey, number> = {
    core: mood * 4 + table * 4 + Math.min(3, homegrown * 0.5) + atmo * 2 + mv,
    casual: mood * 5 + table * 8 + Math.min(3, family * 0.5) + atmo * 3 + mv,
    business: table * 6 + sponsors * 4 + mv,
  };
  const notes: string[] = [];
  const next = { ...f };
  for (const k of FAN_SEGMENTS) {
    const step = clamp(raw[k] * FANS.RATE[k] + (start[k].loyalty - f[k].loyalty) * FANS.DRIFT, -FANS.MAX_STEP, FANS.MAX_STEP);
    const loyalty = r1(clamp(f[k].loyalty + step, 5, 95));
    if (Math.abs(loyalty - f[k].loyalty) >= 2) notes.push(`${FAN_SEGMENT_LABEL[k]} ${loyalty > f[k].loyalty ? 'treuer' : 'weniger treu'}`);
    next[k] = { ...f[k], loyalty };
  }
  // Anteile: Gelegenheitsfans wachsen mit Erfolg, schrumpfen bei Misserfolg (die anderen gleichen aus)
  const casual = clamp(f.casual.share + clamp(table * 2 * FANS.SHARE_STEP + (move === 'down' ? -FANS.SHARE_STEP : 0), -FANS.SHARE_STEP, FANS.SHARE_STEP), 0.3, 0.65);
  const rest = f.core.share + f.business.share;
  const k = (1 - casual) / Math.max(0.01, rest);
  next.casual = { ...next.casual, share: Math.round(casual * 1000) / 1000 };
  next.core = { ...next.core, share: Math.round(f.core.share * k * 1000) / 1000 };
  next.business = { ...next.business, share: Math.round((1 - next.casual.share - next.core.share) * 1000) / 1000 };
  return { fans: next, notes };
}
