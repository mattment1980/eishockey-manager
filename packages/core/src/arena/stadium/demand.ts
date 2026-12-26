/** Stadion: Nachfrage, Prognose je Heimspiel, Heimvorteil */
import { clubOf, squadOf } from '../../base/index.ts';
import { awayEdge } from '../../base/index.ts';
import { compOf, fixturesOfClub, levelOfClub } from '../../base/index.ts';
import { addDays, daysBetween, hash01, isHuman, updateClub } from '../../base/index.ts';
import { C } from '../../config/engine.ts';
import { overall, toDisplay } from '../../base/index.ts';
import { clamp } from '../../base/index.ts';
import { businessManager } from '../../people/index.ts';
import { actionDef } from './actions.ts';
import type { ActionDef } from './actions.ts';
import { calmOf } from '../../team/index.ts';
import { lastResults, regularTable } from '../../competition/index.ts';
import { STANDS } from '@ehm/schema';
import type { Club, Fixture, StandValues, World } from '@ehm/schema';
import { ST, map, sumOf } from './constants.ts';
import { r1 } from '../../base/index.ts';
import { CROWD as X, DEMAND, FANS } from '../../config/stadium.ts';
import { fanCushion, fanLoyalty } from '../../marketing/index.ts';
import { baseDemand } from './catchment.ts';
import { demandShare, priceDemandFactor, pricesOf, refPrices, seatsOf } from './prices.ts';
import { comfortDemand } from '../venue/money.ts';
import { bizOf, salesBusiness, salesSingle, securityFamily } from '../../business/index.ts';
import { SECURITY } from '../../config/business.ts';

export interface Factor { key: string; label: string; pct: number }

export interface GameForecast {
  fixtureId: string;
  derby: boolean;
  playoffs: boolean;
  top: boolean;
  /** Grundnachfrage aus der Fanbasis */
  base: number;
  factors: Factor[];
  seats: StandValues;
  /** tatsächliche Preise (inkl. Aufschläge und Aktion) */
  prices: StandValues;
  demand: StandValues;
  attendance: StandValues;
  away: number;
  free: number;
  turnedAway: number;
  total: number;
  fill: number;
  atmosphere: number;
  homeEdge: number;
  tickets: number;
  /** Ticketerlös je Platzkategorie (nur Einzelkarten, Dauerkarten sind im Sommer gebucht) */
  ticketsBy: StandValues;
  actionId: string | null;
}

export function placeOf(world: World, clubId: string): number | null {
  const comp = compOf(world, clubId);
  if (!comp || comp.day < X.TABLE_FROM_DAY || comp.finalStandings) return null;
  const lid = clubOf(world, clubId)!.leagueId;
  const i = regularTable(world, lid).findIndex((r) => r.clubId === clubId);
  return i >= 0 ? i + 1 : null;
}

/** Wie oft wurde die Aktion in den letzten 4 Heimspielen gemacht? */
export const actionWear = (club: Club, id: string) => Math.pow(ST.WEAR, club.stadium.games.slice(-4).filter((g) => g.actionId === id).length);

/** Spieltagsaktion für dieses Heimspiel (geplant oder vom Geschäftsführer vorgeschlagen) */
export function actionFor(world: World, club: Club, fixture: Fixture): ActionDef | null {
  // eigene Planung, sonst Geschäftsführer (wenn erlaubt); KI-Vereine nur zu besonderen Anlässen
  const gm = club.stadium.autoActions && businessManager(world, club.id);
  const id = club.stadium.actions[fixture.id] ?? (club.controller.type === 'ai' ? aiAction(world, club, fixture) : gm ? suggestAction(world, club, fixture) : null);
  const def = id ? actionDef(id) : undefined;
  return def && !actionBlocked(world, club, fixture, def) ? def : null;
}

/** Grund, warum eine Aktion bei diesem Heimspiel nicht geht (null = möglich) */
export function actionBlocked(world: World, club: Club, fixture: Fixture, def: ActionDef): string | null {
  if (def.cooldown) {
    const recent = club.stadium.games.slice(-def.cooldown).some((g) => g.actionId === def.id);
    if (recent) return `erst nach ${def.cooldown} Heimspielen wieder möglich`;
  }
  return def.blocked?.({ world, club, fixture }) ?? null;
}

const isFirstHome = (world: World, club: Club, fixture: Fixture) =>
  fixture.stage === 'regular' && !fixturesOfClub(world, club.id).some((f) => f.home === club.id && f.stage === 'regular' && f.day < fixture.day);

/** Derby: Einer der beiden nennt den anderen als Rivalen */
export const isDerby = (a: Club, b: Club): boolean => a.rivals.includes(b.id) || b.rivals.includes(a.id);

/** Sport zieht Zuschauer an oder kostet welche; treue Fans dämpfen schlechte Phasen */
const soft = (club: Club, pct: number) => (pct < 0 ? pct * (1 - fanCushion(club)) : pct);
/** Zu- oder Abschlag für den Tabellenplatz in einer Liga mit `n` Vereinen */
export const tableDemand = (club: Club, place: number, n: number): number => soft(club, ((n / 2 + 0.5 - place) / n) * DEMAND.TABLE);
/** Zu- oder Abschlag für den Anteil gewonnener Spiele */
export const formDemand = (club: Club, won: number): number => soft(club, (won - 0.5) * DEMAND.FORM);

/**
 * Nachfrage, Zuschauer, Stimmung und Heimvorteil eines Heimspiels (deterministisch).
 * Ohne `gameDay` ist es die Erwartung vorab (ohne Tagesschwankung) – so zeigt die Planung kein Vorwissen.
 * Mit `gameDay` (Spiel, Abrechnung) kommt die Tagesschwankung des Publikums dazu (±`ST.DAY_SWING`, Wunsch Matthias).
 */
export function homeGameForecast(world: World, fixture: Fixture, opts: { place?: number | null; action?: string | null; gameDay?: boolean } = {}): GameForecast {
  const comp = compOf(world, fixture.home)!;
  const home = clubOf(world, fixture.home)!;
  const away = clubOf(world, fixture.away)!;
  const n = world.clubs.filter((c) => c.leagueId === home.leagueId).length || 14;
  const place = opts.place !== undefined ? opts.place : placeOf(world, home.id);
  const oppPlace = placeOf(world, away.id);
  const D = DEMAND;
  const factors: Factor[] = [];
  const add = (key: string, label: string, pct: number) => { if (Math.abs(pct) >= X.FACTOR_MIN) factors.push({ key, label, pct }); };
  const playoffs = fixture.stage === 'playoffs';
  const derby = isDerby(home, away);
  const top = derby || playoffs || (oppPlace !== null && oppPlace <= X.TOP_OPP_PLACE);
  if (place) add('table', `Tabellenplatz ${place}`, tableDemand(home, place, n));
  const form = lastResults(comp, home.id, X.FORM_GAMES);
  if (form.length >= X.FORM_MIN) add('form', 'Form (letzte 5)', formDemand(home, form.filter((r) => r.code === 'S' || r.code === 'SnV').length / form.length));
  add('opponent', `Gegner ${away.shortName}`, (away.fanBase / 100) * D.OPP_FANS - D.OPP_BASE + (oppPlace ? ((n / 2 + 0.5 - oppPlace) / n) * D.OPP_TABLE : 0));
  if (derby) add('derby', 'Derby', D.DERBY);
  if (playoffs) {
    const ser = comp.series.find((s) => s.id === fixture.seriesId);
    add('stage', ser?.roundName ?? 'Playoffs', D.PLAYOFF_STAGE[ser?.roundName ?? ''] ?? D.PLAYOFFS);
  } else if (fixture.stage !== 'regular') add('stage', fixture.stage === 'playdowns' ? 'Playdowns' : 'Pre-Playoffs', D.OTHER_STAGE);
  // Termin
  const wd = new Date(`${fixture.date}T12:00:00Z`).getUTCDay();
  add('weekday', ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][wd], ST.WEEKDAY[wd]);
  const md = fixture.date.slice(5);
  if (isFirstHome(world, home, fixture)) add('season', 'Saisonauftakt', D.OPENER);
  else if (md >= '12-26' || md <= '01-06') add('season', 'Feiertage', D.HOLIDAYS);
  else if (md.startsWith('11')) add('season', 'November', D.NOVEMBER);
  // Umfeld
  add('mood', 'Fanstimmung', ((home.mood.fans - 50) / 50) * D.FAN_MOOD);
  const loyalty = fanLoyalty(home);
  add('loyalty', 'Treue der Fans', ((loyalty - 50) / 50) * FANS.DEMAND);
  const roster = squadOf(world, home.id);
  const star = roster.length ? Math.max(...roster.map((p) => toDisplay(overall(p)))) : X.STAR_DEFAULT;
  const homegrown = roster.filter((p) => p.youthClub === home.id).length;
  add('idols', 'Stars und Eigengewächse', clamp((star - D.STAR_FROM) * D.STAR_PER_POINT, D.STAR_MIN, D.STAR_MAX) + Math.min(D.HOMEGROWN_MAX, homegrown * D.HOMEGROWN_EACH));
  const comfort = comfortDemand(home);
  if (comfort) add('comfort', 'Komfort der Halle', comfort);
  if (home.events.attendance) add('event', 'Vereinsleben (Events)', home.events.attendance.pct / X.EVENT_SCALE);
  // Betrieb (S-02b): Vertrieb & Ticketing (Einzelkarten), Sicherheitsdienst (Familien)
  const sales = salesSingle(world, home);
  if (sales) add('sales', 'Vertrieb & Ticketing', sales);
  // Aktion
  const action = opts.action !== undefined ? (opts.action ? actionDef(opts.action) ?? null : null) : actionFor(world, home, fixture);
  const k = action ? actionWear(home, action.id) : 1;
  if (opts.gameDay) add('luck', 'Tagesform des Publikums', (hash01(`zuschauer:${fixture.id}:${world.season}`) - 0.5) * 2 * ST.DAY_SWING);

  const base = baseDemand(world, home);
  const mult = Math.max(X.MIN_MULT, 1 + factors.reduce((t, f) => t + f.pct, 0));
  const seats0 = seatsOf(home);
  // Verbandsurteil (S-02b): Teilsperre der Stehplätze bzw. Geisterspiel beim nächsten Heimspiel
  const sanction = bizOf(home).sanction;
  const seats = sanction === 'ghost' ? { standing: 0, seated: 0, business: 0 } : sanction === 'block' ? { ...seats0, standing: Math.round(seats0.standing * (1 - SECURITY.BLOCK_SHARE)) } : seats0;
  const cap = home.arena.capacity;
  const list = pricesOf(home);
  const ref = refPrices(home, levelOfClub(world, home.id));
  // Playoffs zählen zwar als Topspiel, der Zuschlag gilt aber nur einmal (W-07: vorher Playoff- × Topspiel-Zuschlag)
  const sur = 1 + (playoffs ? home.stadium.playoffSurcharge : top ? home.stadium.topSurcharge : 0);
  const accept = 1 + (playoffs ? ST.ACCEPT_PLAYOFF : top ? ST.ACCEPT_TOP : 0);
  const prices = map((s) => list[s] * sur * (action?.priceFactor?.[s] ?? 1));
  const standMood = { standing: ((home.mood.fans - 50) / 50) * X.STAND_MOOD.standing, seated: securityFamily(home), business: ((home.mood.sponsors - 50) / 50) * X.STAND_MOOD.business + salesBusiness(world, home) };
  const demand = map((s) => {
    const priceF = priceDemandFactor(ref[s] * accept, prices[s], ST.ELASTICITY[s] * (1 + ((50 - loyalty) / 50) * FANS.PRICE));
    const act = (action?.demand?.[s] ?? 0) * k * (action?.weekdayOnly && (wd === 0 || wd >= 5) ? X.WEEKDAY_ONLY_WEEKEND : 1);
    // B-06 (K-13 1b): Nachfrage je Bereich nach der Kundschaft des Vereins (Profil), nicht nach den vorhandenen Plätzen
    return base * mult * demandShare(home)[s] * (1 + standMood[s]) * priceF * (1 + act);
  });
  // Gästefans (Stehplatz), Derby und Playoffs bringen mehr mit
  const dist = X.AWAY_DIST[0] + hash01([home.id, away.id].sort().join(':')) * X.AWAY_DIST[1];
  const awayWant = away.fanBase * ST.AWAY_PER_POINT * dist * (derby ? X.AWAY_DERBY : 1) * (playoffs ? ST.AWAY_PLAYOFF : 1) * clamp(Math.pow(ref.standing / prices.standing, X.AWAY_PRICE_EXP), X.AWAY_PRICE[0], X.AWAY_PRICE[1]);
  const awayN = Math.round(Math.min(awayWant, seats.standing * ST.AWAY_BLOCK * (derby ? X.AWAY_BLOCK_DERBY : 1)));
  demand.standing += awayN;
  // Überhang Stehplatz weicht teilweise auf Sitzplätze aus
  const spill = Math.max(0, demand.standing - seats.standing) * ST.SPILL;
  demand.seated += spill;
  // Dauerkarten (auch Playoffs, W-14): Inhaber kommen zu 92 % – auch zu schwachen Spielen; Einzelkarten zahlen nur die übrigen
  const held = heldSeats(world, home, fixture);
  const attendance = map((s) => Math.round(Math.min(seats[s], Math.max(demand[s], held[s]))));
  const turnedAway = Math.round(Math.max(0, STANDS.reduce((t, s) => t + Math.max(0, demand[s] - attendance[s]), 0) - spill));
  // Freikarten füllen freie Plätze (ohne Eintritt)
  const freeBy = { standing: 0, seated: 0, business: 0 };
  if (action?.freeFill) {
    const want = Math.round(cap * action.freeFill * k);
    freeBy.standing = Math.min(seats.standing - attendance.standing, Math.round(want * X.FREE_STANDING_SHARE));
    freeBy.seated = Math.min(seats.seated - attendance.seated, want - freeBy.standing);
    attendance.standing += freeBy.standing; attendance.seated += freeBy.seated;
  }
  const free = freeBy.standing + freeBy.seated;
  const total = sumOf(attendance);
  const fill = total / cap;
  // Stimmung in der Halle: Menge, Stehplatzanteil, Fanstimmung, Derby, Playoffs, Gästeblock, Aktion
  const ser = playoffs ? comp.series.find((s) => s.id === fixture.seriesId) : undefined;
  const atmosphere = clamp(
    X.ATMOS.BASE + X.ATMOS.FILL * fill + Math.min(X.ATMOS.STANDING_MAX, (attendance.standing / Math.max(1, total) / X.ATMOS.STANDING_REF) * X.ATMOS.STANDING) + (home.mood.fans - 50) * X.ATMOS.FAN_MOOD
      + (derby ? X.ATMOS.DERBY : 0) + (playoffs ? X.ATMOS.PLAYOFF + X.ATMOS.PLAYOFF_ROUND * (ser?.roundNo ?? 1) : 0) + Math.min(X.ATMOS.AWAY_MAX, (awayN / Math.max(1, total)) * X.ATMOS.AWAY) + (action?.atmosphere ?? 0) * k,
    0, 100,
  );
  // Gästekabine (S-02a): über der Mindeststufe der Liga etwas weniger Heimvorteil
  const homeEdge = homeEdgeOf(Math.min(1, fill), atmosphere) + awayEdge(home, levelOfClub(world, home.id));
  const ticketsBy = map((s) => Math.max(0, attendance[s] - freeBy[s] - held[s]) * prices[s]);
  const tickets = sumOf(ticketsBy);
  return {
    fixtureId: fixture.id, derby, playoffs, top, base, factors, seats, prices, demand, attendance, away: awayN, free, turnedAway, total, fill,
    atmosphere: r1(atmosphere), homeEdge, tickets: Math.round(tickets), ticketsBy, actionId: action?.id ?? null,
  };
}

/** Vorab-Anzeige eines Heimspiels: erwartete Spanne und Vorverkauf (die genaue Zahl gibt es erst am Spieltag) */
export interface AttendanceOutlook { expected: number; low: number; high: number; presale: number; capacity: number }

export function attendanceOutlook(world: World, fixture: Fixture, fc: GameForecast = homeGameForecast(world, fixture)): AttendanceOutlook {
  const home = clubOf(world, fixture.home)!;
  const cap = home.arena.capacity;
  const r100 = (x: number) => Math.round(x / 100) * 100;
  const held = sumOf(heldSeats(world, home, fixture));
  // Vorverkauf: Dauerkarten von Anfang an, Einzelkarten steigen zum Spieltag hin (4 Wochen vorher 20 %, am Spieltag 85 %)
  const days = Math.max(0, daysBetween(world.date, fixture.date));
  const share = clamp(X.PRESALE.FINAL - (X.PRESALE.SPAN * days) / X.PRESALE.DAYS, X.PRESALE.MIN, X.PRESALE.FINAL);
  const presale = Math.min(fc.total, held + Math.max(0, fc.total - fc.free - held) * share);
  return {
    expected: fc.total,
    low: Math.min(cap, r100(fc.total * (1 - ST.DAY_SWING))),
    high: Math.min(cap, r100(fc.total * (1 + ST.DAY_SWING))),
    presale: Math.round(presale / 10) * 10,
    capacity: cap,
  };
}

/** Anwesende Dauerkarteninhaber je Bereich (Verkaufssaison; seit W-14 auch Playoffs und Playdowns, Entscheidung Matthias 02.12.2026) */
export function heldSeats(world: World, club: Club, fixture: Fixture): StandValues {
  const st = club.stadium.seasonTickets;
  if (!st.holders || st.season !== world.season) return { standing: 0, seated: 0, business: 0 };
  return map((s) => Math.round(st.holders![s] * ST.ST_SHOW));
}

/** Hauptrunden-Heimspiele der Saison */
export const homeEdgeOf = (fill: number, atmosphere: number) =>
  Math.round((C.HOME_BASE + C.HOME_CROWD * clamp(fill, 0, 1) + C.HOME_ATMOS * clamp(atmosphere / 100, 0, 1)) * 10000) / 10000;

export const ATMOSPHERE_LABEL = (v: number) => (v >= 80 ? 'Hexenkessel' : v >= 65 ? 'laut' : v >= 50 ? 'ordentlich' : v >= 35 ? 'verhalten' : 'leise');

export function suggestAction(world: World, club: Club, fixture: Fixture): string | null {
  const ok = (id: string) => { const d = actionDef(id); return d && !actionBlocked(world, club, fixture, d) && actionWear(club, id) === 1 ? id : null; };
  const fc = homeGameForecast(world, fixture, { action: null });
  const openTermine = club.sponsors.deals.filter((d) => d.untilSeason >= world.season).reduce((t, d) => t + Math.max(0, d.termine - d.termineDone), 0);
  if (isFirstHome(world, club, fixture)) return ok('lichtshow');
  if (fc.derby) return ok('fantag') ?? ok('lichtshow');
  if (openTermine > 0 && fc.attendance.business < fc.seats.business * X.SUGGEST.BUSINESS_FULL) return ok('sponsorenabend');
  if (fc.fill < X.SUGGEST.LOW_FILL) return ok('familientag') ?? ok('freikarten');
  if (club.stadium.games.length % X.SUGGEST.KIDS_EVERY === X.SUGGEST.KIDS_EVERY - 1) return ok('kindertag');
  return null;
}

/** KI-Vereine: Lichtshow zum Saisonauftakt, Fan-Tag im Derby (bei Fanstimmung unter `DERBY_BELOW`), gelegentlich ein Business-Spieltag für offene Sponsoren-Pflichttermine */
export function aiAction(world: World, club: Club, fixture: Fixture): string | null {
  const ok = (id: string) => { const d = actionDef(id); return d && !actionBlocked(world, club, fixture, d) ? id : null; };
  if (ST.AI_ACTIONS.OPENER && isFirstHome(world, club, fixture)) return ok('lichtshow');
  if (ST.AI_ACTIONS.DERBY && club.mood.fans < ST.AI_ACTIONS.DERBY_BELOW && club.rivals.includes(fixture.away)) return ok('fantag');
  const open = club.sponsors.deals.filter((d) => d.untilSeason >= world.season).some((d) => d.termine > d.termineDone);
  if (open && club.stadium.games.length % ST.AI_PROMO_EVERY === ST.AI_PROMO_EVERY - 1) return ok('sponsorenabend');
  return null;
}

/**
 * KI-Vereine in der Krise (E3.53, `ST.AI_CRISIS`), montags: Aktion, die beim Vorstand wirkt, für das nächste Heimspiel dieser Woche ansetzen.
 * Fest geplant wie beim Manager, damit Vorschau und Abrechnung dieselbe Aktion sehen; feste Anlässe (Auftakt, Derby, Sponsoren) gehen vor.
 */
export function aiCrisisActions(world: World, date: string): World {
  const A = ST.AI_CRISIS;
  if (A.CALM < -100) return world;
  let w = world;
  for (const club of world.clubs) {
    if (isHuman(club) || !club.matchplan || calmOf(w, club.id) >= A.CALM) continue;
    const mine = ['benefiz', 'kindertag'];
    if (club.stadium.games.slice(-(A.EVERY - 1)).some((g) => g.actionId && mine.includes(g.actionId))) continue;
    const home = fixturesOfClub(w, club.id).find((f) => !f.result && f.home === club.id && f.date >= date && f.date <= addDays(date, 6));
    if (!home || aiAction(w, club, home)) continue;
    const id = mine.slice((club.lead?.stage ?? 0) > A.BENEFIT_MAX_STAGE ? 1 : 0).find((x) => { const d = actionDef(x); return d && !actionBlocked(w, club, home, d); });
    if (id) w = updateClub(w, club.id, (c) => ({ ...c, stadium: { ...c.stadium, actions: { ...c.stadium.actions, [home.id]: id } } }));
  }
  return w;
}

/** Saisonbeginn: Spielberichte leeren, Wechsel des Catering-Modells umsetzen, Durchschnittspreis setzen */
